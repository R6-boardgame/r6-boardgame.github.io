# v460: collector bases whose shape lives only on the outer rim and grows upwards; the middle stays flat and free for the big operator icon.
# python (with bpy) build_rims.py <folder with the player's Set0-3.blend> <out folder> <0-3>
# The player's stacked bands and materials are kept, everything inside the icon circle goes, then the rim is modelled and baked by ../cos445/bake_bases.py's steps.
import bpy,sys,math,random,os
from mathutils import Vector,Matrix
src,out,i=sys.argv[-3].rstrip('/'),sys.argv[-2].rstrip('/'),int(sys.argv[-1]);NAME=['relic','polar','sector','jade'][i]
bpy.ops.wm.open_mainfile(filepath=f'{src}/Set{i}.blend');sc=bpy.context.scene;random.seed(460+i);U=random.uniform
S=.44/1.17;ICON=.355/S;TOP=.33   # model units: the game's icon radius and the top of the bands
def keep(o):
    if o.type!='MESH' or not 2<o.dimensions.x<3:
        # small ornaments on the outside of the band stay, the rest goes
        if o.type!='MESH' or o.dimensions.x>1:return False
        w=[o.matrix_world@Vector(c) for c in o.bound_box];c=sum(w,Vector())/8
        return 1.0<c.xy.length<1.16 and .1<min(v.z for v in w) and max(v.z for v in w)<.31 and len(o.data.polygons)<30 and o.dimensions.x<.3
    w=[o.matrix_world@Vector(c) for c in o.bound_box];return abs(sum(v.x for v in w)/8)<.05 and max(v.z for v in w)<.34
for o in list(sc.objects):
    if not keep(o):bpy.data.objects.remove(o,do_unlink=True)
def mat(n):return next(m for m in bpy.data.materials if m.name==n or m.name.startswith(n+'.'))
def mesh(v,f,m,bevel=0,smooth=False):
    d=bpy.data.meshes.new('rim');d.from_pydata([tuple(p) for p in v],[],f);d.update();o=bpy.data.objects.new('rim',d);sc.collection.objects.link(o);d.materials.append(mat(m))
    if bevel:b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=1;b.limit_method='ANGLE'
    if smooth:
        for p in d.polygons:p.use_smooth=True
    return o
def P(a,r,z):return Vector((r*math.cos(a),r*math.sin(a),z))
def arc(a0,a1,r0,r1,z0,z1,m,bevel=.008,n=None):   # curved block following the rim
    n=n or max(1,round((a1-a0)/.09));v=[];f=[];full=a1-a0>6.28
    for k in range(n+1-full):
        a=a0+(a1-a0)*k/n;v+=[P(a,r0,z0),P(a,r1,z0),P(a,r1,z1),P(a,r0,z1)]
    c=len(v)
    for k in range(n):
        for j in range(4):p,q=k*4+j,k*4+(j+1)%4;f.append((p%c,q%c,(q+4)%c,(p+4)%c))
    if not full:f+=[(3,2,1,0),(c-4,c-3,c-2,c-1)]
    return mesh(v,f,m,bevel)
def lathe(a,r,prof,m,n=10,smooth=False,tilt=0,twist=0):   # turned piece standing on the rim: prof = [(radius, height)]
    M=Matrix.Translation(P(a,r,0))@Matrix.Rotation(a,4,'Z');b=prof[0][1];M=M@Matrix.Translation((0,0,b))@Matrix.Rotation(twist,4,'X')@Matrix.Rotation(tilt,4,'Y')@Matrix.Translation((0,0,-b));v=[];f=[]
    for rr,z in prof:v+=[M@Vector((rr*math.cos(t),rr*math.sin(t),z)) for t in [2*math.pi*k/n+math.pi/n for k in range(n)]]
    for s in range(len(prof)-1):f+=[(s*n+k,s*n+(k+1)%n,(s+1)*n+(k+1)%n,(s+1)*n+k) for k in range(n)]
    f+=[tuple(range(n))[::-1],tuple(range(len(v)-n,len(v)))];return mesh(v,f,m,0,smooth)
def box(a,r,z,dr,dt,dz,m,bevel=.012,rot=(0,0,0)):   # block at angle a: size along radius, along the rim, up
    M=Matrix.Translation(P(a,r,z))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0],4,'X')
    v=[M@Vector((x*dr/2,y*dt/2,w*dz/2)) for x in(-1,1) for y in(-1,1) for w in(-1,1)];return mesh(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,bevel)
def rock(a,r,z,s,m):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=s,location=P(a,r,z),rotation=(U(0,3),U(0,3),U(0,3)));o=bpy.context.object;o.scale=(U(.8,1.2),U(.8,1.2),U(.6,1));o.data.materials.append(mat(m))
    for v in o.data.vertices:v.co*=U(.82,1.12)
def disc(a,r,z,rad,th,m,n=20,bevel=.006):   # coin standing on edge, facing outwards
    M=Matrix.Translation(P(a,r,z))@Matrix.Rotation(a,4,'Z');v=[M@Vector((x*th/2,rad*math.cos(2*math.pi*k/n),rad*math.sin(2*math.pi*k/n))) for x in(-1,1) for k in range(n)]
    mesh(v,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)],m,bevel)
T=2*math.pi
def clean(n,c,metal,rough,var):   # small rim parts need a clear colour: the big-surface grime of the original materials turns them brown in the game
    m=mat(n);nt=m.node_tree;nt.nodes.clear();b=nt.nodes.new('ShaderNodeBsdfPrincipled');o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(b.outputs[0],o.inputs[0]);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=9;t.inputs['Detail'].default_value=4;g=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(g.outputs['Object'],t.inputs['Vector']);r=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(t.outputs['Fac'],r.inputs['Fac']);nt.links.new(r.outputs[0],b.inputs['Base Color'])
    r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.62;r.color_ramp.elements[0].color=[x*var for x in c]+[1];r.color_ramp.elements[1].color=list(c)+[1]
if NAME in('relic','sector'):clean('Antique brass',(.86,.50,.16) if NAME=='relic' else (.80,.30,.12),.55,.34,.62)
if NAME in('relic','jade'):clean('Champagne',(.98,.66,.22),.55,.30,.72)
if NAME=='sector':clean('Safety',(.95,.46,.02),0,.5,.62)
arc(0,T,ICON+.006,ICON+.036,TOP-.02,TOP+.035,dict(relic='Antique brass',polar='Silver',sector='Gunmetal',jade='Champagne')[NAME],.006,96)   # frame round the icon
if NAME=='relic':   # broken wall with rifle rounds standing in the gaps
    a=0;n=0
    while a<T-.05:
        w=U(.17,.29);w=min(w,T-a);gap=n%5==4
        if gap:
            c=a+w/2;lathe(c,1.075,[(.052,TOP),(.052,TOP+.015),(.044,TOP+.02),(.046,TOP+.24),(.032,TOP+.28),(.031,TOP+.32)],'Antique brass',14);lathe(c,1.075,[(.029,TOP+.32),(.026,TOP+.38),(.014,TOP+.44),(.003,TOP+.47)],'Champagne',14)
        else:
            h=0
            for row in range(random.choice([1,2,2,3,3])):
                hh=U(.10,.14);k=1-row*.16;box(a+w/2+U(-.01,.01),1.07,TOP+h+hh/2,.17*U(.85,1.05),w*1.07*k*.96,hh,random.choice(['Ash','Ash','Gunmetal']),.016,(U(-.06,.06),U(-.05,.05),U(-.08,.08)));h+=hh*.96
        a+=w;n+=1
    for k in range(60):rock(U(0,T),U(1.0,1.15),TOP+U(-.01,.03),U(.018,.05),random.choice(['Ash','Gunmetal']))
if NAME=='polar':   # crown of ice growing outwards, five high peaks
    for ring,(r,cnt,k) in enumerate([(1.10,44,1.),(1.03,40,.55)]):
        for j in range(cnt):
            a=T*(j+U(-.3,.3))/cnt;peak=(.5+.5*math.cos(5*a+.6))**2.2;h=k*(.12+.50*peak)*U(.75,1.15);b=U(.045,.07)+.045*peak*k
            lathe(a,r,[(b,TOP-.04),(b*.86,TOP+h*.55),(b*.12,TOP+h)],'Glacier' if random.random()<.68 else 'Snow',random.choice([5,6]),False,U(.10,.30)*(1 if ring==0 else .8),U(-.16,.16))
    for k in range(46):rock(U(0,T),U(1.0,1.14),TOP+.005,U(.03,.06),'Snow')
if NAME=='sector':   # barricade: hazard blocks at six posts, striped plates and a square guard rail between them
    for k in range(6):
        a=T*k/6;box(a,1.07,TOP+.17,.18,.24,.36,'Safety',.022);box(a,1.07,TOP+.365,.20,.26,.045,'Gunmetal',.012);lathe(a,1.07,[(.052,TOP+.385),(.052,TOP+.425),(.040,TOP+.432)],'Silver',6)
        for z in(.09,.24):box(a,1.165,TOP+z,.02,.17,.045,'Onyx',.005,(.6,0,0))
        b0,b1=a+.13,a+T/6-.13;arc(b0,b1,1.045,1.095,TOP,TOP+.15,'Onyx',.01,8);arc(b0,b1,1.03,1.11,TOP+.235,TOP+.285,'Gunmetal',.01,8);arc(b0,b1,1.052,1.088,TOP+.175,TOP+.205,'Antique brass',.006,8)
        for j in range(5):
            c=b0+(b1-b0)*(j+.5)/5
            for r in(1.10,1.04):box(c,r,TOP+.075,.012,.055,.15,'Safety',.003,(.55,0,0))
        for j in(1,2):box(b0+(b1-b0)*j/3,1.07,TOP+.13,.05,.05,.27,'Gunmetal',.008)
if NAME=='jade':   # palace balustrade: lantern posts, marble panels with jade tiles, carved cloud heads on the rail
    for k in range(8):
        a=T*(k+.5)/8
        lathe(a,1.07,[(.105,TOP),(.105,TOP+.03),(.085,TOP+.05)],'Champagne',8);lathe(a,1.07,[(.078,TOP+.05),(.070,TOP+.12),(.078,TOP+.25)],'Carrara',8);lathe(a,1.07,[(.088,TOP+.25),(.115,TOP+.275),(.115,TOP+.295),(.07,TOP+.32)],'Champagne',8)
        lathe(a,1.07,[(.05,TOP+.31),(.072,TOP+.35),(.066,TOP+.40),(.035,TOP+.44),(.006,TOP+.47)],'Malachite',12,True)
        b0,b1=a+.095,a+T/8-.095;m=(b0+b1)/2;arc(b0,b1,1.035,1.105,TOP,TOP+.03,'Champagne',.006,8);arc(b0,b1,1.05,1.09,TOP+.03,TOP+.125,'Carrara',.004,8);arc(b0,b1,1.03,1.11,TOP+.125,TOP+.155,'Champagne',.008,8)
        for j in range(3):c=b0+(b1-b0)*(j+.5)/3;box(c,1.07,TOP+.078,.058,.13,.062,'Malachite',.008)
        for d,z,r in((-.085,.185,.045),(.085,.185,.045),(0,.215,.066)):   # cloud head: jade coins in gold rims
            disc(m+d,1.07,TOP+z,r,.050,'Champagne');disc(m+d,1.07,TOP+z,r*.72,.072,'Malachite')
# ---- bake: same steps as tools/cos445/bake_bases.py, fixed scale so every base has the icon at the same place
code=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../cos445/bake_bases.py')).read()
code=code[code.index("bpy.ops.object.select_all(action='DESELECT')"):].replace('/tmp/bk/',out+'/').replace('s=.44/r;','s=.44/1.17;').replace('R=1024','R='+os.environ.get('BAKE_R','1024'))
keep=[o for o in sc.objects if o.type=='MESH']
for o in keep:o.select_set(True)
bpy.context.view_layer.objects.active=keep[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for o in keep:
    if not o.data.uv_layers:o.data.uv_layers.new(name='UVMap')
bpy.ops.object.join();keep=[bpy.context.object];print('objects',len(keep),'faces',len(keep[0].data.polygons));exec(code)
