# Protector colocándose sobre el teléfono. python escena3d.py <salida> <ancho> <muestras> <cuadros: 0,40 | 0-119>
import sys;from comun3d import *
T,w,mu,fr=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];FPS=24;s=nuevo(w,w*16//9,mu);s.cycles.adaptive_threshold=.06;s.cycles.max_bounces=7;s.render.fps=FPS;s.render.use_persistent_data=True
def rr(W,H,r,n=14):
    r=max(r,.001);p=[]
    for cx,cy,a0 in[(W/2-r,H/2-r,0),(-W/2+r,H/2-r,90),(-W/2+r,-H/2+r,180),(W/2-r,-H/2+r,270)]:
        for i in range(n+1):a=math.radians(a0+90*i/n);p.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return p
def losa(n,W,H,r,pf,m,pos=(0,0,0),tapa=None):# perfil: (retiro, z)
    V=[];F=[]
    for d,z in pf:V+=[(x,y,z) for x,y in rr(W-2*d,H-2*d,r-d)]
    k=len(V)//len(pf)
    for i in range(len(pf)-1):F+=[(i*k+a,i*k+(a+1)%k,(i+1)*k+(a+1)%k,(i+1)*k+a) for a in range(k)]
    o=malla(n,V,F,m,True);o.location=pos;d,z=pf[-1];c=malla(n+'t',[(x,y,z) for x,y in rr(W-2*d,H-2*d,r-d)],[tuple(range(k))],tapa or m);c.parent=o;return o
def red(r,z0,z1,b,c=6):# canto redondeado
    return [(r+b-b*math.cos(i/c*math.pi/2),z1-b+b*math.sin(i/c*math.pi/2)) for i in range(c+1)]
def metal(n,c,rg,b=.05):
    m=mat(n,c,rg,1);t=m.node_tree;N,L=t.nodes,t.links;co=N.new('ShaderNodeTexCoord');x=N.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=42;x.inputs['Detail'].default_value=3;L.new(co.outputs['Object'],x.inputs[0]);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=b;u.inputs['Distance'].default_value=.02;L.new(x.outputs[0],u.inputs['Height']);L.new(u.outputs[0],N['Principled BSDF'].inputs['Normal']);return m
AL=metal('alu',(.125,.062,.108),.36);PR=metal('prot',(.098,.045,.074),.33,.09);AR=metal('aro',(.125,.058,.09),.2,.02);VT=mat('trasera',(.052,.014,.034),.3,0,Coat_Weight=.25,Coat_Roughness=.25);NE=mat('negro',(.006,.006,.008),.18,0,Coat_Weight=1,Coat_Roughness=.03);NM=mat('negrom',(.012,.012,.014),.5)
VI=mat('vidrio',(1,1,1),.0,0,Transmission_Weight=1,IOR=1.45);VF=bpy.data.materials.new('vf');VF.use_nodes=True;t=VF.node_tree;N,L=t.nodes,t.links;N.clear();a=N.new('ShaderNodeBsdfTransparent');g=N.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.01;f=N.new('ShaderNodeFresnel');f.inputs[0].default_value=1.5;x=N.new('ShaderNodeMixShader');o=N.new('ShaderNodeOutputMaterial');L.new(f.outputs[0],x.inputs[0]);L.new(a.outputs[0],x.inputs[1]);L.new(g.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0])
LN=mat('lente',(.02,.012,.06),.03,0,Coat_Weight=1,Coat_Roughness=.0,Specular_IOR_Level=1.0);IR=mat('iris',(.16,.07,.45),.08,1)
MS=ruido(mat('mesa',(.6,.61,.6),.85),1.1,(.52,.535,.525),(.64,.65,.64),.12,.02,12)
malla('mesa',[(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[(0,1,2,3)],MS)
G=bpy.data.objects.new('tel',None);bpy.context.collection.objects.link(G);G.rotation_euler.z=math.radians(24);YP=5.15
def pon(o,p=G):o.parent=p;return o
pon(losa('cuerpo',7.8,16.3,1.3,[(.3-.3*math.sin(i/8*math.pi/2),.3-.3*math.cos(i/8*math.pi/2)) for i in range(9)]+red(0,0,.86,.3,8),AL))
pon(losa('vid',7.1,9.7,.95,[(0,.85),(0,.868)]+red(0,0,.885,.015,3),VT,(0,-2.75,0)))
Z=1.2;pon(losa('isla',7.35,5.3,1.75,[(-.17,.85),(-.13,.88),(-.08,.93),(-.04,1.0),(0,1.07)]+red(0,0,Z,.1,6),AL,(0,YP,0)))
k=6.9/475;P3=[(279,652),(200,782),(362,782)];HO=[(193,443),(366,443)];xy=lambda a,b:(-(b-617)*k,(279-a)*k)
def anillo(n,ri,re,z0,z1,b,m,pos,p):return pon(torno(n,[(ri,z0),(ri,z1-b)]+[(ri+b-b*math.cos(q),z1-b+b*math.sin(q)) for q in(.4,.8,1.2,1.57)]+[(re-b+b*math.sin(q),z1-b+b*math.cos(q)) for q in(0,.4,.8,1.2,1.57)]+[(re,z0)],m,pos,96),p)
def disco(n,r,z,m,pos,p,h=0):return pon(torno(n,[(r*math.cos(q),z+h*math.sin(q)) for q in[i/10*math.pi/2 for i in range(11)]],m,pos,72),p)
for a,b in P3:
    X,Y=xy(a,b);q=(X,YP+Y,Z);anillo('ar',.70,.80,-.02,.17,.03,AR,q,G);disco('n1',.71,.075,NE,q,G);anillo('n2',.40,.46,.0,.085,.006,NM,q,G);anillo('n3',.26,.29,.0,.092,.005,NM,q,G);disco('ir',.25,.078,IR,q,G,.03);disco('ln',.40,.08,VF,q,G,.05);disco('pu',.13,.105,LN,q,G,.05);disco('tp',.71,.13,VF,q,G,.012)
FA=mat('flash',(.95,.86,.62),.35,0,Coat_Weight=1);LI=mat('lidar',(.05,.05,.06),.12,0,Coat_Weight=1)
for i,(a,b) in enumerate(HO):
    X,Y=xy(a,b);q=(X,YP+Y,Z);disco('fl',.40,.004,[FA,LI][i],q,G,.004);anillo('fa',.40,.43,-.01,.012,.004,AR,q,G)
X,Y=xy(279,443);disco('mi',.09,.004,NM,(X,YP+Y,Z),G)
# protector
Q=bpy.data.objects.new('prot',None);bpy.context.collection.objects.link(Q);Q.parent=G
V=losa('pl',6.9,4.87,1.42,[(0,0),(0,.055)]+red(0,0,.075,.018,4),PR)
bm=__import__('bmesh').new();t=[(x,y,.075) for x,y in rr(6.9-.036,4.87-.036,1.402)]
bpy.data.objects.remove(bpy.data.objects['plt'])
from mathutils.geometry import delaunay_2d_cdt
hs=[(*xy(a,b),.8) for a,b in P3]+[(*xy(a,b),.45) for a,b in HO]+[(*xy(279,443),.13)];pt=[Vector(q[:2]) for q in t];ed=[(i,(i+1)%len(pt)) for i in range(len(pt))]
for X,Y,r in hs:
    b=len(pt);pt+=[Vector((X+r*math.cos(i/64*math.tau),Y+r*math.sin(i/64*math.tau))) for i in range(64)];ed+=[(b+i,b+(i+1)%64) for i in range(64)]
v,_,fc,*_=delaunay_2d_cdt(pt,ed,[],0,1e-6);fc=[f for f in fc if all((sum((v[i] for i in f),Vector((0,0)))/len(f)-Vector((X,Y))).length>r*.995 for X,Y,r in hs)]
for z in(.075,.0):pon(malla('pt',[(p.x,p.y,z) for p in v],[tuple(f) for f in fc],PR),Q)
pon(V,Q)
for X,Y,r in hs:pon(torno('bo',[(r,0),(r,.075)],PR,(X,Y,0),64),Q)
for a,b in P3:
    q=(*xy(a,b),0);anillo('co',.80,.985,.0,.30,.055,AR,q,Q);anillo('cn',.62,.81,.24,.292,.006,NE,q,Q);disco('cv',.80,.285,VF,q,Q,.004)
# luces
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,.85,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.28
luz('AREA',2600,(-13,9,17),(1,.98,.95),9,(0,4,0));luz('AREA',700,(14,2,10),(.85,.9,1),6,(0,4,0));bar=luz('AREA',900,(0,0,9),(1,.95,1),1.2,(0,4,0));bar.data.shape='RECTANGLE';bar.data.size=1.1;bar.data.size_y=16
cam=camara((0,0,10),(0,0,0),60,3.2,10);s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.45
io=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)));out=lambda x:1-(1-min(1,max(0,x)))**3;mix=lambda a,b,k:a+(b-a)*k
R=G.rotation_euler.to_matrix();C=R@Vector((0,YP,Z))
def pose(f):
    t=f/FPS
    # protector: entra flotando (1.3 s) y encaja a los 3 s
    a=io((t-1.25)/1.15);b=min(1,max(0,(t-2.4)/.6))**2.2;h=mix(mix(9,2.1,a),0,b)+(.05*math.sin((t-3)*40)*math.exp(-(t-3)*18) if t>3 else 0)*0
    Q.location=(mix(5,0,io((t-1.25)/1.6)),YP+mix(4,0,io((t-1.25)/1.6)),Z+.005+max(0,h));Q.rotation_euler=(math.radians(mix(-58,0,io((t-1.25)/1.65))),math.radians(mix(38,0,io((t-1.25)/1.65))),math.radians(mix(70,0,io((t-1.25)/1.65))))
    # cámara
    k=io((t-1.0)/1.6);z=io((t-3.0)/2.0);az=math.radians(mix(mix(-62,-88,k),-118,z)+t*3);el=math.radians(mix(mix(27,43,k),58,z));d=mix(mix(15-t*.6,24.5,k),23,z);m=C+Vector((mix(-.7,.1,k),mix(-.4,0,k),0));p=m+d*Vector((math.cos(el)*math.cos(az),math.cos(el)*math.sin(az),math.sin(el)));dr=(m-p).normalized();up=dr.to_track_quat('-Z','Y')@Vector((0,1,0));mi=m-up*d*mix(.105,.12,k);cam.location=p;cam.rotation_euler=(mi-p).to_track_quat('-Z','Y').to_euler();cam.data.dof.focus_distance=d*.985;cam.data.dof.aperture_fstop=mix(.5,.9,k)
    q=mix(-12,12,io((t-.1)/1.5)) if t<2 else mix(-13,13,io((t-3.15)/1.5));bar.location=C+Vector((q,2,8.5));bar.rotation_euler=(C-bar.location).to_track_quat('-Z','Y').to_euler()
for f in range(-1,122):
    pose(f)
    for o in(Q,cam,bar):o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_euler',frame=f)
    cam.data.dof.keyframe_insert('focus_distance',frame=f);cam.data.dof.keyframe_insert('aperture_fstop',frame=f)
s.render.use_motion_blur=True;s.render.motion_blur_shutter=.45
L=range(int(fr.split('-')[0]),int(fr.split('-')[1])+1) if '-' in fr else map(int,fr.split(','))
import os
for f in L:
    r=f'{T}/c{f:03d}.png'
    if not os.path.exists(r):s.frame_set(f);guarda(r)
