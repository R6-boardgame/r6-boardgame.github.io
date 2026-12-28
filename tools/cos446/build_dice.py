# Blender: four collector dice after the concept sheet. Units = game units (die edge .9).
# Each GLB holds 'core' (six face panels, material slots F0..F5 = +x,-x,+y,-y,+z,-z in three.js axes)
# plus the solid parts (frames, caps, bolts, pipes, skeleton...).
import bpy,bmesh,math,sys
from mathutils import Vector,noise
TX='/tmp/d446/tex/';OUT='/tmp/d446/out/'
H=.45
FACES=[((1,0,0),(0,0,-1),(0,1,0)),((-1,0,0),(0,0,1),(0,1,0)),((0,1,0),(1,0,0),(0,0,-1)),((0,-1,0),(1,0,0),(0,0,1)),((0,0,1),(1,0,0),(0,1,0)),((0,0,-1),(-1,0,0),(0,1,0))]
V=lambda a:Vector(a)
def B(p): return Vector((p[0],-p[2],p[1]))          # three.js -> Blender
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def img(n,col=True):
    i=bpy.data.images.load(TX+n+'.jpg',check_existing=True)
    if not col: i.colorspace_settings.name='Non-Color'
    return i
def mat(name,base=(.8,.8,.8,1),metal=0.,r=.5,tex=None,rtex=None,coat=0.):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=base;b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=r
    if coat: b.inputs['Coat Weight'].default_value=coat
    if tex:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=img(tex);nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    if rtex:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=img(rtex,False);nt.links.new(t.outputs['Color'],b.inputs['Roughness'])
    return m
def obj_from_bm(bm,name,m,smooth=False,ang=40):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(m)
    if smooth:
        for p in me.polygons:p.use_smooth=True
        try: me.set_sharp_from_angle(angle=math.radians(ang))
        except Exception: pass
    return o
def bevel(o,w,seg=2,ang=40):
    m=o.modifiers.new('bv','BEVEL');m.width=w;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(ang);m.harden_normals=False
    for p in o.data.polygons:p.use_smooth=True
    try:o.data.set_sharp_from_angle(angle=math.radians(ang))
    except Exception:pass
    return o
def tri_uv(o,s=2.0):
    # planar UVs from the dominant normal axis (after modifiers are applied at export the UVs are interpolated)
    me=o.data;bm=bmesh.new();bm.from_mesh(me);uv=bm.loops.layers.uv.verify()
    for f in bm.faces:
        n=f.normal;ax=max(range(3),key=lambda i:abs(n[i]))
        for l in f.loops:
            p=l.vert.co;a,b=[(1,2),(0,2),(0,1)][ax];l[uv].uv=(p[a]*s+.5,p[b]*s+.5)
    bm.to_mesh(me);bm.free()
def box(lo,hi,name,m,bw=0,seg=2,uvs=2.0):
    # axis-aligned box given in three.js coords
    lo,hi=V(lo),V(hi);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        p=V([lo[i]+(v.co[i]+.5)*(hi[i]-lo[i]) for i in range(3)]);v.co=B(p)
    o=obj_from_bm(bm,name,m);tri_uv(o,uvs)
    if bw:bevel(o,bw,seg)
    return o
def hull(pts,name,m,bw=0,seg=2):
    bm=bmesh.new();vs=[bm.verts.new(B(p)) for p in pts];bmesh.ops.convex_hull(bm,input=vs)
    o=obj_from_bm(bm,name,m);tri_uv(o)
    if bw:bevel(o,bw,seg)
    return o
def cyl(center,normal,r,h,name,m,seg=16,bw=0,bseg=2,r2=None):
    # cylinder standing on 'center' along 'normal' (three coords)
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    n=B(normal).normalized();q=Vector((0,0,1)).rotation_difference(n);c=B(center)
    for v in bm.verts: v.co=q@(v.co+Vector((0,0,h/2)))+c
    o=obj_from_bm(bm,name,m);tri_uv(o,6)
    if bw:bevel(o,bw,bseg,30)
    return o
def frame_of(fi):
    n,u,v=FACES[fi];return V(n),V(u),V(v)
def core(surf,a,b,nu=10,nv=10,fmats=None):
    # six panels; surf(fi,u,v) -> three.js point; UV 0..1 over [-a,a]x[-b,b]
    bm=bmesh.new();uv=bm.loops.layers.uv.verify()
    for fi in range(6):
        grid=[[bm.verts.new(B(surf(fi,-a+2*a*i/nu,-b+2*b*j/nv))) for j in range(nv+1)] for i in range(nu+1)]
        for i in range(nu):
            for j in range(nv):
                f=bm.faces.new([grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]]);f.material_index=fi
                for l,(ii,jj) in zip(f.loops,[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]): l[uv].uv=(ii/nu,jj/nv)
    me=bpy.data.meshes.new('core');bm.normal_update();bm.to_mesh(me);bm.free();o=bpy.data.objects.new('core',me);bpy.context.scene.collection.objects.link(o)
    for i in range(6): me.materials.append(mat('F%d'%i,(.5,.5,.5,1)))
    for p in me.polygons:p.use_smooth=True
    return o
def flat(d):
    return lambda fi,u,v:(lambda n,U,Vv:n*d+U*u+Vv*v)(*frame_of(fi))
def edges():
    # 12 cube edges as (axis, sign b, sign c)
    out=[]
    for a in range(3):
        b,c=[i for i in range(3) if i!=a]
        for sb in (-1,1):
            for sc in (-1,1): out.append((a,b,c,sb,sc))
    return out
def corners():
    return [(sx,sy,sz) for sx in (-1,1) for sy in (-1,1) for sz in (-1,1)]
def edge_bar(e,L,w,top,name,m,bw,seg=2,inner=None):
    a,b,c,sb,sc=e;lo=[0,0,0];hi=[0,0,0];lo[a],hi[a]=-L,L
    i0=top-w if inner is None else inner
    for ax,s in ((b,sb),(c,sc)):
        lo[ax],hi[ax]=(i0,top) if s>0 else (-top,-i0)
    return box(lo,hi,name,m,bw,seg)
def star(center,n,up,r,h,name,m):
    n=V(n).normalized();up=V(up).normalized();rt=up.cross(n)
    bm=bmesh.new();top=[];bot=[]
    for k in range(10):
        ang=math.pi/2+k*math.pi/5;rr=r if k%2==0 else r*.42
        p=V(center)+rt*math.cos(ang)*rr+up*math.sin(ang)*rr
        bot.append(bm.verts.new(B(p-n*.004)));top.append(bm.verts.new(B(p+n*h)))
    bm.faces.new(top);bm.faces.new(bot[::-1])
    for k in range(10):bm.faces.new([bot[k],bot[(k+1)%10],top[(k+1)%10],top[k]])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);return obj_from_bm(bm,name,m)
def export(name):
    for o in list(bpy.context.scene.objects):
        bpy.context.view_layer.objects.active=o;o.select_set(True)
        for md in list(o.modifiers):
            try: bpy.ops.object.modifier_apply(modifier=md.name)
            except Exception as ex: print('mod',o.name,ex)
    # join everything that shares a material so the game gets few draw calls
    groups={}
    for o in list(bpy.context.scene.objects):
        if o.name=='core' or o.type!='MESH':continue
        groups.setdefault(o.data.materials[0].name,[]).append(o)
    for mn,objs in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0];
        if len(objs)>1:bpy.ops.object.join()
        objs[0].name='deco_'+mn
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=OUT+name+'.glb',export_format='GLB',export_yup=True,export_apply=True,export_image_format='JPEG',export_jpeg_quality=85,export_normals=True,export_tangents=False)
    bpy.ops.wm.save_as_mainfile(filepath=OUT+name+'.blend')
# ---------------- 戰場遺物: brass frame, star caps, rivets, red panels ----------------
def relic():
    reset();brass=mat('brass',metal=1,r=.58,tex='brass',rtex='brass_r');dark=mat('brassdark',(.06,.04,.02,1),metal=.7,r=.7)
    core(flat(.41),.4,.4)
    w=.088;C=.25
    for k,e in enumerate(edges()): edge_bar(e,H-C+.01,w,H,'bar%d'%k,brass,.022,1)
    for k,(sx,sy,sz) in enumerate(corners()):
        b=H+.004;a=H-C-.02;s=V((sx,sy,sz))
        pts=[V((sx*b,sy*b,sz*b)),V((sx*a,sy*b,sz*b)),V((sx*b,sy*a,sz*b)),V((sx*b,sy*b,sz*a)),V((sx*(H-.1),sy*(H-.1),sz*(H-.1)))]
        hull(pts,'cap%d'%k,brass,.012,2)
        for ax in range(3):
            o=[i for i in range(3) if i!=ax];c=[0,0,0];c[ax]=s[ax]*b;cc=b-(b-a)*.36
            c[o[0]]=s[o[0]]*cc;c[o[1]]=s[o[1]]*cc;n=[0,0,0];n[ax]=s[ax];up=[0,0,0];up[o[0]]=s[o[0]];up[o[1]]=s[o[1]]
            star(c,n,up,.05,.005,'st%d_%d'%(k,ax),dark)
    k=0
    for e in edges():
        a,b,c,sb,sc=e
        for t in (-1,1):
            for ax,s,other,so in ((b,sb,c,sc),(c,sc,b,sb)):
                p=[0,0,0];p[a]=t*(H-C-.035);p[ax]=s*H;p[other]=so*(H-w*.5);n=[0,0,0];n[ax]=s
                cyl(p,n,.017,.012,'rv%d'%k,brass,16,.007,3);k+=1
    export('dd_relic')
# ---------------- 冰封前線: rounded irregular ice block with a silver organic skeleton ----------------
EP=6.0
def ice_surf(fi,u,v,lift=0.):
    n,U,Vv=frame_of(fi);d=(n+U*u+Vv*v).normalized()
    r=.418/(sum(abs(x)**EP for x in d))**(1/EP)
    r*=1+.075*noise.noise(d*1.4+V((3.1,1.7,.4)))+.02*noise.noise(d*3.7)
    r+=.022*max(0,1-u*u)*max(0,1-v*v)
    return d*(r+lift)
def polar():
    reset();sil=mat('silver',metal=1,r=.3,tex='silver')
    core(lambda fi,u,v:ice_surf(fi,u,v),1,1,24,24)
    P=2.7;RHO=.97
    sv=lambda u,v:(abs(u)**P+abs(v)**P)**(1/P)
    # web: the silver skin between the windows (edges and corners), a little proud of the ice
    bm=bmesh.new();N=56;idx={}
    for fi in range(6):
        g={}
        for i in range(N+1):
            for j in range(N+1):
                u=-1+2*i/N;v=-1+2*j/N;g[i,j]=(u,v)
        vm={}
        for i in range(N):
            for j in range(N):
                cs=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]
                if all(sv(*g[c])>RHO-.05 for c in cs):
                    vs=[]
                    for c in cs:
                        if c not in vm: vm[c]=bm.verts.new(B(ice_surf(fi,*g[c],lift=.009)))
                        vs.append(vm[c])
                    bm.faces.new(vs)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    # give the web some thickness at its open border so it reads as metal, not paint
    o=obj_from_bm(bm,'web',sil,True,60);sm=o.modifiers.new('so','SOLIDIFY');sm.thickness=.01;sm.offset=-1;tri_uv(o,3)
    # tubes along each window rim
    for fi in range(6):
        cu=bpy.data.curves.new('rim%d'%fi,'CURVE');cu.dimensions='3D';cu.bevel_depth=.017;cu.bevel_resolution=3;cu.use_fill_caps=True
        sp=cu.splines.new('POLY');M=160;sp.points.add(M-1)
        for k in range(M):
            t=k/M*2*math.pi;c,s=math.cos(t),math.sin(t)
            u=RHO*math.copysign(abs(c)**(2/P),c);v=RHO*math.copysign(abs(s)**(2/P),s)
            p=B(ice_surf(fi,u,v,lift=.006));sp.points[k].co=(p.x,p.y,p.z,1);sp.points[k].radius=1+.35*noise.noise(V((u*3+fi,v*3,fi*.7)))
        sp.use_cyclic_u=True
        co=bpy.data.objects.new('rim%d'%fi,cu);bpy.context.scene.collection.objects.link(co)
        dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(co.evaluated_get(dg));bpy.data.objects.remove(co)
        o=bpy.data.objects.new('rimm%d'%fi,me);bpy.context.scene.collection.objects.link(o);me.materials.clear();me.materials.append(sil)
        for p in me.polygons:p.use_smooth=True
        tri_uv(o,3)
    export('dd_polar')
# ---------------- 封鎖工區: gunmetal cage, recessed plates, copper pipes, grilles, hex bolts, hazard corners ----------------
def sector():
    reset();gun=mat('gun',metal=.85,r=.5,tex='gun',rtex='gun_r');dark=mat('dark',(.025,.025,.03,1),metal=.6,r=.7)
    cop=mat('copper',metal=1,r=.35,tex='copper');haz=mat('hazard',metal=.25,r=.55,tex='hazard');bolt=mat('bolt',(.55,.55,.56,1),metal=1,r=.32)
    PA,PB=.26,.228
    core(flat(.418),PA,PB,4,4)
    box((-.375,)*3,(.375,)*3,'inner',dark)
    w=.09;C=.13
    for k,e in enumerate(edges()): edge_bar(e,H-C+.01,w,H-.004,'bar%d'%k,gun,.016,2)
    for k,(sx,sy,sz) in enumerate(corners()):
        lo=[min(s*(H-C),s*(H+.006)) for s in (sx,sy,sz)];hi=[max(s*(H-C),s*(H+.006)) for s in (sx,sy,sz)]
        box(lo,hi,'cn%d'%k,haz,.024,3,uvs=3.2)
    for fi in range(6):
        n,U,Vv=frame_of(fi)
        # plate backing (shows as a thick rim around the printed plate)
        q=[n*.37+U*su*(PA+.014)+Vv*sv*(PB+.014) for su in (-1,1) for sv in (-1,1)]+[n*.414+U*su*(PA+.008)+Vv*sv*(PB+.008) for su in (-1,1) for sv in (-1,1)]
        hull(q,'pl%d'%fi,gun,.006,2)
        # side strips: two copper pipes with clamp rings
        for su in (-1,1):
            for du in (.303,.338):
                p0=n*.392+U*su*du-Vv*.37;cu=cyl(p0,tuple(Vv),.0145,.74,'pp',cop,12)
                for dv in (-.24,-.08,.08,.24): cyl(n*.392+U*su*du+Vv*(dv-.012),tuple(Vv),.019,.024,'cl',cop,12,.003,1)
        # top/bottom strips: grille bars
        for sv in (-1,1):
            for k in range(13):
                uu=-.24+k*.04;c=n*.395+U*uu+Vv*sv*.3
                lo=[0,0,0];hi=[0,0,0]
                for ax in range(3):
                    ext=abs(n[ax])*.025+abs(U[ax])*.009+abs(Vv[ax])*.065
                    lo[ax]=c[ax]-ext;hi[ax]=c[ax]+ext
                box(lo,hi,'gr',gun,0)
        # hex bolts on the plate corners
        for su in (-1,1):
            for sv in (-1,1):
                c=n*.418+U*su*(PA-.032)+Vv*sv*(PB-.032)
                cyl(c,tuple(n),.026,.006,'ws',bolt,20,.002,1);cyl(c+n*.006,tuple(n),.019,.012,'hx',bolt,6,.003,1)
    export('dd_sector')
# ---------------- 翡翠王庭: jade panels, gold trim, gold key-fret corners, marble corner blocks ----------------
KEY=["111111111111111111111111",
     "100000000000000000000001",
     "101111111101111111111101",
     "101000000101000000000101",
     "101011110101011111110101",
     "101010010101010000010101",
     "101010110101010111010101",
     "101010000101010100010101",
     "101011111101011101110101"]
def jade():
    reset();gold=mat('gold',metal=1,r=.28,tex='gold');marb=mat('marble',metal=0,r=.25,tex='marble')
    core(flat(.43),.43,.43)
    w=.056;C=.078
    for k,e in enumerate(edges()): edge_bar(e,H-C+.005,w,H,'bar%d'%k,gold,.014,3)
    for k,(sx,sy,sz) in enumerate(corners()):
        lo=[min(s*(H-C),s*(H+.004)) for s in (sx,sy,sz)];hi=[max(s*(H-C),s*(H+.004)) for s in (sx,sy,sz)]
        box(lo,hi,'mb%d'%k,marb,.008,2,uvs=1.5)
    # key fret: an L along the two edges of each face corner, next to the marble block, raised from the panel
    cell=.0064;rows=len(KEY);cols=len(KEY[0])
    for fi in range(6):
        n,U,Vv=frame_of(fi)
        bm=bmesh.new()
        for su in (-1,1):
            for sv in (-1,1):
                for arm in (0,1):
                    for r_ in range(rows):
                        row=KEY[r_];c_=0
                        while c_<cols:
                            if row[c_]!='1':c_+=1;continue
                            e_=c_
                            while e_<cols and row[e_]=='1':e_+=1
                            # run of cells c_..e_-1 -> one bar (top + 4 walls)
                            a1=H-C-.012-c_*cell;a0=H-C-.012-e_*cell;b0=H-w-(r_+1)*cell+.004;b1=b0+cell
                            if arm==0: uu=(su*a0,su*a1);vv=(sv*b0,sv*b1)
                            else: uu=(su*b0,su*b1);vv=(sv*a0,sv*a1)
                            q=[[bm.verts.new(B(n*d+U*x+Vv*y)) for (x,y) in ((uu[0],vv[0]),(uu[1],vv[0]),(uu[1],vv[1]),(uu[0],vv[1]))] for d in (.426,.438)]
                            bm.faces.new(q[1])
                            for k in range(4): bm.faces.new([q[0][k],q[0][(k+1)%4],q[1][(k+1)%4],q[1][k]])
                            c_=e_
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        o=obj_from_bm(bm,'key%d'%fi,gold);tri_uv(o,4)
    export('dd_jade')
which=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['relic','polar','sector','jade']
for w_ in which: globals()[w_]()
print('done',which)
