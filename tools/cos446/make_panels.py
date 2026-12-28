import cv2,numpy as np
S=512
rng=np.random.default_rng(11)
B={ # bullet source boxes in the rectified concept fronts (from faces.py)
 'Jade':dict(b=(152,216,100,175,375,385,408,145,222),tex=(160,205,195,360)),
 'Polar':dict(b=(108,182,80,170,425,437,467,100,190),tex=(118,172,200,400)),
 'Relic':dict(b=(145,210,93,180,393,405,440,138,218),tex=(152,203,200,380)),
 'Sector':dict(b=(215,280,125,190,370,368,392,208,288),tex=(222,272,200,350)),
}
def shape(w,h):
    W,H=int(w),int(h);m=np.zeros((H,W),np.uint8);cx=W/2
    tip=int(H*.30);body_end=int(H*.86);bar0=int(H*.90)
    pts=np.array([[W*.06,body_end],[W*.06,tip],[cx-W*.26,tip-H*.075],[cx,0],[cx+W*.26,tip-H*.075],[W*.94,tip],[W*.94,body_end]],np.int32)
    cv2.fillPoly(m,[pts],255);cv2.line(m,(int(W*.06),tip+1),(int(W*.94),tip+1),0,2)
    cv2.rectangle(m,(0,bar0),(W-1,H-1),255,-1);return m
def sprite(src,cfg,w,h):
    x0,x1,y0,y1=cfg['tex'];t=cv2.resize(src[y0:y1,x0:x1],(int(w),int(h)),interpolation=cv2.INTER_CUBIC)
    m=shape(w,h);d=cv2.distanceTransform((m>0).astype(np.uint8),cv2.DIST_L2,5);hg=np.clip(d/5.0,0,1)
    gy,gx=np.gradient(cv2.GaussianBlur(hg,(0,0),1.2));light=np.clip(1+(-gx-gy)*3.2,.45,1.7)
    return np.clip(t.astype(np.float32)*light[...,None],0,255),m.astype(np.float32)/255
def paste(face,col,a,cx,cy,ang,H):
    h,w=a.shape;D=int(np.hypot(w,h))+8
    C=np.zeros((D,D,3),np.float32);A=np.zeros((D,D),np.float32);ox=(D-w)//2;oy=(D-h)//2;C[oy:oy+h,ox:ox+w]=col;A[oy:oy+h,ox:ox+w]=a
    R=cv2.getRotationMatrix2D((D/2,D/2),ang,1.0);C=cv2.warpAffine(C,R,(D,D),flags=cv2.INTER_CUBIC);A=cv2.warpAffine(A,R,(D,D),flags=cv2.INTER_LINEAR)
    P=D;f=cv2.copyMakeBorder(face,P,P,P,P,cv2.BORDER_REFLECT).astype(np.float32);Hh=cv2.copyMakeBorder(H,P,P,P,P,cv2.BORDER_REFLECT);x=int(cx-D/2)+P;y=int(cy-D/2)+P
    sh=cv2.GaussianBlur(A,(0,0),5);sh=np.roll(np.roll(sh,5,0),4,1)
    reg=f[y:y+D,x:x+D];reg*=(1-.55*sh[...,None]);reg[:]=reg*(1-A[...,None])+C*A[...,None]
    hr=Hh[y:y+D,x:x+D];hr[:]=np.maximum(hr,cv2.GaussianBlur(A,(0,0),1.5))
    return np.clip(f[P:P+S,P:P+S],0,255).astype(np.uint8),Hh[P:P+S,P:P+S]
def fbm(n,oct=5,s=4,seed=0):
    r=np.random.default_rng(seed);out=np.zeros((n,n),np.float32);a=1
    for o in range(oct):
        k=s*2**o;g=r.random((k+1,k+1)).astype(np.float32);out+=a*cv2.resize(g,(n,n),interpolation=cv2.INTER_CUBIC);a*=.5
    return (out-out.min())/(out.max()-out.min())
# ---- panel backgrounds ----
def bg_relic():
    b=cv2.imread('/tmp/df/raw_Relic_0.png');c=b[30:482,30:482];return cv2.resize(c,(S,S),interpolation=cv2.INTER_CUBIC)
def bg_sector():
    b=cv2.imread('/tmp/df/raw_Sector_0.png');c=cv2.resize(b[118:418,86:428],(S,S),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    g=c.mean(2,keepdims=True);c=g+(c-g)*.25;return np.clip(c*1.08,0,255).astype(np.uint8)
def bg_jade():
    b=cv2.imread('/tmp/df/raw_Jade_0.png');c=cv2.resize(b[34:478,34:478],(S,S),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    # the centre had a stray inpainted shape: replace it with deep jade cloud, keep the carved swirls around it
    n=fbm(S,5,3,5)[...,None];deep=np.array([38,92,30],np.float32)*(.7+.6*n)+np.array([20,40,10],np.float32)*fbm(S,4,8,6)[...,None]
    yy,xx=np.mgrid[0:S,0:S];r=np.hypot((xx-S/2)/175,(yy-S/2)/185);m=np.clip((1.15-r)/.35,0,1)[...,None]
    return np.clip(c*(1-m)+deep*m,0,255).astype(np.uint8)
def bg_polar():
    # faceted crystal: voronoi cells each with its own gradient, thin bright facet edges and fine cracks
    n=48;p=rng.random((n,2))*S;yy,xx=np.mgrid[0:S,0:S].astype(np.float32)
    best=np.full((S,S),1e9,np.float32);sec=np.full((S,S),1e9,np.float32);idx=np.zeros((S,S),np.int32)
    for i,(px,py) in enumerate(p):
        for ox in (-S,0,S):
            for oy in (-S,0,S):
                d=np.hypot(xx-px-ox,yy-py-oy);m=d<best;sec=np.where(m,best,np.minimum(sec,d));best=np.where(m,d,best);idx=np.where(m,i,idx)
    g=rng.normal(0,1.6,(n,2));base=rng.uniform(.6,1.0,n)
    v=base[idx]+ (g[idx,0]*(xx-p[idx,0])+g[idx,1]*(yy-p[idx,1]))/S*.35
    edge=np.clip(1-(sec-best)/3.0,0,1);v=v+edge*.25
    cr=fbm(S,6,6,9);cracks=np.clip(1-np.abs(cr-.5)*40,0,1)*.25;v=v+cracks
    v=np.clip(v,.62,1.25);rr=np.hypot(xx-S/2,yy-S/2)/S;v=v*(1-.18*rr)+.05*fbm(S,5,5,12);v=cv2.GaussianBlur(v,(0,0),.7)
    v=.15+.85*(v-.62)/.53;v=np.clip(v,0,1.25)**1.15;col=np.dstack([v*190+62,v*178+50,v*150+40]);  # BGR: slightly blue
    return np.clip(col,0,255).astype(np.uint8)
BG={'Relic':bg_relic,'Polar':bg_polar,'Sector':bg_sector,'Jade':bg_jade}
SZ={'Relic':.58,'Polar':.66,'Sector':.62,'Jade':.56}   # bullet height as part of the panel
OUT='/tmp/d446/tex/'
sheet=[]
for k,cfg in B.items():
    src=cv2.imread(f'/tmp/df/{k}_front.png');bg=BG[k]();b=cfg['b'];w0=b[1]-b[0];h0=b[6]-b[2];sc=SZ[k]*S/h0;w=w0*sc;h=h0*sc
    row=[]
    for v in range(4):
        f=bg.copy();H=np.zeros((S,S),np.float32)
        if v==1: c,a=sprite(src,cfg,w*1.1,h*1.1);f,H=paste(f,c,a,S/2,S/2,-45,H)
        elif v==2:
            c,a=sprite(src,cfg,w,h)
            for cx in (S/2-w*.95,S/2+w*.95): f,H=paste(f,c,a,cx,S/2,0,H)
        elif v==3:
            c,a=sprite(src,cfg,w*.86,h*.94)
            for cx in (S/2-w*1.42,S/2,S/2+w*1.42): f,H=paste(f,c,a,cx,S/2,0,H)
        nm=f'd_{k.lower()}_{v}';cv2.imwrite(OUT+nm+'.jpg',f,[cv2.IMWRITE_JPEG_QUALITY,88])
        g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY).astype(np.float32)/255*.6+H*.8;hh=cv2.GaussianBlur(g,(0,0),1.6)
        gx=cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3);s=2.2
        nn=np.dstack([np.ones_like(hh),gy*s,-gx*s]);nn/=np.linalg.norm(nn,axis=2,keepdims=True);nn=nn*.5+.5
        cv2.imwrite(OUT+nm+'_n.jpg',(nn*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88]);row.append(cv2.resize(f,(256,256)))
    sheet.append(np.concatenate(row,1))
cv2.imwrite('/tmp/s/panels446.jpg',np.concatenate(sheet,0))
# ---- materials for the 3D parts ----
def save(n,a): cv2.imwrite(OUT+n+'.jpg',np.clip(a,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
N=512
def scratches(n,cnt,seed):
    r=np.random.default_rng(seed);m=np.zeros((n,n),np.float32)
    for i in range(cnt):
        x,y=r.random(2)*n;a=r.random()*np.pi;l=r.uniform(8,60);cv2.line(m,(int(x),int(y)),(int(x+np.cos(a)*l),int(y+np.sin(a)*l)),float(r.uniform(.3,1)),1,cv2.LINE_AA)
    return m
g1=fbm(N,6,4,1);g2=fbm(N,4,16,2);sc1=scratches(N,500,3);f1=fbm(N,4,24,21);f2=fbm(N,3,48,22)
# worn brass: warm metal, dark grime in the low spots, bright scratches
brass=np.array([34,86,124],np.float32)*(.78+.3*f1[...,None]+.12*g1[...,None])*(1-.35*np.clip(f2-.55,0,1)[...,None]*2)+sc1[...,None]*45;save('brass',brass)
save('brass_r',(.38+.3*f2-.2*sc1)*255)
gun=np.array([62,62,64],np.float32)*(.8+.3*f1[...,None]+.15*g1[...,None])+np.array([8,20,34],np.float32)*np.clip(f2-.6,0,1)[...,None]*3+sc1[...,None]*45;save('gun',gun)
save('gun_r',(.45+.35*g2-.25*sc1)*255)
cop=np.array([50,95,175],np.float32)*(.7+.5*g1[...,None]);cop=cop*(1-.4*np.clip(g2-.6,0,1)[...,None]*2);save('copper',cop)
sil=np.array([120,118,116],np.float32)*(.8+.3*f1[...,None])-np.clip(f2-.6,0,1)[...,None]*120;save('silver',sil)
gold=np.array([50,165,220],np.float32)*(.85+.25*g1[...,None]);save('gold',gold)
v=fbm(N,6,3,7);xx=np.mgrid[0:N,0:N][1]/N;veins=np.abs(np.sin((xx*5+v*6)*np.pi));vein=np.clip(1-veins*6,0,1)+np.clip(1-np.abs(np.sin((xx*11+v*9)*np.pi))*10,0,1)*.5
marble=np.full((N,N,3),222,np.float32)-vein[...,None]*np.array([140,138,132])-(1-fbm(N,4,6,8))[...,None]*20;save('marble',marble)
yy,xx=np.mgrid[0:N,0:N];s=((xx+yy)//64)%2;wr=fbm(N,5,8,9);yel=np.where(s[...,None]==0,np.array([20,175,225],np.float32),np.array([24,24,26],np.float32))
yel=yel*(1-.5*(wr>.68)[...,None])+sc1[...,None]*60;save('hazard',yel)
print('ok')
