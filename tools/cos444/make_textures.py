import numpy as np
from PIL import Image, ImageFilter
O='/tmp/bl/tex/';N=512;rng=np.random.default_rng(3)
def fbm(shape,oct=6,base=4,seed=0):
    r=np.random.default_rng(seed);out=np.zeros(shape,np.float32);a=1;tot=0
    for o in range(oct):
        f=base*2**o;g=r.random((f+1,f+1)).astype(np.float32)
        im=np.asarray(Image.fromarray((g*255).astype(np.uint8)).resize((shape[1],shape[0]),Image.BICUBIC)).astype(np.float32)/255
        out+=im*a;tot+=a;a*=.5
    return out/tot
def save(n,a,mode='RGB'):
    a=np.clip(a,0,1);Image.fromarray((a*255).astype(np.uint8)).save(O+n+'.jpg',quality=88)
def normal_from(h,s):
    gy,gx=np.gradient(h);n=np.stack([-gx*s,gy*s,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return n*.5+.5
# brushed metal: long horizontal streaks + a few scratches + faint smudges
st=rng.random((N,1)).astype(np.float32);streak=np.asarray(Image.fromarray((np.repeat(st,N,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur((0,.6)))).astype(np.float32)/255
fine=rng.random((N,N)).astype(np.float32);fine=np.asarray(Image.fromarray((fine*255).astype(np.uint8)).filter(ImageFilter.BoxBlur(0)).resize((N,N))).astype(np.float32)/255
fineH=np.asarray(Image.fromarray((fine*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0)).resize((N//16,N)).resize((N,N),Image.BILINEAR)).astype(np.float32)/255
sm=fbm((N,N),5,3,5)
sc=np.zeros((N,N),np.float32);
from PIL import ImageDraw
im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im)
for i in range(60):
    x,y=rng.random(2)*N;a=rng.normal(0,.5);L=rng.random()*120+20;d.line([x,y,x+np.cos(a)*L,y+np.sin(a)*L],fill=int(rng.random()*120+80),width=1)
sc=np.asarray(im).astype(np.float32)/255
h=streak*.5+fineH*.5
base=.62+.12*(h-.5)+.06*(sm-.5)-.1*sc
save('brushed_rough',.22+.18*(h-.5)+.25*(sm-.5)**2*4*.3+.25*sc)
save('brushed_nor',normal_from(h*1.0+sc*.6,3.0))
save('steel_diff',np.stack([base*.97,base*.99,base*1.03],-1))
save('gold_diff',np.stack([base*1.45,base*1.08,base*.48],-1))
# marble (calacatta): white with gray-gold veins from turbulence
y,x=np.mgrid[0:N,0:N]/N;t=fbm((N,N),6,3,11);t2=fbm((N,N),6,5,12)
v=np.abs(np.sin((x*1.6+y*.9+t*2.6)*np.pi*2.2));vein=np.clip(1-v*9,0,1)**1.5
v2=np.abs(np.sin((x*.7-y*1.3+t2*3.2)*np.pi*3.1));vein2=np.clip(1-v2*14,0,1)**2
cloud=fbm((N,N),6,6,13)
w=.93-.06*(cloud-.5)
col=np.stack([w,w*.99,w*.97],-1)-vein[...,None]*np.array([.38,.36,.32])-vein2[...,None]*np.array([.22,.2,.14])
save('marble_diff',col)
save('marble_rough',.12+.08*vein+.05*cloud)
save('marble_nor',normal_from(vein*.15+vein2*.1,4))
# ice: pale blue with internal fractures and tiny bubbles
ice=fbm((N,N),6,4,21);fr=np.abs(np.sin((fbm((N,N),5,3,22)*6)*np.pi));frac=np.clip(1-fr*12,0,1)
im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im)
for i in range(220):
    x,y=rng.random(2)*N;r=rng.random()**3*4+.5;d.ellipse([x-r,y-r,x+r,y+r],outline=200)
bub=np.asarray(im).astype(np.float32)/255
c=np.stack([.70+.1*ice,.86+.08*ice,.97+.03*ice],-1)+frac[...,None]*.25+bub[...,None]*.3
save('ice_diff',c)
save('ice_nor',normal_from(frac*.4+ice*.3+bub*.2,3))
print('ok')
