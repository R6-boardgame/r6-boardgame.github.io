import bpy,bmesh,math,sys
from mathutils import Vector
flip='--flip' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
SETS=['Relic','Polar','Sector','Jade'];DIE={'Y':[0,0,1,1,2,2],'O':[0,1,1,2,2,3],'R':[1,1,2,2,3,3]}
AX=[(0,1),(0,-1),(1,1),(1,-1),(2,1),(2,-1)]  # +x -x +y -y +z -z  (face index i uses DIE[L][i])
def facemat(k,L,i):
    m=bpy.data.materials.new(f'{k}-{L}{i}');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'/tmp/df/face_{k}_{L}{i}.png');nt.links.new(t.outputs[0],b.inputs['Base Color'])
    v=DIE[L][i];n=nt.nodes.new('ShaderNodeTexImage');n.image=bpy.data.images.load(f'/tmp/df/game/d_{k.lower()}_{v}_n.jpg');n.image.colorspace_settings.name='Non-Color'
    nm=nt.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=1.2;nt.links.new(n.outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=.38;b.inputs['Coat Weight'].default_value=.4
    if k=='Polar': b.inputs['Coat Weight'].default_value=1;b.inputs['Roughness'].default_value=.18
    if k=='Jade': b.inputs['Subsurface Weight'].default_value=.25;b.inputs['Coat Weight'].default_value=1
    return m
def die(k,L,loc):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1.0)
    bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=.07,segments=4,profile=.5,affect='EDGES')
    me=bpy.data.meshes.new('d');bm.to_mesh(me);bm.free();o=bpy.data.objects.new(f'{k}-{L}',me);sc.collection.objects.link(o)
    for i in range(6): o.data.materials.append(facemat(k,L,i))
    uv=me.uv_layers.new()
    for p in me.polygons:
        n=p.normal;a=max(range(3),key=lambda j:abs(n[j]));s=1 if n[a]>0 else -1;idx=AX.index((a,s));p.material_index=idx;p.use_smooth=True
        for li in p.loop_indices:
            c=me.vertices[me.loops[li].vertex_index].co
            # face-local axes so every face reads upright when it is on top / facing the camera
            if a==2: u,v=(c.x, c.y) if s>0 else (c.x,-c.y)
            elif a==1: u,v=(-c.x,c.z) if s>0 else (c.x,c.z)
            else: u,v=(c.y,c.z) if s>0 else (-c.y,c.z)
            uv.data[li].uv=(u+.5,v+.5)
    o.location=loc;return o
for r,k in enumerate(SETS):
    for c,L in enumerate('YOR'):
        o=die(k,L,(c*1.45-1.45,-r*1.5+2.25,.5))
        if flip: o.rotation_euler=(math.pi,0,math.pi/2)
        else: o.rotation_euler=(0,0,math.radians(-20))
bpy.ops.mesh.primitive_plane_add(size=40);g=bpy.context.object;gm=bpy.data.materials.new('slate');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.02,.025,.03,1);gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.6;g.data.materials.append(gm)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);cam.location=(4.2,-7.5,9.0);cam.data.lens=50
d=Vector((0,0.0,0.4))-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();sc.camera=cam
for loc,e in [((-4,-4,7),900),((5,-2,5),500),((0,6,6),400)]:
    l=bpy.data.objects.new('L',bpy.data.lights.new('L','AREA'));l.data.energy=e;l.data.size=4;l.location=loc;l.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(l)
w=bpy.data.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.025,.035,1);sc.world=w
sc.render.engine='CYCLES';sc.cycles.samples=40;sc.cycles.use_denoising=True;sc.render.resolution_x=1100;sc.render.resolution_y=1300
sc.render.filepath='/tmp/df/dice_render%s.png'%('_back' if flip else '');bpy.ops.render.render(write_still=True)
if not flip:
    for im in bpy.data.images:
        if im.source=='FILE': im.pack()
    bpy.ops.wm.save_as_mainfile(filepath='/tmp/df/Dice72-fixed.blend',compress=True)
print('DONE')
