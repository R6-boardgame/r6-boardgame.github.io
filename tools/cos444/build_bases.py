import bpy, bmesh, math, random, sys
from mathutils import Vector, noise
TX='/tmp/bl/tex/';OUT='/tmp/bl/out/'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def img(name,color=True):
    im=bpy.data.images.load(TX+name+'.jpg',check_existing=True)
    if not color: im.colorspace_settings.name='Non-Color'
    return im
def mat(name,diff=None,rough=None,nor=None,emit=None,emitS=1.0,base=(0.8,0.8,0.8,1),metal=0.0,r=0.5,trans=0.0,ior=1.45,alpha=1.0,emitCol=None,norS=1.0,coat=0.0):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=base;b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=r
    b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=ior;b.inputs['Alpha'].default_value=alpha
    if coat: b.inputs['Coat Weight'].default_value=coat
    def tex(n,col):
        t=nt.nodes.new('ShaderNodeTexImage');t.image=img(n,col);return t
    if diff: nt.links.new(tex(diff,True).outputs['Color'],b.inputs['Base Color'])
    if rough: nt.links.new(tex(rough,False).outputs['Color'],b.inputs['Roughness'])
    if nor:
        nm=nt.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=norS;nt.links.new(tex(nor,False).outputs['Color'],nm.inputs['Color']);nt.links.new(nm.outputs['Normal'],b.inputs['Normal'])
    if emit:
        nt.links.new(tex(emit,True).outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emitS
    elif emitCol:
        b.inputs['Emission Color'].default_value=emitCol;b.inputs['Emission Strength'].default_value=emitS
    if alpha<1: m.blend_method='BLEND' if hasattr(m,'blend_method') else None
    return m
def uvmap(obj,scale=1.0):
    me=obj.data;bm=bmesh.new();bm.from_mesh(me);uv=bm.loops.layers.uv.verify()
    for f in bm.faces:
        n=f.normal
        for l in f.loops:
            p=l.vert.co
            if abs(n.z)>.6: l[uv].uv=(p.x*scale+.5,p.y*scale+.5)
            else:
                a=math.atan2(p.y,p.x);l[uv].uv=(a/(2*math.pi)*scale*2.6+.5,p.z*scale*2+.5)
    bm.to_mesh(me);bm.free()
def link(o,m):
    o.data.materials.clear();o.data.materials.append(m)
def cyl(r1,r2,h,seg=48,z0=0,name='c',rings=1):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=seg,radius1=r1,radius2=r2,depth=h)
    for v in bm.verts: v.co.z+=h/2+z0
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def smooth(o,ang=35):
    for p in o.data.polygons: p.use_smooth=True
    try:o.data.set_sharp_from_angle(angle=math.radians(ang))
    except Exception: pass
def mod_bevel(o,w=.004,seg=2):
    m=o.modifiers.new('bv','BEVEL');m.width=w;m.segments=seg;m.limit_method='ANGLE'
def apply_all(o):
    bpy.context.view_layer.objects.active=o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def export(name):
    bpy.ops.object.select_all(action='SELECT')
    for o in bpy.context.scene.objects:
        bpy.context.view_layer.objects.active=o
        for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.export_scene.gltf(filepath=OUT+name+'.glb',export_format='GLB',export_yup=True,export_apply=True,export_image_format='JPEG',export_jpeg_quality=82)
def disp_obj(o,texname,strength,mid=.5,sub=3,coords='UV'):
    s=o.modifiers.new('sub','SUBSURF');s.levels=sub;s.render_levels=sub;s.subdivision_type='SIMPLE'
    t=bpy.data.textures.new(texname,'IMAGE');t.image=img(texname,False)
    d=o.modifiers.new('dp','DISPLACE');d.texture=t;d.strength=strength;d.mid_level=mid;d.texture_coords=coords
random.seed(7)
# ---------- steel gear ----------
def gear():
    reset();bm=bmesh.new();N=16;R0=.36;R1=.425;pts=[]
    for i in range(N):
        a=i/N*2*math.pi;s=2*math.pi/N
        for t,rr in [(-.5,R0),(-.32,R1),(-.12,R1),(.06,R0)]:
            aa=a+t*s;pts.append((math.cos(aa)*rr,math.sin(aa)*rr))
    vs=[bm.verts.new((x,y,0)) for x,y in pts];f=bm.faces.new(vs)
    ex=bmesh.ops.extrude_face_region(bm,geom=[f]);
    for v in [e for e in ex['geom'] if isinstance(e,bmesh.types.BMVert)]: v.co.z=.058
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    me=bpy.data.meshes.new('gear');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('gear',me);bpy.context.scene.collection.objects.link(o)
    mod_bevel(o,.006,3);apply_all(o);uvmap(o,1.6)
    steel=mat('steel',diff='steel_diff',rough='brushed_rough',nor='brushed_nor',metal=1.0,norS=.8)
    link(o,steel);smooth(o,30)
    hub=cyl(.30,.30,.012,64,.058,'hub');mod_bevel(hub,.003,2);apply_all(hub);uvmap(hub,1.6);link(hub,steel);smooth(hub)
    dark=mat('bolt',base=(.1,.1,.11,1),metal=1.0,r=.3)
    for i in range(8):
        a=(i+.5)/8*2*math.pi;b=cyl(.02,.02,.014,6,.07,'bolt%d'%i);b.location=(math.cos(a)*.33,math.sin(a)*.33,0);mod_bevel(b,.002,1);link(b,dark);uvmap(b,4)
    export('b_gear')
# ---------- ice crystals ----------
def ice():
    reset()
    slab=cyl(.43,.40,.06,10,0,'slab')
    for v in slab.data.vertices:
        a=math.atan2(v.co.y,v.co.x);k=1+.06*math.sin(a*3+1)+.04*math.sin(a*7)
        v.co.x*=k;v.co.y*=k
    mod_bevel(slab,.008,3);apply_all(slab);uvmap(slab,1.4)
    icem=mat('ice',diff='ice_diff',r=.05,trans=.85,ior=1.31,nor='ice_nor',norS=.6,coat=1.0,emitCol=(.1,.35,.55,1),emitS=.3)
    frost=mat('frost',diff='snow_02_diff',rough='snow_02_rough',nor='snow_02_nor',base=(.9,.95,1,1),norS=.8)
    link(slab,icem);smooth(slab,25)
    crys=mat('crystal',base=(.5,.8,1,1),r=.02,trans=.9,ior=1.31,coat=1.0,nor='ice_nor',norS=.4,emitCol=(.15,.5,.85,1),emitS=.6)
    k=0
    for spot in range(10):
        a=spot/7*2*math.pi+random.uniform(-.2,.2)
        for j in range(random.randint(2,4)):
            h=random.uniform(.10,.28)*(1 if j==0 else .6);r=random.uniform(.02,.036)
            bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=6,radius1=r,radius2=r,depth=h)
            for v in bm.verts: v.co.z+=h/2
            tip=[v for v in bm.verts if v.co.z>h-1e-6]
            c=bmesh.ops.create_cone(bm,cap_ends=True,segments=6,radius1=r,radius2=0.0,depth=r*2.4)
            for v in c['verts']: v.co.z+=h+r*1.2
            me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('cr%d'%k,me);bpy.context.scene.collection.objects.link(o);k+=1
            rr=.40+random.uniform(-.03,.02);aa=a+random.uniform(-.12,.12)
            o.location=(math.cos(aa)*rr,math.sin(aa)*rr,.03)
            tilt=random.uniform(.12,.42);o.rotation_mode='XYZ';o.rotation_euler=(0,tilt,aa)
            link(o,crys);uvmap(o,3)
    export('b_ice')
# ---------- lava rock ----------
def lava():
    reset()
    o=cyl(.42,.47,.075,64,0,'rock')
    disp_obj(o,'rock_boulder_cracked_diff',0,sub=0)  # placeholder removed below
    o.modifiers.clear()
    # noise-displace the rim only, keep the standing area flat
    bm=bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=6,use_grid_fill=True)
    for v in bm.verts:
        p=v.co;rr=math.hypot(p.x,p.y);n=noise.noise(Vector((p.x*9,p.y*9,p.z*9)));n2=noise.noise(Vector((p.x*25+3,p.y*25,p.z*25)))
        if rr>.36:
            k=1+.05*n+.02*n2;p.x*=k;p.y*=k
            if p.z>.04: p.z+= .025*(n*.5+.5)+.01*n2
        elif p.z>.04: p.z=.06
    bm.to_mesh(o.data);bm.free();uvmap(o,1.5)
    lm=mat('lava',diff='lava_diff',rough='rock_boulder_cracked_rough',nor='rock_boulder_cracked_nor',emit='lava_emit',emitS=3.0,norS=1.2)
    link(o,lm);smooth(o,50)
    for i in range(7):
        a=i/7*2*math.pi+random.uniform(0,.5);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=random.uniform(.035,.06),location=(math.cos(a)*.45,math.sin(a)*.45,.03))
        s=bpy.context.object;s.scale=(1,random.uniform(.7,1.2),random.uniform(.6,.9))
        for v in s.data.vertices: v.co*=1+.25*noise.noise(v.co*30+Vector((i,0,0)))
        uvmap(s,3);link(s,lm);smooth(s,60)
    export('b_lava')
# ---------- charred fire base (flames are a shader in the game) ----------
def fire():
    reset()
    o=cyl(.40,.44,.06,64,0,'char')
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=5,use_grid_fill=True)
    for v in bm.verts:
        p=v.co;rr=math.hypot(p.x,p.y)
        if rr>.37:
            n=noise.noise(Vector((p.x*14,p.y*14,p.z*14)));k=1+.03*n;p.x*=k;p.y*=k
            if p.z>.04:p.z+=.008*n
    bm.to_mesh(o.data);bm.free();uvmap(o,1.6)
    m=mat('char',diff='burned_ground_01_diff',rough='burned_ground_01_rough',nor='burned_ground_01_nor',emit='ember_emit',emitS=4.0,norS=1.3)
    link(o,m);smooth(o,45)
    export('b_fire')
# ---------- marble pedestal with gold trim ----------
def marble():
    reset()
    prof=[(.0,0),(.455,0),(.455,.012),(.44,.02),(.43,.045),(.415,.05),(.415,.06),(0,.06)]
    bm=bmesh.new();S=64;rows=[]
    for i in range(S):
        a=i/S*2*math.pi;rows.append([bm.verts.new((math.cos(a)*r,math.sin(a)*r,z)) for r,z in prof])
    for i in range(S):
        A=rows[i];B=rows[(i+1)%S]
        for j in range(len(prof)-1):
            try:bm.faces.new([A[j],B[j],B[j+1],A[j+1]])
            except ValueError:pass
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('marble',me);bpy.context.scene.collection.objects.link(o)
    uvmap(o,1.2);m=mat('marble',diff='marble_diff',rough='marble_rough',nor='marble_nor',coat=1.0,norS=.5);link(o,m);smooth(o,30)
    bpy.ops.mesh.primitive_torus_add(major_radius=.437,minor_radius=.007,major_segments=96,minor_segments=12,location=(0,0,.032))
    g=bpy.context.object;uvmap(g,4);gm=mat('gold',diff='gold_diff',rough='brushed_rough',metal=1.0,nor='brushed_nor',norS=.5);link(g,gm);smooth(g,80)
    bpy.ops.mesh.primitive_torus_add(major_radius=.414,minor_radius=.004,major_segments=96,minor_segments=8,location=(0,0,.06))
    g2=bpy.context.object;uvmap(g2,4);link(g2,gm);smooth(g2,80)
    export('b_marb2')
# ---------- hologram emitter base (rings are a shader in the game) ----------
def holo():
    reset()
    o=cyl(.40,.43,.045,96,0,'holo');mod_bevel(o,.005,3);apply_all(o);uvmap(o,1.2)
    gm=mat('gun',diff='steel_diff',base=(.2,.22,.25,1),rough='metal_plate_02_rough',nor='metal_plate_02_nor',metal=1.0,norS=.5)
    # darker gunmetal: multiply via base colour mix is complex; use separate plain material
    gm=mat('gun',base=(.1,.11,.13,1),metal=1.0,rough='brushed_rough',nor='brushed_nor',norS=.7)
    link(o,gm);smooth(o,30)
    t=cyl(.43,.43,.003,96,.045,'em');uvmap(t,1/.86)
    em=mat('emit',base=(.02,.04,.05,1),emit='holo_emit',emitS=3.0,r=.3,metal=.5);link(t,em)
    ring=cyl(.405,.405,.016,96,.045,'lip');uvmap(ring,1.2);link(ring,gm)
    export('b_holo')
which=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['gear','ice','lava','fire','marble','holo']
for w in which: globals()[w]()
print('DONE')
