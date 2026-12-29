# Frozen Front die (v449). The ice is the concept sheet's own ice: each window of the painted die is unwrapped as it is,
# the painted bullets are replaced by neighbouring ice (exemplar fill, no invented pattern), and the pictures are stored so
# that the game's tone mapping shows them in the concept's colours. The silver frame is one fused solid.
#   python3 make_polar.py <concept.png> <out dir> [ice|bullets|mesh ...]
import cv2,numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import make_dice as D
P=2.3;W=.955                 # window outline |u|^P+|v|^P = W^P
S0=512;Z=1500/540;OX,OY=660,0  # outline points were picked on a 1500 px enlargement of the 540 px crop at (660,0)
SRC=[ # centre, face right, face up, window outline
 ((490,960),(310,70),(-5,-420),[(85,1000),(130,860),(82,730),(95,615),(135,560),(200,543),(270,560),(335,612),(420,650),(560,676),(690,712),(775,770),(840,855),(885,945),(900,1030),(884,1130),(840,1215),(775,1290),(695,1338),(600,1366),(500,1372),(435,1355),(372,1308),(290,1258),(195,1236),(130,1200),(97,1140),(80,1060)]),
 ((762,360),(470,97),(215,-255),[(297,370),(320,290),(398,200),(505,142),(642,110),(800,107),(958,122),(1083,161),(1170,208),(1218,265),(1226,328),(1190,402),(1122,470),(1015,539),(888,588),(750,612),(622,607),(505,578),(410,522),(332,445)]),
 ((1185,895),(210,-130),(10,-430),[(962,1000),(963,885),(988,788),(1032,690),(1108,602),(1205,523),(1300,475),(1362,456),(1388,500),(1400,600),(1401,720),(1388,838),(1363,945),(1310,1052),(1232,1160),(1144,1257),(1078,1314),(1038,1326),(996,1262),(973,1150)])]
def unwrap(con,k,n=S0):
    c,ex,ey,out=[np.array(a,float) for a in SRC[k]];M=np.linalg.inv(np.stack([ex,ey],1));q=(out-c)@M.T;s=np.abs(q).max(0);q=q/s
    an=np.arctan2(q[:,1],q[:,0]);ra=np.hypot(*q.T);i=np.argsort(an);an,ra=an[i],ra[i];an=np.concatenate([an-2*np.pi,an,an+2*np.pi]);ra=np.tile(ra,3)
    y,x=np.mgrid[0:n,0:n];u=(x+.5)/n*2-1;v=1-(y+.5)/n*2;rho=((np.abs(u)**P+np.abs(v)**P)**(1/P))/W;rho=np.where(rho>1,np.maximum(2-rho,.80),rho)
    t=np.arctan2(v,u);r=np.interp(t,an,ra)*rho*.955;can=1/((np.abs(np.cos(t))**P+np.abs(np.sin(t))**P)**(1/P))*rho*.90;w=(np.clip(rho,0,1)**4);r=r*w+can*(1-w);p=(np.stack([r*np.cos(t),r*np.sin(t)],-1)*s)@np.stack([ex,ey],1).T+c
    m=(p/Z+np.array([OX,OY])).astype(np.float32);return cv2.remap(con,m[...,0],m[...,1],cv2.INTER_LANCZOS4)
def exemplar(im,mask,p=17,keep=None):
    # copy whole patches of real ice into the hole, always at its best-supported border point
    h=p//2;im=im.astype(np.float32).copy();hole=mask>0;ban=cv2.dilate(hole.astype(np.uint8),np.ones((p,p)))>0;y,x=np.mgrid[0:S0,0:S0];u=(x+.5)/S0*2-1;v=(y+.5)/S0*2-1
    ban|=(np.abs(u)**P+np.abs(v)**P)**(1/P)>W*.93 if keep is None else keep==0;conf=(~hole).astype(np.float32);rg=np.random.default_rng(1);orig=im.copy()
    while hole.any():
        edge=hole&(cv2.erode(hole.astype(np.uint8),np.ones((3,3)))==0);c=cv2.boxFilter(conf,-1,(p,p));g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);gr=np.hypot(cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1));gr=cv2.boxFilter(np.where(cv2.dilate(hole.astype(np.uint8),np.ones((3,3)))>0,0,gr),-1,(p,p))
        pr=np.where(edge,c*(1+gr/(gr.max()+1)),-1);cy,cx=np.unravel_index(pr.argmax(),pr.shape);y0,x0=np.clip(cy-h,0,S0-p),np.clip(cx-h,0,S0-p);sl=np.s_[y0:y0+p,x0:x0+p]
        k=(~hole[sl]).astype(np.float32);e=cv2.matchTemplate(orig,im[sl],cv2.TM_SQDIFF,mask=np.repeat(k[...,None],3,2));e[ban[h:h+e.shape[0],h:h+e.shape[1]]]=np.inf
        c10=np.argpartition(e.ravel(),6)[:6];j=c10[rg.integers(6)];yy,xx=np.unravel_index(j,e.shape);pt=orig[yy:yy+p,xx:xx+p]
        a=cv2.GaussianBlur(np.where(hole[sl],1,0).astype(np.float32),(0,0),1.6);a=np.where(hole[sl],1,a*.9)[...,None];im[sl]=im[sl]*(1-a)+pt*a;conf[sl]=np.where(hole[sl],c[cy,cx]*.98,conf[sl]);hole[sl]=False
    return im
# three.js ACES filmic, inverted, so an emissive picture comes out of the renderer in its own colours
AI=np.array([[.59719,.35458,.04823],[.07600,.90834,.01566],[.02840,.13383,.83777]]);AO=np.array([[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]])
GAIN=1.9
def precomp(bgr,exposure=.95):
    s=np.clip(bgr[...,::-1]/255.,0,.985);lin=np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4);y=np.clip(lin@np.linalg.inv(AO).T,1e-4,.97)
    a=1-y*.983729;b=.0245786-y*.4329510;c=-.000090537-y*.238081;x=(-b+np.sqrt(np.maximum(b*b-4*a*c,0)))/(2*a);l=np.clip(x@np.linalg.inv(AI).T,0,None)*.6/exposure/GAIN
    l=np.clip(l,0,1);o=np.where(l<=.0031308,l*12.92,1.055*l**(1/2.4)-.055);return (o*255)[...,::-1]
def up(a,n=768,crisp=0.):
    b=cv2.resize(a.astype(np.float32),(n,n),interpolation=cv2.INTER_LANCZOS4);return np.clip(b+.55*(b-cv2.GaussianBlur(b,(0,0),1.5))+crisp*(b-cv2.GaussianBlur(b,(0,0),4)),0,255)
def ice(con,out,only=False):
    con=con.astype(np.float32);sheets=[]
    for k in range(0 if only else 3):
        im=unwrap(con,k);b,g,r=im[...,0],im[...,1],im[...,2];l=im.mean(2)
        m=((b>r+12)&(l<98)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));n,lb,st,_=cv2.connectedComponentsWithStats(m);yy,xx=np.mgrid[0:S0,0:S0]
        keep=np.isin(lb,[i for i in range(1,n) if st[i,4]>420])&(np.hypot(xx-S0/2,yy-S0/2)<S0*.43);m=cv2.morphologyEx(keep.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));m=cv2.dilate(m,np.ones((13,13),np.uint8))
        sheets.append(exemplar(im,m))
    v=1-(np.mgrid[0:S0,0:S0][0]+.5)/S0*2;u=(np.mgrid[0:S0,0:S0][1]+.5)/S0*2-1;rho=(np.abs(u)**P+np.abs(v)**P)**(1/P)/W
    # the small corner windows show ice from further in on the same sheet
    f=np.where(rho>1.0,np.clip(2-rho,.70,1)/rho,1).astype(np.float32);mx=((u*f+1)/2*S0-.5).astype(np.float32);my=((1-v*f)/2*S0-.5).astype(np.float32);sheets=[cv2.remap(a,mx,my,cv2.INTER_CUBIC) for a in sheets]
    rim=1-.32*np.exp(-(np.abs(rho-1)/.035)**2)
    for k in range(0 if only else 6):
        im=sheets[k%3];im=im if k<3 else im[::-1,::-1] if k!=4 else im[:,::-1];cv2.imwrite(f'{out}d_polar_ice{k}.jpg',precomp(up(im*rim[...,None],crisp=.9 if k%3==2 else 0)),[cv2.IMWRITE_JPEG_QUALITY,90])
    # bullets: engraved, filled with the concept's own dark blue; clean cut edge with a thin bright lower lip
    nv=con[int(960/Z):int(1130/Z),int(OX+335/Z):int(OX+425/Z)];m=nv.mean((0,1));nv=nv-cv2.GaussianBlur(nv,(0,0),9)+m;t=np.concatenate([nv,nv[:,::-1]],1);t=np.concatenate([t,t[::-1]],0);t=cv2.resize(t,None,fx=5.5,fy=5.5,interpolation=cv2.INTER_CUBIC);k=D.N//min(t.shape[:2])+2;t=np.tile(t,(k,k,1))[:D.N,:D.N]
    for v_ in (0,1,2,3):
        d=D.bullets(v_,.93);h=np.zeros((D.N,D.N),np.float32)
        if v_:
            c=D.cover(d);sh=np.roll(np.roll(c,5,0),5,1);lip=np.clip(np.roll(np.roll(c,3,0),3,1)-c,0,1)*.22;inner=np.clip(c-sh,0,1)
            a=np.maximum(c,lip);q=lambda x:cv2.resize(x.astype(np.float32),(640,640),interpolation=cv2.INTER_AREA)
            # same engraved grain as the concept's dark blue; bright cyan, deep blue and purple tell yellow, orange and red dice apart
            g=(t.mean(2)/t.mean()-1)
            for L,(base,hi) in dict(Y=((246,196,30),(255,240,150)),O=((128,48,8),(214,120,40)),R=((196,26,132),(255,110,214))).items():
                col=np.array(base,np.float32)*(.86+.34*np.clip(g,-1,.4))[...,None]+(np.array(hi,np.float32)-np.array(base,np.float32))*np.clip(g-.22,0,1)[...,None]*.55
                col=col*(1-.70*cv2.GaussianBlur(inner,(0,0),1.5))[...,None];rgb=col*c[...,None]+np.array([238,234,226])*(1-c[...,None])
                cv2.imwrite(f'{out}d_polar_b{v_}{L}.png',np.dstack([precomp(q(rgb)),q(a)*255]).clip(0,255).astype(np.uint8))
            h=-.02*D.ss(0,.010,-d)
        gx=np.gradient(h,D.PX,axis=1);gy=np.gradient(h,D.PX,axis=0);n=np.dstack([-gx,gy,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
        cv2.imwrite(f'{out}d_polar_{v_}_n.jpg',(cv2.resize(n[...,::-1].astype(np.float32),(768,768),interpolation=cv2.INTER_AREA)*.5+.5)*255,[cv2.IMWRITE_JPEG_QUALITY,90])
# ---- shape ----
S,R=.418,.36
def wob(q):
    k=q/np.linalg.norm(q,axis=-1,keepdims=True);x,y,z=k[...,0],k[...,1],k[...,2];return .016*np.sin(x*3.1+.6)*np.cos(y*2.7+1.1)+.012*np.sin(z*4.3+x*2.2)
def surf(q,uu,vv,n):
    inn=np.clip(q,-(1-R),1-R);d=q-inn;d/=np.linalg.norm(d,axis=-1,keepdims=True)+1e-9;p=(inn+d*R)*S*(1+wob(q))[...,None]
    mn=np.minimum(np.abs(uu),np.abs(vv));return p+d*(.020*(1-uu**2)*(1-vv**2)+.022*D.ss(.78,1,mn))[...,None],d   # windows bulge, corners are full
def core():
    G=32;g=np.linspace(-1,1,G+1);prim=[];acc={};nor=[]
    for n,u,v in D.FACES:
        n,u,v=[np.array(a,float) for a in(n,u,v)];uu,vv=np.meshgrid(g,g);q=n+uu[...,None]*u+vv[...,None]*v;prim.append(surf(q,uu,vv,n)[0])
    for p in prim:
        w=np.cross(np.gradient(p,axis=1),np.gradient(p,axis=0));w/=np.linalg.norm(w,axis=2,keepdims=True);nor.append(w)
    E=[(i,j) for i in range(G+1) for j in range(G+1) if i in(0,G) or j in(0,G)]
    for p,w in zip(prim,nor):
        for i,j in E:acc.setdefault(tuple(np.round(p[i,j],4)),[]).append(w[i,j])
    for p,w in zip(prim,nor):
        for i,j in E:a=np.sum(acc[tuple(np.round(p[i,j],4))],0);w[i,j]=a/np.linalg.norm(a)
    return prim,nor
def frame():
    # six window rims melted into one body: the strands fuse along the die edges and flare where they part
    from scipy.spatial import cKDTree
    from skimage.measure import marching_cubes
    import fast_simplification
    h=.0068;ax=np.arange(-.54,.54,h);X=np.stack(np.meshgrid(ax,ax,ax,indexing='ij'),-1).reshape(-1,3).astype(np.float32);near=np.abs(X).max(1)>.30;Xn=X[near];K=.011;acc=np.zeros(len(Xn),np.float32);ang=np.linspace(0,2*np.pi,900,endpoint=False)
    for f,(n,u,v) in enumerate(D.FACES):
        n,u,v=[np.array(a,float) for a in(n,u,v)];c,s=np.cos(ang),np.sin(ang);w=(W+.028);a=np.sign(c)*np.abs(c)**(2/P)*w;b=np.sign(s)*np.abs(s)**(2/P)*w
        q=n+a[:,None]*u+b[:,None]*v;p,d=surf(q,a,b,n);mn=np.minimum(np.abs(a),np.abs(b));rad=.0188+.0105*np.exp(-((mn-.52)/.17)**2)+.0034*np.sin(q@np.array([5.1,3.7,4.3])+f)
        T=cKDTree(p-d*.004);ds,ix=T.query(Xn,workers=-1,distance_upper_bound=.16);ok=np.isfinite(ds);acc[ok]+=np.exp(-(ds[ok]-rad[ix[ok]])/K)
    F=np.full(len(X),1.,np.float32);F[near]=-K*np.log(acc+1e-12);F=F.reshape([len(ax)]*3);V,I,_,_=marching_cubes(F,0,spacing=(h,)*3);V=V+ax[0]
    V,I=fast_simplification.simplify(V.astype(np.float32),I.astype(np.int32),target_count=15000)
    gr=np.stack(np.gradient(F,h),-1);from scipy.ndimage import map_coordinates as mc
    N=np.stack([mc(gr[...,k],((V-ax[0])/h).T,order=1) for k in range(3)],1);N/=np.linalg.norm(N,axis=1,keepdims=True)
    t=np.einsum('ij,ij->i',np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]),N[I].mean(1));I[t<0]=I[t<0][:,::-1]
    # tint: bronze in the hollows, worn silver on the ridges (how far the skin stands out from its own blurred body)
    from scipy.ndimage import gaussian_filter as gf
    o=mc(gf(np.clip(F,-.05,.05),2.6),((V-ax[0])/h).T,order=1);o=np.clip((o-np.percentile(o,3))/(np.percentile(o,97)-np.percentile(o,3)),0,1)[:,None]
    x=V*21;ns=(np.sin(x[:,0]+1.7*np.sin(x[:,1]))*np.sin(x[:,1]*1.3+1.3*np.sin(x[:,2]))*np.sin(x[:,2]*.9+x[:,0]*.6))[:,None]
    C=np.array([.15,.10,.075])*(1-o)+np.array([.92,.80,.72])*o;C=C*(1+.22*ns);return V,N,np.clip(C,0,1),I
def main():
    out=sys.argv[2].rstrip('/')+'/';what=sys.argv[3:] or ['ice','mesh']
    if 'ice' in what:ice(cv2.imread(sys.argv[1]),out)
    if 'bullets' in what:ice(cv2.imread(sys.argv[1]),out,True)
    if 'mesh' in what:
        PR,NR=core();D.GRID=32;fr=frame();D.glb(out+'dd_polar.glb',PR,NR,fr);print('frame tris',len(fr[3]),'extent',np.abs(fr[0]).max(0))
if __name__=='__main__':main()
