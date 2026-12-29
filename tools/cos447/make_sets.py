# War Relic, Lockdown Sector and Jade Court dice (v452), cut from the player's concept sheet.
# Each of the three visible faces of a painted die is straightened by perspective and used as it is: paint, frame, caps, bolts,
# pipes, clouds. The painted bullets are lifted off (exemplar fill) and put back as a straight layer, so any face can show any value.
# The mesh is a rounded cube that carries the matching relief of each face.
#   python3 make_sets.py <concept.png> <out dir> [sheets|bullets|mesh ...]
import cv2,numpy as np,sys,os
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import make_dice as D,make_polar as I
n0=512
O=dict(relic=(70,0),sector=(50,555),jade=(640,555))   # face corners TL TR BR BL, picked on a 2.6x enlargement: front, top, right
Q=dict(relic=[[(42,480),(868,655),(870,1362),(66,1200)],[(450,25),(1262,172),(868,655),(42,480)],[(868,655),(1280,205),(1285,925),(870,1362)]],
 sector=[[(58,520),(968,700),(965,1525),(80,1345)],[(462,32),(1320,205),(968,700),(58,520)],[(975,700),(1330,240),(1330,1085),(975,1525)]],
 jade=[[(60,520),(943,702),(943,1515),(82,1340)],[(445,28),(1325,205),(943,702),(60,520)],[(945,702),(1337,215),(1345,1050),(945,1515)]])
OCT=[[(128,36),(378,38),(478,138),(484,362),(384,494),(132,500),(28,386),(22,148)],[(135,10),(380,14),(482,125),(484,362),(384,480),(165,480),(22,372),(20,125)],[(135,18),(395,8),(498,100),(500,400),(425,488),(155,496),(36,360),(34,140)]]
def rect(con,name,k,n=n0,pad=.2):
    # straighten; the outermost corners lie past the painted die's rounded corners, so they repeat what is just inside
    x,y=O[name];q=np.float32(Q[name][k])/2.6+np.float32([x,y]);M=cv2.getPerspectiveTransform(np.float32([(0,0),(1,0),(1,1),(0,1)]),q)
    b,a=np.mgrid[0:n,0:n];u=(a+.5)/n*2-1;v=(b+.5)/n*2-1;lim=.965;c=1-pad;r=lim-c
    qx,qy=np.maximum(np.abs(u)-c,0),np.maximum(np.abs(v)-c,0);h=np.hypot(qx,qy)+1e-9;corner=(qx>0)&(qy>0);over=np.maximum(h-r,0)
    f=np.where(h>r,np.maximum(r-over*.35,0)/h,1);u2=np.where(h>r,np.sign(u)*(np.minimum(np.abs(u),c)+qx*f),u);v2=np.where(h>r,np.sign(v)*(np.minimum(np.abs(v),c)+qy*f),v)
    s=np.stack([(u2+1)/2,(v2+1)/2,np.ones_like(u2)],-1)@M.T;m=(s[...,:2]/s[...,2:]).astype(np.float32);return cv2.remap(con,m[...,0],m[...,1],cv2.INTER_LANCZOS4)
def metalmask(name,im):
    b,g,r=[im[...,i].astype(np.float32) for i in range(3)]
    if name=='relic':return (g>.52*r)&(r>78)&(r>b*1.35)
    if name=='sector':return (r>118)&(b>.55*r)&(g>.75*r)
    return (r>g*1.08)&(r>70)
def sheet(a):
    con,name,k,out=a;cv2.setNumThreads(1);im=rect(con,name,k);m=metalmask(name,im).astype(np.uint8)
    y,x=np.mgrid[0:n0,0:n0];zone=np.zeros((n0,n0),np.uint8);x0,y0,x1,y1=[(125,75,375,435),(105,60,400,395),(125,130,450,395)][k];zone[y0:y1,x0:x1]=1
    m=cv2.morphologyEx(m&zone,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));cnt,lb,st,_=cv2.connectedComponentsWithStats(m);m=np.isin(lb,[i for i in range(1,cnt) if st[i,4]>380]).astype(np.uint8)
    m=cv2.dilate(m,np.ones((31,31),np.uint8))
    if name=='sector':a0,b0,a1,b1=[(92,100,396,412),(94,90,406,384),(98,148,442,364)][k];lim=np.zeros_like(m);lim[b0:b1,a0:a1]=1;m&=lim
    if name=='relic':lim=np.zeros_like(m);cv2.fillPoly(lim,[np.int32(OCT[k])],1);m&=cv2.erode(lim,np.ones((9,9),np.uint8))
    keep=np.zeros((n0,n0),np.uint8)
    if name=='relic':
        cv2.fillPoly(keep,[np.int32(OCT[k])],1);keep=cv2.erode(keep,np.ones((23,23),np.uint8))
    elif name=='sector':
        a0,b0,a1,b1=[(96,105,392,405),(96,92,404,382),(100,150,440,362)][k];keep[b0:b1,a0:a1]=1;keep=cv2.erode(keep,np.ones((17,17),np.uint8))
    else:keep=((im[...,1]<95)&(zone>0)).astype(np.uint8);keep=cv2.erode(cv2.morphologyEx(keep,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)),np.ones((21,21),np.uint8))
    f=I.exemplar(im,m,keep=keep)
    # same light on every face: remove the painter's overall light and dark, the game lights the die itself
    g=f.mean(2);lo=cv2.GaussianBlur(g,(0,0),95);t=dict(relic=68.,sector=66.,jade=92.)[name];f=f*np.clip((lo.mean()/lo)**.6,.7,1.5)[...,None]*(t/g.mean())
    f=I.up(f,768,.25)
    cv2.imwrite(f'{out}raw_{name}{k}.png',f.astype(np.uint8))
    return name,k
# relic corners: every corner of the die is cut flat and carries one plate with one sunken star. The plate is the concept's own front corner plate,
# laid over the three faces that meet there, so the star is whole from any side.
CUT=.5;PLATE=np.float32([(637,607),(868,845),(975,513)])/2.6+np.float32([70,0])   # its corners on the x, y and z edge; star in the middle
def solid(name,q):
    # rounded cube in units of its half size; q lies on the cube of half size 1
    r=D.R[name];inn=np.clip(q,-(1-r),1-r);d=q-inn;d/=np.linalg.norm(d,axis=-1,keepdims=True)+1e-9;p=inn+d*r
    if name!='relic':return p,d,None
    over=(np.abs(p).sum(-1)-(3-CUT))/3;sg=np.sign(q);k=np.maximum(over,0)[...,None];p2=p-sg*k;w=(1-np.abs(p2))/CUT     # w: how near each plate corner
    cut=over>0;d=np.where(cut[...,None],sg/3**.5,d);return p2,d,np.where(cut[...,None],w,-1)
def facepix(f,n):
    a,u,v=[np.array(i,float) for i in D.FACES[f]];y,x=np.mgrid[0:n,0:n];uu=(x+.5)/n*2-1;vv=1-(y+.5)/n*2;return a+uu[...,None]*u+vv[...,None]*v
def star(w):
    # height of a plate: bevelled border and a four-pointed star cut into it
    xy=w@PLATE;c=np.float32([(829-0)/2.6+70,661/2.6]);x,y=np.abs((xy[...,0]-c[0])*2.6/60),np.abs((xy[...,1]-c[1])*2.6/64);s=1-(x**.6+y**.6);return np.clip(w.min(-1)/.07,0,1)*.35+.65-np.clip(s*2.1,0,1)*.65
def corners(con,f,im):
    n=im.shape[0];w=solid('relic',facepix(f,n))[2];m=np.clip((w.min(-1)+.0)/.012,0,1)*(w.max(-1)>=0);xy=(np.clip(w,0,1)@PLATE).astype(np.float32);pic=cv2.remap(con,xy[...,0],xy[...,1],cv2.INTER_CUBIC).astype(np.float32)
    pic=pic+.5*(pic-cv2.GaussianBlur(pic,(0,0),3));h=star(np.clip(w,0,1));x=np.clip((1-h)/.65,0,1)*(w.min(-1)>.08);pic=pic*(1-.50*x)[...,None]*1.02
    line=np.exp(-((w.min(-1))/.022)**2)*(w.max(-1)>=0);pic=pic*(1-.55*line)[...,None];k=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)[...,None];return im*(1-k)+pic*k,np.where(m>0,h,1.)
def goldcorners(a,front):
    # no white marble: every corner takes the all-gold key fret from the front face's upper right corner, a little larger so it covers what was there
    n=a.shape[0];w=int(n*.30);W=int(w*1.17);t=front[:w,n-w:]
    g=(t[...,1]<t[...,2]*1.06).astype(np.uint8);g=cv2.morphologyEx(cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),cv2.MORPH_CLOSE,np.ones((13,13),np.uint8));cnt,lb,st,_=cv2.connectedComponentsWithStats(g);g=(lb==1+st[1:,4].argmax()).astype(np.uint8)
    c,_=cv2.findContours(g,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(g,c,-1,1,-1);t=cv2.resize(t,(W,W),interpolation=cv2.INTER_CUBIC);g=(cv2.resize(g.astype(np.float32),(W,W))>.5).astype(np.float32);out=a.copy()
    # one even gold bar along all four edges, with the cross-section and grain of the fret's own bar
    B=int(n*.032);bar=cv2.resize(t[2:int(W*.135),int(W*.30):int(W*.62)],(n//2,B),interpolation=cv2.INTER_AREA);bar=np.concatenate([bar,bar[:,::-1]],1)*np.float32([.42,.86,.96])
    if bar.shape[1]!=n:bar=cv2.resize(bar,(n,B))
    for q in range(4):   # rotate the face so that each edge is on top once
        o=np.rot90(out,q).copy();z=np.arange(B*3)[:,None,None];o[:B*3]*=1-.5*np.exp(-np.maximum(z-B,0)/5.);o[:B]=bar;out=np.rot90(o,-q).copy()
    for fx in (0,1):
        for fy in (0,1):
            sl=np.s_[n-W:n] if fy else np.s_[0:W],np.s_[n-W:n] if fx else np.s_[0:W];tt=t[::-1] if fy else t;gg=g[::-1] if fy else g;tt,gg=(tt,gg) if fx else (tt[:,::-1],gg[:,::-1]);o=out[sl]
            old=(cv2.GaussianBlur(o,(0,0),1)[...,1]<cv2.GaussianBlur(o,(0,0),1)[...,2]*1.12).astype(np.uint8);yy,xx=np.mgrid[0:W,0:W];yy=W-1-yy if fy else yy;xx=W-1-xx if fx else xx;old[(yy<n*.022)|(xx<n*.022)]=0   # keep the edge bars
            old=cv2.dilate(old,np.ones((9,9),np.uint8));fill=cv2.inpaint(o.clip(0,255).astype(np.uint8),(old*(gg<.5)|(gg>.5)).astype(np.uint8),7,cv2.INPAINT_TELEA).astype(np.float32);left=cv2.GaussianBlur((old*(gg<.5)).astype(np.float32),(0,0),2)[...,None]
            o=o*(1-left)+fill*left;sh=cv2.GaussianBlur(cv2.dilate(gg,np.ones((7,7))),(0,0),4)[...,None]*.45;k=cv2.GaussianBlur(gg,(0,0),1)[...,None];out[sl]=(o*(1-sh))*(1-k)+tt*k
    return out
def face(name,f,out):
    k=ORD[f];a=cv2.imread(f'{out}raw_{name}{k%3}.png').astype(np.float32)
    if name=='relic' and k%3==1:   # the top's two rivets make room for star plates
        n=a.shape[0];y,x=np.mgrid[0:n,0:n];u=(x+.5)/n*2-1;v=1-(y+.5)/n*2
        for sg in (1,-1):q=np.clip(((u+v)*sg-1.17)/.03,0,1)[...,None];a=a*(1-q)+a[:,::-1]*q
    if name=='jade':a=goldcorners(a,cv2.imread(f'{out}raw_jade0.png').astype(np.float32))
    return a if k<3 else a[::-1,::-1] if k!=4 else a[:,::-1]
def atlas(name,out,con):
    # one picture for all six faces, 3 x 2, in box-face order +x -x +y -y +z -z
    c=[]
    for i in range(6):
        f=face(name,i,out)
        if name=='relic':f=corners(con,i,f)[0]
        c.append(cv2.resize(I.precomp(f),(640,640),interpolation=cv2.INTER_AREA))
    cv2.imwrite(f'{out}d_{name}_ice0.jpg',np.vstack([np.hstack(c[:3]),np.hstack(c[3:])]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
def paintmask(name,out):
    # where the die colour repaints the picture: the relic's metal frame, the sector's warning stripes, the jade itself (same 3 x 2 layout, small)
    # red: where; green: fine relief for the shader (star plates, jade clouds)
    c=[]
    for i,k in enumerate(ORD):
        if name=='relic':m=np.ones((n0,n0),np.uint8);cv2.fillPoly(m,[np.int32(OCT[k%3])],0);m=cv2.dilate(m,np.ones((15,15),np.uint8));m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)
        elif name=='jade':
            f=cv2.resize(face(name,i,out),(n0,n0),interpolation=cv2.INTER_AREA);f=cv2.GaussianBlur(f,(0,0),1.2);m=(f[...,1]>f[...,2]*1.10).astype(np.uint8)
            m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)
        else:
            f=cv2.resize(cv2.imread(f'{out}raw_{name}{k%3}.png'),(n0,n0),interpolation=cv2.INTER_AREA).astype(np.float32);b,g,r_=[f[...,i] for i in range(3)];y,x=np.mgrid[0:n0,0:n0]
            m=((g>.50*r_)&(b<.52*g)&(r_>50)&(np.abs(x-256)>120)&(np.abs(y-256)>95)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));cnt,lb,st,_=cv2.connectedComponentsWithStats(m);m=np.isin(lb,[i for i in range(1,cnt) if st[i,4]>120]).astype(np.uint8)
            m=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.2)
        m=m if k<3 or name=='jade' else m[::-1,::-1] if k!=4 else m[:,::-1];h=np.zeros((n0,n0),np.float32)
        if name=='relic':h=corners(np.zeros((400,600,3),np.float32),i,np.zeros((n0,n0,3),np.float32))[1]
        if name=='jade':h=np.clip((cv2.GaussianBlur(face(name,i,out)[...,1],(0,0),2.2)-60)/170,0,1);h=cv2.resize(h,(n0,n0),interpolation=cv2.INTER_AREA)
        c.append(cv2.resize(np.dstack([np.zeros_like(m),h.astype(np.float32),m]),(384,384),interpolation=cv2.INTER_AREA))
    cv2.imwrite(f'{out}d_{name}_mask.jpg',(np.vstack([np.hstack(c[:3]),np.hstack(c[3:])])*255).clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,93,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
# ---- bullets: the concept's own front bullet, straight, in three colours ----
BOX=dict(relic=(143,88,224,424),sector=(158,97,234,386),jade=(145,90,226,398))
# bullet colours from each set's own world (BGR base, highlight), weakest die first: black iron, silver and gold; yellow, orange and red
# warning paint. On Jade Court the stone itself changes (white jade, green jade, emerald) and the bullets are carved from it
COL=dict(relic=dict(Y=((108,101,98),(226,218,212)),O=((214,210,202),(255,254,250)),R=((60,186,246),(190,240,255))),
 sector=dict(Y=((30,206,252),(150,240,255)),O=((8,122,250),(110,190,255)),R=((36,30,222),(130,130,255))),jade={})
JADE=dict(Y=((.74,.74,.66),(.08,.086,.062)),O=((.24,.46,.20),(.010,.050,.010)),R=((.02,.32,.13),(0.,.012,.006)));JT=dict(Y=.78,O=.74,R=.76)
def bullets(con,name,out):
    K=3;big=rect(con,name,0,n0*K).astype(np.float32);x0,y0,x1,y1=[i*K for i in BOX[name]];sp=big[y0:y1,x0:x1];m=metalmask(name,sp).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));cnt,lb,st,_=cv2.connectedComponentsWithStats(m);m=np.zeros_like(m)
    for i in range(1,cnt):
        if st[i,4]>900:
            c,_=cv2.findContours((lb==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(m,c,-1,1,-1)
    al=np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),3.2)-.5)*2.6+.5,0,1);ys,xs=np.nonzero(m);cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2
    sp=sp+.6*(sp-cv2.GaussianBlur(sp,(0,0),4));dt=cv2.distanceTransform(m,cv2.DIST_L2,5)/K;N=640
    base=sp[m>0].mean(0);L=cv2.cvtColor(np.clip(sp,0,255).astype(np.float32),cv2.COLOR_BGR2GRAY);L=L/L[m>0].mean()
    pics=dict(Y=sp*dict(relic=1.32,sector=1.15,jade=1.25)[name])
    for c,(b,h) in COL[name].items():
        b,h=np.array(b,np.float32),np.array(h,np.float32);t=np.clip(L-1.12,0,1)[...,None];pics[c]=b*np.clip(L,0,1.2)[...,None]**1.1*(1-t)+h*t
    if name=='jade':
        # low relief in the die's own stone: a round body per row, engraved bands and cuts, lit from the upper left. The tone t runs through the same
        # dark-to-light gradient as the stone in the game (COSDS443.d_jade.tint), so bullet, clouds and ground are one material
        FL=np.float32([[-1,0,2*cx],[0,1,0]]);sym=lambda i:(i.astype(np.float32)+cv2.warpAffine(i.astype(np.float32),FL,(i.shape[1],i.shape[0])))/2   # clean, even outline
        m=(cv2.GaussianBlur(sym(m),(0,0),2)>.5).astype(np.uint8);al=np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),3)-.5)*2+.5,0,1)*.9;dt=cv2.distanceTransform(m,cv2.DIST_L2,5)/K
        hh,ww=dt.shape;xx=np.arange(ww);h=np.zeros((hh,ww),np.float32)
        for y in range(hh):
            on=np.nonzero(m[y])[0]
            if len(on)>2:c0,hw=(on[0]+on[-1])/2,(on[-1]-on[0])/2+1;h[y]=np.sqrt(np.clip(1-((xx-c0)/hw)**2,0,1))*min(hw/60,1)**.7
        span=ys.max()-ys.min()
        h*=np.clip(dt/3.,0,1)**.5
        for f in (.44,.47,.80):y0=ys.min()+f*span;h*=(1-.24*np.exp(-((np.arange(hh)-y0)/2.6)**2))[:,None]
        h=cv2.GaussianBlur(h.astype(np.float32),(0,0),2.4);jh=h*m;gx,gy=np.gradient(h*62,axis=1),np.gradient(h*62,axis=0);nz=1/np.sqrt(1+gx**2+gy**2);nx,ny=-gx*nz,-gy*nz
        lam=nx*-.50+ny*-.58+nz*.64;sp_=np.clip(nx*-.55+ny*-.10+nz*.83,0,1)**60
        rg=np.random.default_rng(4);vein=sum(a*cv2.resize(rg.random((k*3,k)).astype(np.float32),(ww,hh),interpolation=cv2.INTER_CUBIC) for k,a in((3,1.),(7,.6),(16,.35)));vein=(vein-vein.mean())/vein.std()
        thin=np.exp(-dt/5)   # light shines through the thin edge, most on the side away from the lamp
        glow=np.clip(nx*.55+ny*.62,0,1)
        for c,(hi,lo) in JADE.items():
            t=np.clip(JT[c]+.42*(lam-.64)+.085*vein+.30*thin+.55*glow-.42*np.clip(h,0,1)**2,0,1)[...,None];lin=np.float32(lo)*(1-t)+np.float32(hi)*t;lin=lin+(np.float32([.95,.97,.93])-lin)*(sp_*np.clip(.75+.2*vein,.25,1)*.85)[...,None]
            pics[c]=np.where(lin<=.0031308,lin*12.92,1.055*np.maximum(lin,1e-6)**(1/2.4)-.055)[...,::-1]*255
    for v in range(4):
        S={0:[],1:[(0,0,1.0,45)],2:[(-58,0,1.,0),(58,0,1.,0)],3:[(-96,0,.93,0),(0,0,.93,0),(96,0,.93,0)]}[v];A=np.zeros((N,N),np.float32);H=A.copy();C={c:np.zeros((N,N,3),np.float32) for c in 'YOR'}
        for dx,dy,s,a in S:
            f=N/n0;M=cv2.getRotationMatrix2D((cx,cy),-a,s*f/K);M[:,2]+=np.array([N/2+dx*f-cx,N/2+dy*f-cy]);w=lambda i:cv2.warpAffine(i,M,(N,N),flags=cv2.INTER_AREA if 0 else cv2.INTER_LINEAR)
            q=cv2.GaussianBlur;aa=w(q(al,(0,0),1.1));A=np.maximum(A,aa);H=np.maximum(H,w((jh if name=='jade' else np.clip(dt/7,0,1)).astype(np.float32)))
            for c in C:C[c]+=w(q(np.clip(pics[c],0,255).astype(np.float32),(0,0),1.0))*(aa>.002)[...,None]
        if v:
            sh=np.clip(cv2.GaussianBlur(cv2.dilate(A,np.ones((7,7))),(0,0),5),0,1)*(.5 if name=='jade' else .72);T=np.maximum(A,sh)
            for c in C:cv2.imwrite(f'{out}d_{name}_b{v}{c}.png',np.dstack([(C[c]*(A/np.maximum(T,1e-3))[...,None] if name=='jade' else I.precomp(C[c]*(A/np.maximum(T,1e-3))[...,None])),T*255]).clip(0,255).astype(np.uint8))
        h=cv2.GaussianBlur(H if name=='jade' else H*(2-H),(0,0),1.6)*(.035 if name=='jade' else .030);px=2/N;gx,gy=np.gradient(h,px,axis=1),np.gradient(h,px,axis=0);nn=np.dstack([-gx,gy,np.ones_like(gx)]);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
        cv2.imwrite(f'{out}d_{name}_{v}_n.jpg',(nn[...,::-1]*.5+.5)*255,[cv2.IMWRITE_JPEG_QUALITY,90])
# ---- relief ----
Y,X=np.mgrid[0:n0,0:n0].astype(np.float32)
def step(d,w):t=np.clip(-d/w,0,1);return t*t*(3-2*t)
def box(b):x0,y0,x1,y1=b;return np.maximum(np.maximum(x0-X,X-x1),np.maximum(y0-Y,Y-y1))
def disc(c,r):return np.hypot(X-c[0],Y-c[1])-r
HOLES=[dict(p=[(38,126,90,394)],q=[(400,116,490,386)],g=[(146,420,348,490)],strap=(395,205,512,266),bolt=[(98,81),(388,73),(98,448),(385,447)]),
 dict(p=[],q=[(425,112,500,385)],g=[(32,108,86,386),(122,22,374,82),(130,430,386,505)],bolt=[(60,34),(427,27),(54,434),(434,428)],plate=(87,86,412,390)),
 dict(p=[],q=[(24,118,90,360)],g=[(132,42,440,102),(130,390,426,448)],strap=(0,205,92,266),bolt=[(487,80),(478,430)])]
def relief(name,k,raw):
    h=np.zeros((n0,n0),np.float32)
    if name=='relic':
        p=np.float32(OCT[k]);d=D.poly([tuple(i) for i in p],X,Y);h-=.024*step(d,9)
    elif name=='sector':
        S=HOLES[k]
        if 'plate' in S:h+=.012*step(box(S['plate']),8)
        for b in S['p']+S['q']+S['g']:h=h-.046*step(box(b),8)
        for b,c,r in [(b,(b[0]+b[2])/2,20) for b in S['p']]+[(b,470 if k==0 else (472 if k==1 else 999),17) for b in S['q']]:
            h=np.where((box(b)<0)&(np.abs(X-c)<r),np.maximum(h,-.043+.036*np.sqrt(np.clip(1-((X-c)/r)**2,0,1))),h)
        if 'strap' in S:h=np.maximum(h,.012*step(box(S['strap']),7)-1*(box(S['strap'])>0))
        for c in S['bolt']:h+=.014*step(disc(c,28),9)
    else:
        b,g,r=[cv2.resize(raw,(n0,n0),interpolation=cv2.INTER_AREA)[...,i] for i in range(3)];gold=(((r>g*1.05)&(r>80))|((b>.8*r)&(r>150))).astype(np.uint8);gold=cv2.morphologyEx(gold,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))
        h+=.024*np.clip(cv2.GaussianBlur(gold.astype(np.float32),(0,0),4),0,1)-.024;h+=.020*np.clip((cv2.GaussianBlur(g,(0,0),5)-85)/110,0,1)*(1-gold)
    return h
def mesh(name,out):
    G=48;D.GRID=G;r,s=D.R[name],D.SIZE[name];t=np.linspace(-1,1,G+1);prim=[];hs=[]
    for f in range(6):
        k=ORD[f];raw=cv2.imread(f'{out}raw_{name}{k%3}.png').astype(np.float32);raw=goldcorners(raw,cv2.imread(f'{out}raw_jade0.png').astype(np.float32)) if name=='jade' else raw;h=relief(name,k%3,raw);h=h if k<3 else h[::-1,::-1] if k!=4 else h[:,::-1];hs.append(cv2.GaussianBlur(h.astype(np.float32),(0,0),4.2))
    for f,(n,u,v) in enumerate(D.FACES):
        n,u,v=[np.array(a,float) for a in(n,u,v)];uu,vv=np.meshgrid(t,t);q=n+uu[...,None]*u+vv[...,None]*v;p0,d,w=solid(name,q)
        m=cv2.remap(hs[f],((uu+1)/2*n0-.5).astype(np.float32),((1-vv)/2*n0-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        e=np.clip((1-np.maximum(np.abs(uu),np.abs(vv)))/.07,0,1);m=m*e
        if w is not None:t2=w.min(-1);m=np.where(t2>=0,.012*np.clip(t2/.14,0,1),m)   # plates stand a little proud
        prim.append(p0*s+d*m[...,None])
    acc={};nor=[];E=[(i,j) for i in range(G+1) for j in range(G+1) if i in(0,G) or j in(0,G)]
    for p in prim:
        w=np.cross(np.gradient(p,axis=1),np.gradient(p,axis=0));w/=np.linalg.norm(w,axis=2,keepdims=True)+1e-9;nor.append(w)
        for i,j in E:acc.setdefault(tuple(np.round(p[i,j],4)),[]).append(w[i,j])
    for p,w in zip(prim,nor):
        for i,j in E:a=np.sum(acc[tuple(np.round(p[i,j],4))],0);w[i,j]=a/np.linalg.norm(a)
    D.glb(f'{out}dd_{name}.glb',prim,nor,fold=name=='relic')
ORD=[2,5,1,4,0,3]   # sheet on each box face +x -x +y -y +z -z: right, top and front as on the concept
def main():
    con=cv2.imread(sys.argv[1]);out=sys.argv[2].rstrip('/')+'/';what=sys.argv[3:] or ['sheets','bullets','mesh'];sets=['relic','sector','jade']
    if 'sheets' in what:
        with ProcessPoolExecutor(min(9,os.cpu_count())) as ex:print(list(ex.map(sheet,[(con,s,k,out) for s in sets for k in range(3)])))
    for s in sets:
        if 'sheets' in what or 'atlas' in what:atlas(s,out,con)
        if 'sheets' in what or 'mask' in what:paintmask(s,out)
        if 'bullets' in what:bullets(con,s,out)
        if 'mesh' in what:mesh(s,out)
if __name__=='__main__':main()
