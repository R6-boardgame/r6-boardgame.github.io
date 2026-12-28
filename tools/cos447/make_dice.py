# v447 cosmetic dice, designed face by face against the player's concept sheet.
#   python3 make_dice.py <concept.png> <out dir> [set ...]
# Each face is a height map plus material masks (frame, caps, bolts, pipes, bullets ...). Paint, ice, jade and metal
# colours are sampled from the concept sheet. Output per set: dd_<set>.glb (displaced rounded cube, materials F0..F5),
# d_<set>_<value>.jpg (colour), _n.jpg (normals), _m.jpg (G roughness, B metalness), d_<set>_line.png (die-colour line).
import cv2,numpy as np,sys,json,struct
from functools import lru_cache
N=1024;OUTN=768;GRID=44
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);U=(xx+.5)/N*2-1;V=1-(yy+.5)/N*2
A,Bv=np.abs(U),np.abs(V);PX=2/N
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def blur(a,s): return cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def cover(d): return np.clip(.5-d/PX/1.5,0,1)            # signed distance -> soft mask
def lift(d,h,b): return h*ss(0,b,-d)                      # raised shape with a rounded bevel of width b
def rect(cx,cy,w,h,r=0.,u=None,v=None):
    u=U if u is None else u;v=V if v is None else v
    qx=np.abs(u-cx)-w+r;qy=np.abs(v-cy)-h+r
    return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
def circ(cx,cy,r): return np.hypot(U-cx,V-cy)-r
def ngon(cx,cy,r,n=6,a0=0.):
    a=np.arctan2(V-cy,U-cx)-a0;s=2*np.pi/n;a=(a+s/2)%s-s/2
    return np.hypot(U-cx,V-cy)*np.cos(a)-r
def poly(pts,u,v):
    P=np.array(pts,np.float32);d=np.full(u.shape,1e9,np.float32);s=np.ones(u.shape,np.float32);n=len(P)
    for i in range(n):
        a,b=P[i],P[i-1];ex,ey=b-a;wx,wy=u-a[0],v-a[1];t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1)
        d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
        c1=v>=a[1];c2=v<b[1];c3=ex*wy>ey*wx;s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)
def line(pts,w):
    d=np.full((N,N),1e9,np.float32)
    for (x0,y0),(x1,y1) in zip(pts[:-1],pts[1:]):
        lo=(min(x0,x1)-w,min(y0,y1)-w);hi=(max(x0,x1)+w,max(y0,y1)+w)
        d=np.minimum(d,rect((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(hi[0]-lo[0])/2,(hi[1]-lo[1])/2))
    return d
def noise(s,o=4,seed=0):
    r=np.random.default_rng(seed);out=np.zeros((N,N),np.float32);a=1.
    for i in range(o):
        k=s*2**i;out+=a*cv2.resize(r.random((k+2,k+2)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC);a*=.5
    out-=out.mean();return out/out.std()
CON=None
def quad(p,n=N):
    M=cv2.getPerspectiveTransform(np.float32(p),np.float32([(0,0),(n,0),(n,n),(0,n)]))
    return cv2.warpPerspective(CON,M,(n,n),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
def swatch(x,y,w,h,scale):
    # seamless material tile from a clean spot of the concept sheet (mirrored, large light variation removed)
    p=CON[y:y+h,x:x+w].astype(np.float32);m=p.mean((0,1));p=p-cv2.GaussianBlur(p,(0,0),max(w,h)*.35)+m
    t=np.concatenate([p,p[:,::-1]],1);t=np.concatenate([t,t[::-1]],0)
    t=cv2.resize(t,None,fx=scale,fy=scale,interpolation=cv2.INTER_CUBIC);k=N//min(t.shape[:2])+2
    return np.tile(t,(k,k,1))[:N,:N]
def fill(im,mask,seed,amp=1.):
    # remove the painted bullets: smooth colour from around them plus grain borrowed from the clean part
    m=(mask>.5).astype(np.uint8);sm=cv2.resize(im,(256,256),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8)
    low=cv2.inpaint(sm,cv2.dilate(cv2.resize(m,(256,256),interpolation=cv2.INTER_NEAREST),np.ones((5,5),np.uint8)),9,cv2.INPAINT_TELEA)
    low=blur(cv2.resize(low,(N,N),interpolation=cv2.INTER_CUBIC),10);hp=im-blur(im,14)
    hp=np.where(m[...,None]>0,np.roll(hp[::-1],330,1),hp);hp=np.where((m>0)[...,None]&(np.roll(m[::-1],330,1)>0)[...,None],0,hp)
    f=blur(cv2.dilate(m,np.ones((13,13),np.uint8)),7)[...,None];return im*(1-f)+(low+hp*amp)*f
class Face:
    def __init__(s,col,rough,metal): s.c=np.broadcast_to(np.asarray(col,np.float32),(N,N,3)).copy();s.r=np.full((N,N),rough,np.float32);s.m=np.full((N,N),metal,np.float32);s.h=np.zeros((N,N),np.float32)
    def put(s,mask,col=None,rough=None,metal=None):
        k=mask[...,None]
        if col is not None:s.c=s.c*(1-k)+np.asarray(col,np.float32)*k
        if rough is not None:s.r=s.r*(1-mask)+rough*mask
        if metal is not None:s.m=s.m*(1-mask)+metal*mask
CART=[(-.115,-.40),(.115,-.40),(.115,.10),(.066,.165),(.066,.225),(-.066,.225),(-.066,.165),(-.115,.10)]
TIP=[(-.066,.25),(.066,.25),(.04,.38),(.0,.50),(-.04,.38)]
def bullets(v,size):
    # cartridge as in the concept: tip, neck and shoulder, case, separate rim. returns signed distance
    if v==0:return None
    S={1:[(0,0,1.08,45)],2:[(-.21,0,1,0),(.21,0,1,0)],3:[(-.345,0,.94,0),(0,0,.94,0),(.345,0,.94,0)]}[v];d=np.full((N,N),1e9,np.float32)
    for cx,cy,k,a in S:
        k*=size;a=np.radians(a);x,y=U-cx*size/1.1,V-cy;u=(x*np.cos(a)-y*np.sin(a))/k;w=(x*np.sin(a)+y*np.cos(a))/k
        q=np.minimum(np.minimum(poly(CART,u,w),poly(TIP,u,w)),rect(0,-.465,.135,.034,.012,u,w));d=np.minimum(d,q*k)
    return d
def add_bullets(f,v,size,col,rough,metal,h=.028,flat=False):
    d=bullets(v,size)
    if d is None:return
    f.c*=(1-.62*np.exp(-np.maximum(d,0)/.02)*(d>-.004))[...,None]
    k=cover(d);f.put(k,col,rough,metal)
    if flat:f.h-=lift(d,.012,.012)
    else:f.h+=lift(d,h,.016)
def shade(f,ao=1.,edge=1.):
    # soft light baked from the relief: dark crevices, worn bright edges
    occ=sum(np.clip(blur(f.h,s)-f.h,0,.2)*w for s,w in((5,9),(14,7),(34,4)));cur=np.clip(f.h-blur(f.h,4),0,.02)*38
    f.c=f.c*np.clip(1-occ*ao,.12,1)[...,None]*(1+np.clip(cur,0,.7)*edge)[...,None]
# ---- the four designs ----
def relic(v):
    red=quad([(102,220),(388,268),(386,488),(112,424)]);bm=bullets_mask_relic();red=fill(red,bm,1)
    gold=swatch(222,452,60,16,6)*.35+swatch(196,330,24,70,5)*.65
    f=Face(red*1.12,.42,.12)
    pan=np.maximum(np.maximum(A,Bv)-.815,(A+Bv-1.275)/2**.5);g=gold*(1+.10*noise(5,5,3))[...,None]
    fr=cover(-pan);f.put(fr,g,.4,.82);f.h+=lift(-pan,.055,.022)
    f.h-=.03*np.exp(-(pan/.012)**2);f.c*=(1-.75*np.exp(-(pan/.013)**2))[...,None]
    # corner plates: thick triangles, bevelled towards the panel, split from the bars by a dark joint
    cap=(1.325-(A+Bv))/2**.5;joint=np.exp(-((cap)/.010)**2)*(np.maximum(A,Bv)>.80)
    f.h+=lift(cap,.05,.05);f.c*=(1-.7*joint)[...,None]
    if v==3: corners=[(-1,1),(1,-1)]
    else: corners=[(-1,1),(1,1),(-1,-1),(1,-1)]
    for sx,sy in corners:
        x,y=(U-sx*.80)/.12,(V-sy*.80)/.12;r=np.hypot(x,y)+1e-6;a=np.arctan2(y,x)
        lim=1/(1+3.6*np.abs(np.sin(2*a))**.75);s=np.clip((lim-r),0,1);k=ss(0,.05,s)
        f.h-=.045*np.clip(s*2.2,0,1);f.c*=(1-.72*k*(.55+.45*np.sign(np.sin(4*a))))[...,None]
    if v==3:
        for sx,sy in ((1,1),(-1,-1)):
            c=np.hypot(U-sx*.80,V-sy*.80);d=c-.118;f.put(cover(d),g*1.05,.32,.88)
            f.h+=lift(d,.055,.03);f.h-=.03*ss(.012,0,np.abs(c-.066))+.03*ss(.026,.018,c)
            f.c*=(1-.6*np.exp(-((c-.066)/.009)**2)-.6*np.exp(-((d-.006)/.012)**2)-.6*ss(.03,.016,c))[...,None]
    f.h+=.0016*noise(30,3,5)*fr
    add_bullets(f,v,.98,swatch(196,330,24,70,4)*1.12,.36,.8);shade(f,1.,1.1)
    return f,pan+.03
def bullets_mask_relic(): return box_mask([(.24,.13,.74,.93)])
def box_mask(bs):
    m=np.zeros((N,N),np.float32)
    for x0,y0,x1,y1 in bs:m[int(y0*N):int(y1*N),int(x0*N):int(x1*N)]=1
    return m
def cells(n,seed):
    # small crystal flakes: random brightness per cell with thin bright seams
    r=np.random.default_rng(seed);z=np.full((N,N),255,np.uint8);p=(r.random((n,2))*N).astype(int);z[p[:,0],p[:,1]]=0
    _,lb=cv2.distanceTransformWithLabels(z,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);t=r.normal(0,1,lb.max()+1)[lb].astype(np.float32)
    e=(np.abs(cv2.Laplacian(lb.astype(np.float32),cv2.CV_32F))>0).astype(np.float32);return blur(t,1)+blur(e,1)*2.2
@lru_cache(None)
def ice_sheet(k=0):
    # crystal from the concept's front face: the painted bullets are masked by their own navy colour, the gap is closed,
    # then clean speckle and large overlapping crystal planes run across everything so no patch shows
    # six different sheets: the concept's front, top and right faces, each used twice (the second time turned round) with its own planes
    Q=[[(690,206),(980,262),(978,488),(694,436)],[(850,38),(1100,88),(985,222),(755,170)],[(1018,262),(1160,170),(1148,345),(1022,470)]]
    q=quad(Q[k%3]);mk=k;b,g,r=q[...,0],q[...,1],q[...,2]
    m=((b>r+16)&(q.mean(2)<92)).astype(np.uint8)*(box_mask([(.08,.04,.92,.98)])>0);m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((41,41),np.uint8));m=cv2.dilate(m,np.ones((37,37),np.uint8))
    if mk>2:q=q[::-1,::-1];m=m[::-1,::-1].copy()
    k=256;low=cv2.inpaint(cv2.resize(q,(k,k),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8),cv2.resize(m,(k,k),interpolation=cv2.INTER_NEAREST),12,cv2.INPAINT_TELEA)
    low=blur(cv2.resize(low,(N,N),interpolation=cv2.INTER_CUBIC),7);f=blur(m,8)[...,None]
    sp=sum(cells(n,sd)*w for n,sd,w in((420,1+mk*7,13),(1500,2+mk*7,9)))[...,None]
    c=q*(1-f)+(low+sp)*f+sp*.35*(1-f)
    rg=np.random.default_rng(8+mk);pl=np.zeros((N,N),np.float32);ln=np.zeros((N,N),np.float32)
    for i in range(34):
        x,y=rg.uniform(-.95,.95,2);a=rg.uniform(0,np.pi);L=rg.uniform(.35,.95);W=rg.uniform(.10,.34);t=np.array([np.cos(a),np.sin(a)]);o=np.array([-t[1],t[0]])
        tri=[np.array([x,y])-t*L/2,np.array([x,y])+t*L/2+o*W*.3,np.array([x,y])+o*W+t*rg.uniform(-.2,.2)*L]
        d=poly(tri,U,V);g=np.clip(.5+((U-x)*t[0]+(V-y)*t[1])/L,0,1);pl+=cover(d)*g*rg.choice([-1,1,1.2])*rg.uniform(10,30);ln=np.maximum(ln,np.clip(1.2-np.abs(d)/PX/1.3,0,1)*g*rg.uniform(.2,.9))
    if mk%3:   # the calmer sheets get a few bright splinters near the rim, like the front face has
        for i in range(6):
            a=rg.uniform(0,2*np.pi);x,y=.66*np.cos(a),.66*np.sin(a);b_=rg.uniform(.6,1.4)*rg.choice([-1,1]);L=rg.uniform(.4,.75);W=rg.uniform(.10,.2);t=np.array([np.cos(b_),np.sin(b_)]);o=np.array([-t[1],t[0]]);e=np.array([x,y])
            d=poly([e-t*L/2,e+t*L*.3+o*W*.2,e+t*L/2+o*W,e-t*L*.2+o*W*.9],U,V);g=np.clip(.5+((U-x)*t[0]+(V-y)*t[1])/L,0,1)**1.4;pl+=cover(d)*(g*105+12);ln=np.maximum(ln,np.clip(1.2-np.abs(d)/PX/1.3,0,1)*g)
    w=(.45+.55*f[...,0]);c=c+(pl*w)[...,None]*np.array([1.,.98,.93])+(ln*34)[...,None]
    c[...,0]+=2.5*noise(5,3,31+mk);c[...,2]+=2.5*noise(5,3,62+mk)    # faint warm/cool dispersion
    mean=blur(c,150);c=(c-mean*.5+np.array([176,173,164],np.float32)*.5).clip(1,255)/255;return (.84*c**1.6+.085)*np.array([250,246,234],np.float32),pl
def polar(v,sheet=0):
    ice,pl=ice_sheet(sheet);P=2.55
    # the small windows at the die corners show a different piece of the crystal
    zoom=cv2.remap(ice.astype(np.float32),((-V*.55+1)/2*N).astype(np.float32),((U*.55+1)/2*N).astype(np.float32),cv2.INTER_LINEAR)
    out=cover(1.0-(A**P+Bv**P)**(1/P))[...,None];ice=ice*(1-out)+zoom*.92*out
    f=Face(ice,.12,0.)
    fn=(A**P+Bv**P)**(1/P);gy,gx=np.gradient(fn,PX);d=(fn-1.0)/np.maximum(np.hypot(gx,gy),.35)
    wv=.058+.016*np.sin(3.1*U*np.pi*.5)*np.cos(2.3*V*np.pi*.5)+.05*ss(.62,.9,np.minimum(A,Bv))*ss(.09,.0,np.abs(d))*.5
    s=np.abs(d)-wv
    sil=np.array([112,120,134],np.float32)*(1+.07*noise(4,3,9)+.03*noise(30,3,10))[...,None]
    k=cover(s);f.put(k,sil,.27,1.)
    f.h-=.05*ss(1.0,1.2,fn)                 # the corner windows sink in
    f.c*=(1-.55*np.exp(-np.maximum(s,0)/.022)*(s>0))[...,None]
    add_bullets(f,v,.95,swatch(782,322,24,80,5)*1.0,.45,.1,flat=True);shade(f,.8,.5)
    return f,s+0,-1
HZ=lambda sx,sy:(U*sx-V*sy)
def sector(v):
    gun=swatch(170,1030,60,28,5)*.5+swatch(140,930,34,60,5)*.55;gun*=(1+.05*noise(8,5,2))[...,None]
    f=Face(gun*1.18,.5,.55);copper=np.array([44,72,150],np.float32);steel=np.array([128,126,124],np.float32)
    def hole(d,depth=.16):
        k=cover(d);f.put(k,gun*.10,.8,.2);f.h[:]=np.where(d<0,-depth*ss(0,.02,-d),f.h);f.c*=(1+.5*np.exp(-((d-.012)/.008)**2))[...,None];return k
    def pipe(vert,c,w,k,base=-.10,lo=-9,hi=9):
        t=(U if vert else V)-c;m=cover(np.abs(t)-w)*k*((V if vert else U)>lo)*((V if vert else U)<hi);z=np.sqrt(np.clip(1-(t/w)**2,0,1))
        f.put(m,copper*(.35+1.0*z**1.5)[...,None]*(1+.07*noise(9,4,7))[...,None],.32,.8);f.h[:]=np.where(m>.5,base+w*z,f.h);return m
    # left slot: copper pipe wrapped with coils
    k=hole(rect(-.80,-.02,.085,.40,.02));pipe(True,-.80,.058,k)
    co=(np.abs(V-.02)<.24)*k*cover(np.abs(U+.80)-.072);ring=np.abs(np.sin((V-.02)*np.pi/.048));z=np.sqrt(np.clip(1-((U+.80)/.074)**2,0,1))
    f.put(co,np.array([70,84,118],np.float32)*(.2+1.1*ring*z)[...,None],.35,.8);f.h[:]=np.where(co>.5,-.09+.074*z+.014*ring,f.h)
    # right slot: thinner pipe seen past a strap
    k=hole(rect(.78,-.02,.105,.40,.02));pipe(True,.785,.05,k)
    st=rect(.78,-.02,.14,.075,.02);f.put(cover(st),gun*1.45,.42,.65);f.h[:]=np.where(st<0,lift(st,.045,.02),f.h)
    f.h-=.018*np.exp(-((V+.02)/.012)**2)*(st<0)
    # grilles: bars in front of a copper pipe, below the plate (and above it on the three-bullet face, as on the concept's top)
    for cy in ((-.79,.79) if v==3 else (-.79,)):
        k=hole(rect(0,cy,.40,.085,.02));pipe(False,cy,.045,k,-.13)
        b=np.abs((U+.40)%.16-.08)-.022;b=np.where(k>.5,b,1);f.put(cover(b),gun*1.5,.45,.6);f.h[:]=np.where(b<0,-.02+.0*b,f.h)
    if v!=3:
        g=rect(0,.80,.40,.012,.01);f.h-=lift(g,.02,.01);f.c*=(1-.7*cover(g))[...,None]
    # raised centre plate with cut corners
    pl=np.maximum(np.maximum(A-.64,Bv-.655),(A+Bv-1.13)/2**.5);f.h+=lift(pl,.03,.018)
    # corner blocks, hazard paint on the outermost corner, hex bolts
    cb=np.maximum(np.maximum(.50-A,.50-Bv),(1.12-(A+Bv))/2**.5);inn=cb;f.h+=lift(inn,.042,.02)*(np.minimum(A,Bv)>.4)
    hz=np.maximum((1.60-(A+Bv))/2**.5,np.maximum(.66-A,.66-Bv));stripe=np.sin((A-Bv)*np.pi/.125+1.57)
    ch=noise(26,4,12);yel=np.where((stripe>0)[...,None],np.array([28,160,226],np.float32),np.array([32,33,36],np.float32))
    yel=np.where(((ch>1.75)&(stripe>0))[...,None],np.array([48,60,78],np.float32),yel)*(1+.06*noise(12,4,13))[...,None]
    f.put(cover(hz),cv2.GaussianBlur(yel,(0,0),1.),.48,.15);f.h+=lift(hz,.03,.03)
    for sx in(-1,1):
        for sy in(-1,1):
            cx,cy=sx*.615,sy*.655;w=circ(cx,cy,.092);f.put(cover(w),steel*.62,.4,.8);f.h+=lift(w,.012,.01)
            b=ngon(cx,cy,.066,6,.3);f.c*=(1-.55*np.exp(-np.maximum(b,0)/.012)*(b>0))[...,None];f.put(cover(b),steel*1.35,.3,.85);f.h+=lift(b,.045,.018)
            e=circ(cx,cy,.034);f.put(cover(e),steel*.42,.5,.7);f.h-=lift(e,.028,.01)
    f.h+=.0012*noise(40,3,4)
    add_bullets(f,v,.86,swatch(262,924,28,64,4)*1.0,.6,0.);shade(f,1.,1.3)
    return f,np.maximum(np.maximum(A-.60,Bv-.615),(A+Bv-1.085)/2**.5)
def jade(v):
    j=quad([(664,764),(998,826),(1002,1138),(672,1072)])
    j=fill(j,box_mask([(.26,.17,.71,.90)]),3,.25);lum=j.mean(2)/255
    f=Face(j*1.08,.2,0.);sw=np.clip(lum-.30,0,.5);f.h+=blur(sw,3)*.12
    gold=swatch(782,900,28,86,4)*.35+np.array([52,146,214],np.float32)*.68;gold*=(1+.05*noise(7,4,3))[...,None]
    t=.925-np.maximum(A,Bv);f.put(cover(t),gold,.26,.9);f.h+=np.where(t<0,.05*np.sqrt(np.clip(1-((np.maximum(A,Bv)-.985)/.062)**2,0,1)),0)
    x,y=1-A,1-Bv   # distance from the corner along both edges
    lo,hi=np.minimum(x,y),np.maximum(x,y)
    # stepped gold backing plate of the key fret, recessed, with a raised outline
    pts=[(0,0),(.56,0),(.56,.09),(.47,.09),(.47,.18),(.38,.18),(.38,.27),(.27,.27),(.27,.38),(.18,.38),(.18,.47),(.09,.47),(.09,.56),(0,.56)]
    pl=poly(pts,x,y);f.c*=(1-.5*np.exp(-np.maximum(pl,0)/.02)*(pl>0))[...,None];f.put(cover(pl),gold*.36,.45,.8);f.h[:]=np.where(pl<0,.012,f.h)
    rim=np.abs(pl+.017)-.017;keys=rim
    def seg(p,w=.0145):
        d=np.full((N,N),1e9,np.float32)
        for (x0,y0),(x1,y1) in zip(p[:-1],p[1:]):
            d=np.minimum(d,np.minimum(rect((x0+x1)/2,(y0+y1)/2,abs(x1-x0)/2+w,abs(y1-y0)/2+w,0,x,y),rect((y0+y1)/2,(x0+x1)/2,abs(y1-y0)/2+w,abs(x1-x0)/2+w,0,x,y)))
        return d
    keys=np.minimum(keys,seg([(.50,.045),(.29,.045),(.29,.135),(.42,.135),(.42,.09),(.345,.09)]))
    keys=np.minimum(keys,seg([(.235,.235),(.235,.30),(.14,.30)]))
    f.put(cover(keys),gold*1.08,.24,.9);f.h+=lift(keys,.038,.011)
    # marble inlay on the very corner, framed in gold
    r=np.hypot(x,y);mr=r-.255;f.put(cover(mr),gold*1.05,.25,.9);f.h[:]=np.where(mr<0,.012+lift(mr,.045,.02),f.h)
    mi=np.maximum(r-.215,.03-lo);n=noise(5,5,21);vein=np.exp(-(n/.07)**2)*.45+np.exp(-((noise(9,4,22))/.05)**2)*.25
    marb=np.array([226,229,232],np.float32)*(1-vein*.75)[...,None];f.put(cover(mi),marb,.25,0.);f.h[:]=np.where(mi<0,.045+lift(mi,.012,.05),f.h)
    f.c*=(1-.55*np.exp(-(mi/.008)**2))[...,None]
    add_bullets(f,v,.98,swatch(782,900,28,86,3.4)*1.12,.3,.85);shade(f,.9,.9)
    return f,np.maximum(np.maximum(A,Bv)-.90,-pl-.0)+.0
R=dict(relic=.20,polar=.44,sector=.16,jade=.13);SIZE=dict(relic=.425,polar=.432,sector=.43,jade=.427)
FACES=[((1,0,0),(0,0,-1),(0,1,0)),((-1,0,0),(0,0,1),(0,1,0)),((0,1,0),(1,0,0),(0,0,-1)),((0,-1,0),(1,0,0),(0,0,1)),((0,0,1),(1,0,0),(0,1,0)),((0,0,-1),(-1,0,0),(0,1,0))]
def macro(h):
    # the part of the relief carried by the mesh, sampled on its grid; edges are symmetrised so neighbours meet
    g=np.linspace(-1,1,GRID+1);c=((g+1)/2*N-.5).clip(0,N-1).astype(np.float32);b=blur(h,N/GRID*.42);mx,my=np.meshgrid(c,N-1-c)
    m=cv2.remap(b,mx,my,cv2.INTER_LINEAR)      # m[row v][col u]
    e=(m[0]+m[-1]+m[:,0]+m[:,-1])/4;e=(e+e[::-1])/2;m[0]=m[-1]=e;m[:,0]=m[:,-1]=e;return m
def wob(q):
    # the uneven ice block: a low, smooth swell depending only on direction, so faces stay joined
    k=q/np.linalg.norm(q,axis=-1,keepdims=True);x,y,z=k[...,0],k[...,1],k[...,2]
    return .034*np.sin(x*3.1+.6)*np.cos(y*2.7+1.1)+.026*np.sin(z*4.3+x*2.2)+.014*np.sin(y*7.1+z*5.3+.4)
def skeleton():
    # silver strands: a swept tube around every window; neighbours fuse along the die edges and part round the corner windows
    r0,s0=R['polar'],SIZE['polar'];M,K,Pw=120,9,2.55;V3,N3,I3=[],[],[];o=0
    for n,u,v in FACES:
        n,u,v=[np.array(a,float) for a in(n,u,v)];t=np.linspace(0,2*np.pi,M,endpoint=False);c,s=np.cos(t),np.sin(t)
        a=np.sign(c)*np.abs(c)**(2/Pw);b=np.sign(s)*np.abs(s)**(2/Pw)
        for _ in range(3):   # even spacing along the curve
            pts=np.stack([np.append(a,a[0]),np.append(b,b[0])],1);l=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]);g=np.linspace(0,l[-1],M,endpoint=False);a=np.interp(g,l,pts[:,0]);b=np.interp(g,l,pts[:,1])
        q=n+a[:,None]*u+b[:,None]*v;inn=np.clip(q,-(1-r0),1-r0);d=q-inn;d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9
        p=(inn+d*r0)*s0;p=p*(1+wob(q))[:,None];mn=np.minimum(np.abs(a),np.abs(b))
        rad=.0185+.0135*np.exp(-((mn-.52)/.15)**2)+.0035*np.sin(q@np.array([5.1,3.7,4.3]))
        T=np.roll(p,-1,0)-np.roll(p,1,0);T/=np.linalg.norm(T,axis=1,keepdims=True);nn=d-(d*T).sum(1,keepdims=True)*T;nn/=np.linalg.norm(nn,axis=1,keepdims=True);bi=np.cross(T,nn)
        for i in range(M):
            for j in range(K):
                w=2*np.pi*j/K;e=nn[i]*np.cos(w)+bi[i]*np.sin(w);V3.append(p[i]+nn[i]*rad[i]*.25+(nn[i]*np.cos(w)*1.0+bi[i]*np.sin(w)*1.15)*rad[i]);N3.append(e)
                A0,B0=o+i*K+j,o+i*K+(j+1)%K;C0,D0=o+((i+1)%M)*K+j,o+((i+1)%M)*K+(j+1)%K;I3+=[A0,B0,C0,B0,D0,C0]
        o+=M*K
    return np.array(V3),np.array(N3),I3
def mesh(name,m):
    r,s=R[name],SIZE[name];g=np.linspace(-1,1,GRID+1);prim=[]
    for n,u,v in FACES:
        n,u,v=[np.array(a,float) for a in(n,u,v)];uu,vv=np.meshgrid(g,g);q=n+uu[...,None]*u+vv[...,None]*v
        inn=np.clip(q,-(1-r),1-r);d=q-inn;d/=np.linalg.norm(d,axis=2,keepdims=True)
        p=(inn+d*r)*s+d*(m[...,None]*.5)
        if name=='polar':
            fl=.25+.75*ss(.55,1,np.maximum(np.abs(uu),np.abs(vv)));p=p*(1+wob(q)*fl)[...,None]+n*.020*((1-uu**2)*(1-vv**2))[...,None]
        prim.append((p,n))
    # normals from the finished surface, averaged where faces meet
    acc={};nor=[]
    for p,n in prim:
        du=np.gradient(p,axis=1);dv=np.gradient(p,axis=0);w=np.cross(du,dv);w/=np.linalg.norm(w,axis=2,keepdims=True)+1e-9;nor.append(w)
        for i in range(GRID+1):
            for j in range(GRID+1):
                if i in(0,GRID) or j in(0,GRID):acc.setdefault(tuple(np.round(p[i,j],4)),[]).append(w[i,j])
    for (p,n),w in zip(prim,nor):
        for i in range(GRID+1):
            for j in range(GRID+1):
                if i in(0,GRID) or j in(0,GRID):
                    a=np.sum(acc[tuple(np.round(p[i,j],4))],0);w[i,j]=a/np.linalg.norm(a)
    return [p for p,_ in prim],nor
def glb(path,P,Nn,extra=None):
    G=GRID+1;idx=[]
    for i in range(GRID):
        for j in range(GRID):
            a=i*G+j;idx+=[a,a+1,a+G+1,a,a+G+1,a+G]
    g=np.linspace(0,1,G);uu,vv=np.meshgrid(g,g);uv=np.stack([uu,1-vv],2)
    blob=b'';views=[];acc=[]
    def add(a,ct,ty,tg,mm=False):
        nonlocal blob
        while len(blob)%4:blob+=b'\0'
        b=a.tobytes();views.append(dict(buffer=0,byteOffset=len(blob),byteLength=len(b),target=tg));blob+=b
        d=dict(bufferView=len(views)-1,componentType=ct,count=a.shape[0],type=ty)
        if mm:d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        acc.append(d);return len(acc)-1
    ii=add(np.array(idx,np.uint16),5123,'SCALAR',34963);ut=add(uv.reshape(-1,2).astype(np.float32),5126,'VEC2',34962);pr=[]
    for k in range(6):
        pr.append(dict(attributes=dict(POSITION=add(P[k].reshape(-1,3).astype(np.float32),5126,'VEC3',34962,True),NORMAL=add(Nn[k].reshape(-1,3).astype(np.float32),5126,'VEC3',34962),TEXCOORD_0=ut),indices=ii,material=k))
    parts=[];mats=[dict(name='F%d'%k) for k in range(6)]
    if extra:
        a,b,i3=extra;parts=[dict(name='skeleton',primitives=[dict(attributes=dict(POSITION=add(a.astype(np.float32),5126,'VEC3',34962,True),NORMAL=add(b.astype(np.float32),5126,'VEC3',34962)),indices=add(np.array(i3,np.uint16),5123,'SCALAR',34963),material=6)])]
        mats.append(dict(name='silver',pbrMetallicRoughness=dict(baseColorFactor=[.185,.145,.12,1],metallicFactor=1,roughnessFactor=.27)))
    while len(blob)%4:blob+=b'\0'
    j=dict(asset=dict(version='2.0',generator='tools/cos447'),scene=0,scenes=[dict(nodes=list(range(1+len(parts))))],nodes=[dict(mesh=0,name='core')]+[dict(mesh=1,name='skeleton')]*len(parts),meshes=[dict(name='core',primitives=pr)]+parts,
        materials=mats,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(blob))])
    js=json.dumps(j).encode();js+=b' '*(-len(js)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(blob))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
def main():
    global CON
    CON=cv2.imread(sys.argv[1]);out=sys.argv[2].rstrip('/')+'/'
    for name in sys.argv[3:] or ['relic','polar','sector','jade']:
        res=[globals()[name](v) for v in range(4)];m=macro(res[0][0].h)   # the mesh leaves the bullets out, so they never bend
        P,Nn=mesh(name,m);glb(out+f'dd_{name}.glb',P,Nn,skeleton() if name=='polar' else None)
        up=cv2.resize(m[::-1].astype(np.float32),(N,N),interpolation=cv2.INTER_LINEAR)
        for v,r in enumerate(res):
            f=r[0];rel=blur(f.h-up,.8)*.5/SIZE[name];gx=np.gradient(rel,PX,axis=1);gy=np.gradient(rel,PX,axis=0)
            n=np.dstack([-gx,gy,np.ones_like(gx)]);n[...,:2]=np.clip(n[...,:2],-1.6,1.6);n/=np.linalg.norm(n,axis=2,keepdims=True)
            sz=lambda a:cv2.resize(a.astype(np.float32),(OUTN,OUTN),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8);w=lambda nm,a,q:cv2.imwrite(out+nm,sz(a),[cv2.IMWRITE_JPEG_QUALITY,q])
            w(f'd_{name}_{v}.jpg',f.c,86);w(f'd_{name}_{v}_n.jpg',(n[...,::-1]*.5+.5)*255,88);w(f'd_{name}_{v}_m.jpg',np.dstack([f.m,f.r,np.zeros_like(f.r)])*255,80)
        d=res[0][1];ln=np.clip(1.5-np.abs(d+.0)/.009,0,1) if len(res[0])==2 else np.clip(1.5-np.abs(d-.026)/.015,0,1)*((A**2.55+Bv**2.55)<1)
        im=np.full((512,512,4),255,np.uint8);im[...,3]=cv2.resize(ln*255,(512,512),interpolation=cv2.INTER_AREA);cv2.imwrite(out+f'd_{name}_line.png',im);print(name,'ok')
def polar_layers(out):
    # the game lays one of six ice sheets under a bullet layer, so no two faces of a die share a pattern
    sz=lambda a:cv2.resize(a.astype(np.float32),(OUTN,OUTN),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8)
    blank=[polar(0,k)[0].c for k in range(6)]
    for k,c in enumerate(blank):cv2.imwrite(f'{out}d_polar_ice{k}.jpg',sz(c),[cv2.IMWRITE_JPEG_QUALITY,86])
    for v in (1,2,3):
        d=bullets(v,.95);a=np.maximum(cover(d),.62*np.exp(-np.maximum(d,0)/.02)*(d>-.004));c=polar(v)[0].c*cover(d)[...,None]
        cv2.imwrite(f'{out}d_polar_b{v}.png',np.dstack([sz(c),sz(a*255)]))
if __name__=='__main__':
    main()
    if len(sys.argv)<4 or 'polar' in sys.argv[3:]:polar_layers(sys.argv[2].rstrip('/')+'/')
