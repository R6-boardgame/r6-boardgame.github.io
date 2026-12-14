# blender -b -t 2 -P img/ui/clock-v311/model.py
import bpy as b, math, os
from math import sin,cos,pi,radians as rad
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=20
s.cycles.use_denoising=False
s.cycles.max_bounces=4
s.render.resolution_x=s.render.resolution_y=1000
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.filepath=os.path.join(os.path.dirname(__file__),'watch.png')
s.world=b.data.worlds.new('studio')
s.world.color=(.14,.16,.2)
s.view_settings.look='AgX - Medium High Contrast'
def mat(name,c,m,r):
 a=b.data.materials.new(name);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*c,1)),('Metallic',m),('Roughness',r)]:p.inputs[k].default_value=v
 return a
steel=mat('Blackened steel',(.115,.135,.16),.94,.26)
silver=mat('Steel',(.54,.57,.62),1,.19)
gold=mat('Brass',(.72,.39,.12),.93,.26)
ink=mat('Ink',(.009,.012,.016),.15,.45)
face=mat('Ivory',(.75,.71,.61),.12,.52)
red=mat('Oxide',(.48,.052,.013),.13,.38)
nt=face.node_tree
n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=145
r=nt.nodes.new('ShaderNodeValToRGB')
r.color_ramp.elements[0].color=(.31,.29,.24,1);r.color_ramp.elements[1].color=(.93,.88,.76,1)
nt.links.new(n.outputs['Fac'],r.inputs[0]);nt.links.new(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
b.ops.object.empty_add();base=b.context.object
def finish(m,bevel=0,parent=base):
 o=b.context.object;o.parent=parent;o.data.materials.append(m)
 if bevel:
  mod=o.modifiers.new('rim','BEVEL');mod.width=bevel;mod.segments=5
  o.modifiers.new('normal','WEIGHTED_NORMAL')
 return o
def cyl(r,d,z,m,bev=0,y=0,parent=base):
 b.ops.mesh.primitive_cylinder_add(vertices=160,radius=r,depth=d,location=(0,y,z))
 return finish(m,bev,parent)
def ring(r,t,z,m,y=0,parent=base):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=180,minor_segments=24,location=(0,y,z))
 o=finish(m,0,parent)
 for p in o.data.polygons:p.use_smooth=True
def bar(x,y,z,w,h,d,a,m,parent=base):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,0,-a))
 o=finish(m,0,parent);o.scale=(w,h,d)
cyl(2,.47,-.25,steel,.12)
for rr,t,z,m in [(1.954,.055,-.436,silver),(1.995,.016,-.29,gold),(1.995,.018,-.22,ink),(1.964,.049,-.106,silver),(1.881,.105,-.012,steel),(1.84,.021,.079,silver),(1.788,.03,.044,gold),(1.75,.024,.022,ink),(1.64,.006,.006,ink),(1.408,.005,.006,ink)]:ring(rr,t,z,m)
cyl(1.79,.04,-.02,face)
for angle in (18,51):
 b.ops.object.empty_add();post=b.context.object;post.parent=base;post.rotation_euler.z=-rad(angle);post.location.z=-.24
 def knob(y,r,h,m):
  o=cyl(r,h,0,m,.022,y,post);o.rotation_euler.x=pi/2
 knob(2.04,.15,.24,silver)
 if angle==18:
  ring(.415,.055,0,silver,2.41,post)
  knob(2.25,.215,.295,steel)
  for i in range(36):
   a=i*pi/18;bar(.214*sin(a),2.25,.214*cos(a),.019,.245,.015,0,silver,post)
  knob(2.41,.216,.055,gold)
 else:knob(2.17,.184,.17,gold)
font=b.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
def txt(t,x,y,size,m):
 b.ops.object.text_add(location=(x,y,.008))
 o=finish(m);f=o.data;f.body=str(t);f.align_x='CENTER';f.align_y='CENTER';f.size=size;f.font=font
for i in range(121):
 a=rad(i*2.25-135);l=.165 if i%15==0 else .116 if i%5==0 else .066
 bar((1.625-l/2)*sin(a),(1.625-l/2)*cos(a),.011,.03 if i%5==0 else .014,l,.01,a,red if i%15==0 else ink)
 if i%15==0:txt(i,1.09*sin(a),1.09*cos(a),.312,ink)
txt('∞',0,-1.075,.51,red)
txt('S E C',0,.566,.136,ink)
txt('R 6',0,-.52,.19,ink)
for a in (-1,1):bar(.42*a,-.52,.011,.28,.012,.01,0,gold)
base.rotation_euler=(rad(-9),rad(-19),0)
def point(o):o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
for loc,energy,col,size,width in [((-4,4,5),410,(.77,.86,1),5,1),((4,1,1),420,(1,.56,.26),4,.7),((2,-4,5),90,(1,.9,.76),3,2),((-2,1,-4),500,(.5,.68,1),4,2)]:
 b.ops.object.light_add(type='AREA',location=loc);o=b.context.object;point(o);o.data.energy=energy;o.data.color=col;o.data.shape='RECTANGLE';o.data.size=size;o.data.size_y=width
b.ops.object.camera_add(location=(0,.35,12));o=b.context.object;o.data.type='ORTHO';o.data.ortho_scale=5;s.camera=o
b.ops.render.render(write_still=True)
