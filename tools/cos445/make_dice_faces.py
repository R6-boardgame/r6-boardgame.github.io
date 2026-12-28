import cv2,numpy as np,json
S=512
B={ # per set: bullet boxes (x0,x1,ytip,ybody0,ybody1,bar0,bar1,barx0,barx1) for the two bullets, sample region for bullet texture, mirror side
 'Jade':dict(b=[(152,216,100,175,375,385,408,145,222),(270,334,100,175,375,385,408,262,340)],tex=(160,205,195,360),mir=None),
 'Polar':dict(b=[(108,182,80,170,425,437,467,100,190),(243,317,80,170,425,437,467,235,325)],tex=(118,172,200,400),mir='R'),
 'Relic':dict(b=[(145,210,93,180,393,405,440,138,218),(268,335,93,180,393,405,440,262,342)],tex=(152,203,200,380),mir=None),
 'Sector':dict(b=[(215,280,125,190,370,368,392,208,288),(335,395,125,190,370,368,392,328,402)],tex=(222,272,200,350),mir='R',det=.25),
}
def bullet_mask(x0,x1,yt,y0,y1,b0,b1,bx0,bx1,pad=0):
    m=np.zeros((S,S),np.uint8);cx=(x0+x1)/2;w=(x1-x0)
    pts=np.array([[x0-pad,y1+pad],[x0-pad,y0],[cx-w*.28,y0-(y0-yt)*.25],[cx,yt-pad],[cx+w*.28,y0-(y0-yt)*.25],[x1+pad,y0],[x1+pad,y1+pad]],np.int32)
    cv2.fillPoly(m,[pts],255);cv2.rectangle(m,(bx0-pad,b0-pad),(bx1+pad,b1+pad),255,-1);return m
def remove(im,cfg):
    m=np.zeros((S,S),np.uint8)
    for b in cfg['b']: cv2.rectangle(m,(min(b[0],b[7])-14,b[2]-22),(max(b[1],b[8])+14,b[6]+14),255,-1)
    m=cv2.dilate(m,np.ones((5,5),np.uint8))
    low=cv2.inpaint(im,m,21,cv2.INPAINT_TELEA)
    # high-frequency detail borrowed from a shifted copy so the patch is not smooth
    det=im.astype(np.float32)-cv2.GaussianBlur(im,(0,0),6).astype(np.float32)
    xs=np.arange(S);src=np.where(xs<S//2,xs+230,xs-230)%S;use=det[:,src]*cfg.get('det',.9)/.9
    f=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),4)[...,None]
    out=low.astype(np.float32)+use*f*.9
    return np.clip(out,0,255).astype(np.uint8)
def mirror(im,side):
    if side=='R': h=im[:,S//2:];return np.concatenate([h[:,::-1],h],1)
    if side=='L': h=im[:,:S//2];return np.concatenate([h,h[:,::-1]],1)
    return im
def shape(w,h):
    # bullet silhouette in its own box (upright, tip up), returns mask float and height map
    W,H=int(w),int(h);m=np.zeros((H,W),np.uint8);cx=W/2
    tip=int(H*.30);body_end=int(H*.86);bar0=int(H*.90)
    pts=np.array([[W*.06,body_end],[W*.06,tip],[cx-W*.26,tip-H*.075],[cx,0],[cx+W*.26,tip-H*.075],[W*.94,tip],[W*.94,body_end]],np.int32)
    cv2.fillPoly(m,[pts],255);cv2.line(m,(int(W*.06),tip+1),(int(W*.94),tip+1),0,2)
    cv2.rectangle(m,(0,bar0),(W-1,H-1),255,-1)
    return m
def bullet_sprite(src,cfg,w,h):
    x0,x1,y0,y1=cfg['tex'];t=src[y0:y1,x0:x1];t=cv2.resize(t,(int(w),int(h*1.0)),interpolation=cv2.INTER_CUBIC)
    m=shape(w,h);d=cv2.distanceTransform((m>0).astype(np.uint8),cv2.DIST_L2,5);hgt=np.clip(d/5.0,0,1)
    gy,gx=np.gradient(cv2.GaussianBlur(hgt,(0,0),1.2));light=np.clip(1+(-gx-gy)*3.2,0.45,1.7)
    col=np.clip(t.astype(np.float32)*light[...,None],0,255)
    return col,m.astype(np.float32)/255
def paste(face,col,a,cx,cy,ang):
    h,w=a.shape;D=int(np.hypot(w,h))+8
    C=np.zeros((D,D,3),np.float32);A=np.zeros((D,D),np.float32);ox=(D-w)//2;oy=(D-h)//2;C[oy:oy+h,ox:ox+w]=col;A[oy:oy+h,ox:ox+w]=a
    R=cv2.getRotationMatrix2D((D/2,D/2),ang,1.0);C=cv2.warpAffine(C,R,(D,D),flags=cv2.INTER_CUBIC);A=cv2.warpAffine(A,R,(D,D),flags=cv2.INTER_LINEAR)
    P=D;f=cv2.copyMakeBorder(face,P,P,P,P,cv2.BORDER_REFLECT).astype(np.float32);x=int(cx-D/2)+P;y=int(cy-D/2)+P
    # contact shadow
    sh=cv2.GaussianBlur(A,(0,0),5);sh=np.roll(np.roll(sh,5,0),4,1)
    reg=f[y:y+D,x:x+D];reg*=(1-.55*sh[...,None]);reg[:]=reg*(1-A[...,None])+C*A[...,None];return np.clip(f[P:P+S,P:P+S],0,255).astype(np.uint8)
DIE={'Y':[0,0,1,1,2,2],'O':[0,1,1,2,2,3],'R':[1,1,2,2,3,3]}
ENAMEL={'Y':(64,200,242),'O':(40,128,239),'R':(52,64,224)}  # BGR
def enamel(face,L):
    f=face.astype(np.float32);m=np.zeros((S,S),np.uint8);r=36;i=40
    cv2.rectangle(m,(i,i),(S-1-i,S-1-i),255,7,lineType=cv2.LINE_AA)
    a=m.astype(np.float32)/255;col=np.array(ENAMEL[L],np.float32)
    hl=cv2.GaussianBlur(a,(0,0),1.5);f=f*(1-a[...,None])+ (col*(.75+.5*hl[...,None]))*a[...,None]
    sh=cv2.GaussianBlur(a,(0,0),3);return np.clip(f*(1-.25*np.clip(sh-a,0,1)[...,None]),0,255).astype(np.uint8)
def make(k,cfg):
    src=cv2.imread(f'/tmp/df/{k}_front.png');blank=mirror(remove(src,cfg),cfg['mir'])
    b=cfg['b'][0];w=b[1]-b[0];h=(b[6]-b[2])
    faces={}
    for v in (0,1,2,3):
        f=blank.copy()
        if v==1:
            col,a=bullet_sprite(src,cfg,w*1.12,h*1.12);f=paste(f,col,a,S/2,S/2,-45)
        elif v==2:
            col,a=bullet_sprite(src,cfg,w,h)
            for cx in (S/2-62,S/2+62): f=paste(f,col,a,cx,S/2+4,0)
        elif v==3:
            col,a=bullet_sprite(src,cfg,w*.82,h*.92)
            for cx in (S/2-88,S/2,S/2+88): f=paste(f,col,a,cx,S/2+4,0)
        faces[v]=f
    return faces
out={}
for k,cfg in B.items():
    fs=make(k,cfg)
    for L,vals in DIE.items():
        for i,v in enumerate(vals):
            cv2.imwrite(f'/tmp/df/face_{k}_{L}{i}.png',enamel(fs[v],L))
    for v,f in fs.items(): cv2.imwrite(f'/tmp/df/raw_{k}_{v}.png',f)
print('ok')
# game assets: plain faces (the die colour frame is drawn in the game) and normal maps from the relief
for k in B:
    for v in range(4):
        f=cv2.imread(f'/tmp/df/raw_{k}_{v}.png');cv2.imwrite(f'/tmp/df/game/d_{k.lower()}_{v}.jpg',f,[cv2.IMWRITE_JPEG_QUALITY,86])
        g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;h=cv2.GaussianBlur(g,(0,0),1.6)
        gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3);s=2.2
        n=np.dstack([np.ones_like(h),gy*s,-gx*s]);n/=np.linalg.norm(n,axis=2,keepdims=True)  # BGR order: B=z,G=y,R=x
        n=n*.5+.5;n[...,0]=np.clip(n[...,0],0,1)
        cv2.imwrite(f'/tmp/df/game/d_{k.lower()}_{v}_n.jpg',(n*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
