import bpy,sys,bmesh,math
from mathutils import Vector
i=sys.argv[-1];NAME=['relic','polar','sector','jade'][int(i)]
bpy.ops.wm.open_mainfile(filepath=f'/tmp/up/frost/Set{i}.blend')
sc=bpy.context.scene
def is_base(o):
    if o.type not in('MESH','CURVE'): return False
    if o.dimensions.x>10: return False
    mats=[s.name for s in o.material_slots]
    if any(m in('Pulp','Frost / printed stock') for m in mats): return False
    w=[o.matrix_world@Vector(c) for c in o.bound_box];cy=sum(v.y for v in w)/8;cz=max(v.z for v in w)
    if cy<-1.5: return False          # dice in front
    if abs(cy+1.12)<.08 and o.dimensions.x<1.0 and o.dimensions.z<.25: return False  # name plate
    if cz>1.2: return False           # standee
    return True
keep=[o for o in sc.objects if is_base(o)]
for o in list(sc.objects):
    if o not in keep: bpy.data.objects.remove(o,do_unlink=True)
print('kept',len(keep))
bpy.ops.object.select_all(action='DESELECT')
for o in keep:
    o.select_set(True)
bpy.context.view_layer.objects.active=keep[0]
bpy.ops.object.convert(target='MESH')   # applies modifiers
keep=[o for o in sc.objects if o.type=='MESH']
# make every mesh single-user so UVs do not clash
for o in keep:
    if o.data.users>1: o.data=o.data.copy()
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    while len(o.data.uv_layers)>1: o.data.uv_layers.remove(o.data.uv_layers[1])
for o in keep: o.select_set(True)
bpy.context.view_layer.objects.active=keep[0]
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0.004,scale_to_bounds=False)
bpy.ops.uv.pack_islands(margin=0.003)
bpy.ops.object.mode_set(mode='OBJECT')
R=1024
imgs={k:bpy.data.images.new(f'{NAME}_{k}',R,R,alpha=False,float_buffer=False) for k in ['col','rough','met','emit','nor']}
for k in ['rough','met','nor']: imgs[k].colorspace_settings.name='Non-Color'
mats=set()
for o in keep:
    for s in o.material_slots:
        if s.material: mats.add(s.material)
for m in mats:
    nt=m.node_tree;n=nt.nodes.new('ShaderNodeTexImage');n.name='BAKE';nt.nodes.active=n
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=4;sc.render.bake.margin=6
def setimg(k):
    for m in mats: m.node_tree.nodes['BAKE'].image=imgs[k];m.node_tree.nodes.active=m.node_tree.nodes['BAKE']
def bake(k,typ,**kw):
    setimg(k);bpy.ops.object.bake(type=typ,use_clear=True,**kw);print('baked',k,flush=True)
bake('col','DIFFUSE',pass_filter={'COLOR'})
bake('rough','ROUGHNESS')
bake('nor','NORMAL')
bake('emit','EMIT')
# metallic: route Metallic into emission temporarily
saved={}
for m in mats:
    nt=m.node_tree;b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED']
    if not b: continue
    b=b[0];saved[m]=[(l.from_socket,l.to_socket) for l in nt.links if l.to_node==b and l.to_socket.name in('Emission Color','Emission Strength')]
    for l in [l for l in nt.links if l.to_node==b and l.to_socket.name in('Emission Color','Emission Strength')]: nt.links.remove(l)
    v=b.inputs['Metallic'].default_value;b.inputs['Emission Color'].default_value=(v,v,v,1);b.inputs['Emission Strength'].default_value=1.0
bake('met','EMIT')
for k,im in imgs.items():
    im.filepath_raw=f'/tmp/bk/{NAME}_{k}.png';im.file_format='PNG';im.save()
# rebuild clean glTF material and join
bpy.ops.object.select_all(action='DESELECT')
for o in keep: o.select_set(True)
bpy.context.view_layer.objects.active=keep[0];bpy.ops.object.join();o=bpy.context.object
o.data.materials.clear();M=bpy.data.materials.new(NAME);M.use_nodes=True;nt=M.node_tree;b=nt.nodes['Principled BSDF']
def tex(k,col):
    t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'/tmp/bk/{NAME}_{k}.png');
    if not col: t.image.colorspace_settings.name='Non-Color'
    return t
nt.links.new(tex('col',1).outputs[0],b.inputs['Base Color'])
import numpy as np
ra=np.array(imgs['rough'].pixels[:]).reshape(R,R,4);ma=np.array(imgs['met'].pixels[:]).reshape(R,R,4)
mr=bpy.data.images.new(NAME+'_mr',R,R);mr.colorspace_settings.name='Non-Color';px=np.ones((R,R,4));px[...,0]=1;px[...,1]=ra[...,0];px[...,2]=ma[...,0];mr.pixels[:]=px.ravel()
mr.filepath_raw=f'/tmp/bk/{NAME}_mr.png';mr.file_format='PNG';mr.save()
sep=nt.nodes.new('ShaderNodeSeparateColor');t=tex('mr',0);nt.links.new(t.outputs[0],sep.inputs[0])
nt.links.new(sep.outputs['Green'],b.inputs['Roughness']);nt.links.new(sep.outputs['Blue'],b.inputs['Metallic'])
nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tex('nor',0).outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],b.inputs['Normal'])
et=tex('emit',1);nt.links.new(et.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.0
o.data.materials.append(M)
# scale to the game's base size: radius 0.44 and origin at the floor centre
w=[o.matrix_world@Vector(c) for c in o.bound_box];r=max(max(abs(v.x),abs(v.y)) for v in w)
s=.44/r;o.scale=(s,s,s);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
w=[o.matrix_world@Vector(c) for c in o.bound_box];print('dims',o.dimensions[:],'zmax',max(v.z for v in w),'s',s)
bpy.ops.export_scene.gltf(filepath=f'/tmp/bk/b_{NAME}.glb',export_format='GLB',export_yup=True,export_apply=True,export_image_format='JPEG',export_jpeg_quality=85)
print('DONE',NAME)
