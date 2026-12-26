import bpy,math,random
from mathutils import Vector,noise
def nuevo(w,h,muestras,transp=False):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=muestras;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=8;c.sample_clamp_indirect=6;s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=transp;s.render.threads_mode='AUTO';s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;return s
def mat(n,color,rug=.6,metal=0,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m
def emi(n,color,f):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*color,1);e.inputs[1].default_value=f;o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],o.inputs[0]);return m
def ruido(m,esc,c1,c2,bump=.3,dist=.02,det=8,est=(1,1,1),coord='Object',rug=None):
    t=m.node_tree;N,L=t.nodes,t.links;b=N['Principled BSDF'];co=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=est;L.new(co.outputs[coord],mp.inputs[0]);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=esc;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=.65;L.new(mp.outputs[0],n.inputs['Vector']);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=(*c1,1);r.color_ramp.elements[1].color=(*c2,1);L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Base Color']);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=dist;L.new(n.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal']);return m
def malla(n,v,f,m,suave=False):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);me.materials.append(m)
    if suave:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def torno(n,p,m,pos=(0,0,0),seg=48,suave=True):
    v=[(r*math.cos(a/seg*math.tau),r*math.sin(a/seg*math.tau),z) for r,z in p for a in range(seg)];f=[(i*seg+a,i*seg+(a+1)%seg,(i+1)*seg+(a+1)%seg,(i+1)*seg+a) for i in range(len(p)-1) for a in range(seg)];o=malla(n,v,f,m,suave);o.location=pos;return o
def caja(n,x,y,z,m,pos,rz=0,bis=0):
    v=[(a*x/2,b*y/2,c*z/2) for a in(-1,1) for b in(-1,1) for c in(-1,1)];o=malla(n,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m);o.location=pos;o.rotation_euler.z=rz
    if bis:
        b=o.modifiers.new('b','BEVEL');b.width=bis;b.segments=4
    return o
def tubo(n,ps,r,m,cierra=False,radios=None):
    c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=12;c.use_fill_caps=True;s=c.splines.new('NURBS' if not cierra else 'POLY');s.points.add(len(ps)-1)
    for i,p in enumerate(ps):s.points[i].co=(*p,1);s.points[i].radius=radios[i] if radios else 1
    s.use_cyclic_u=cierra
    if not cierra:s.use_endpoint_u=True;s.order_u=3
    o=bpy.data.objects.new(n,c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def luz(tipo,e,pos,color,tam=1,mira=None):
    l=bpy.data.lights.new(tipo,tipo);l.energy=e;l.color=color
    if tipo=='AREA':l.size=tam
    elif tipo=='SUN':l.angle=tam
    else:l.shadow_soft_size=tam
    o=bpy.data.objects.new(tipo,l);bpy.context.collection.objects.link(o);o.location=pos
    if mira:o.rotation_euler=(Vector(mira)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    return o
def camara(pos,mira,mm,f=None,foco=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(mira)-Vector(pos)).to_track_quat('-Z','Y').to_euler();c.lens=mm;c.clip_end=2000;bpy.context.scene.camera=o
    if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=foco
    return o
def guarda(r):
    s=bpy.context.scene;s.render.filepath=r;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
