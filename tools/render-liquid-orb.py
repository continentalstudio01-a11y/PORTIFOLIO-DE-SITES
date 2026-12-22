import bpy, math
from mathutils import Vector
from mathutils.noise import noise_vector, noise
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'; scene.cycles.samples=112; scene.cycles.use_denoising=False
scene.render.resolution_x=1000;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='Standard'
scene.world.color=(0.27,0.27,0.27)
scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(0.52,0.52,0.52,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.36
bpy.ops.mesh.primitive_uv_sphere_add(segments=192,ring_count=128,radius=1.68)
o=bpy.context.object
for v in o.data.vertices:
    n=v.co.normalized(); x,y,z=n.x,n.y,n.z
    r=1+.085*math.sin(4.0*x+2.2*z)*math.cos(3.5*y-1.0*z)+.035*math.sin(6*x-2*y+3*z)
    v.co*=r
    v.co.x*=1.045; v.co.z*=.96
for p in o.data.polygons:p.use_smooth=True
o.rotation_euler=(.24,-.37,.28)
m=bpy.data.materials.new('Continental ruby liquid glass');m.use_nodes=True
b=m.node_tree.nodes.get('Principled BSDF')
b.inputs['Base Color'].default_value=(.23,.003,.009,1)
b.inputs['Metallic'].default_value=.55
b.inputs['Roughness'].default_value=.13
b.inputs['IOR'].default_value=1.47
b.inputs['Transmission Weight'].default_value=.12
b.inputs['Coat Weight'].default_value=1
b.inputs['Coat Roughness'].default_value=.095
b.inputs['Coat IOR'].default_value=1.51
o.data.materials.append(m)
def area(name,loc,power,color,size,size_y):
    bpy.ops.object.light_add(type='AREA',location=loc); l=bpy.context.object;l.name=name;l.data.energy=power;l.data.color=color;l.data.shape='RECTANGLE';l.data.size=size;l.data.size_y=size_y;l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
area('Large softbox',(-3,-4,5),1100,(1,1,1),4.4,3)
area('Vertical strip',(4,-2,1.1),850,(1,.95,.91),1.0,4.8)
area('Top reflection',(-1,2,5),1050,(1,1,1),4,1.3)
area('Edge bounce',(1,2,-2),480,(1,.85,.85),3,2)
area('Front fill',(0,-5,-1),180,(1,1,1),3,3)
bpy.ops.object.camera_add(location=(0,-7.8,1.35));cam=bpy.context.object;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=4.25;scene.camera=cam
scene.render.filepath='//orb-ruby.png';bpy.ops.render.render(write_still=True)
