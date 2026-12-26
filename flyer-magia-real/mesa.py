# python mesa.py <carpeta con fondo.png> <ancho> <muestras>
import sys;from comun import *
T,w,mu=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);s=nuevo(w,w*16//9,mu);random.seed(5);R=random.random
def foto(n,f,transp=0):
    m=emi(n,(1,1,1),f);t=m.node_tree;N,L=t.nodes,t.links;i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(T+'/fondo.png',check_existing=True);e=next(q for q in N if q.type=='EMISSION');L.new(i.outputs[0],e.inputs[0]);return m,i,e
m,_,_=foto('fondo',1.15);o=malla('fondo',[(-25,60,-25.6),(25,60,-25.6),(25,60,24.4),(-25,60,24.4)],[(0,1,2,3)],m);uv=o.data.uv_layers.new();[setattr(uv.data[i],'uv',q) for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)])]
# arco gótico de piedra
P=ruido(mat('muro',(.1,.1,.1),.9),1.6,(.05,.045,.045),(.17,.15,.14),.7,.12,12);wx,zb,zr=2.25,-3,3.4;arc=[(-wx,zb),(-wx,zr)]+[(wx-2*wx*math.cos(a),zr+2*wx*math.sin(a)) for a in[i/18*math.pi/3 for i in range(1,19)]];arc=[(x,z) for x,z in arc]+[(-x,z) for x,z in reversed(arc[:-1])]
for e,y0,y1 in[(0,5.0,5.5),(.28,5.5,6.1)]:
    A=[(x*(1-e/wx) if abs(x)>.01 else 0,z-(e if z>zr else 0)) for x,z in arc];n=len(A);V=[(x,y0,z) for x,z in A]+[(x,y1,z) for x,z in A]+[(x*9 if abs(x)>.01 else 0,y0,z+(30 if z>zr else 0)) for x,z in A];malla('arco',V,[(i,i+1,n+i+1,n+i) for i in range(n-1)]+[(2*n+i,2*n+i+1,i+1,i) for i in range(n-1)],P)
# mesa
MA=ruido(mat('madera',(.1,.05,.03),.42,0,Coat_Weight=.25,Coat_Roughness=.3),2.2,(.022,.010,.005),(.14,.066,.028),.5,.03,12,(.28,3.2,3))
for i in range(12):caja('t',16,.78,.3,MA,(R()*2,-7+i*.8,-.15+R()*.012),0,.025).rotation_euler.y=0
OR=ruido(mat('oro',(1,.72,.3),.2,1),30,(.82,.52,.16),(1,.76,.36),.03,.005,4);LA=ruido(mat('laton',(.8,.55,.2),.32,1),9,(.32,.19,.06),(.85,.58,.24),.12,.01)
PG=ruido(mat('hojas',(.7,.6,.42),.9),3,(.36,.26,.14),(.72,.6,.4),.9,.02,6,(.6,.6,34))
def libro(L,D,H,z,rz,c,x=0,y=0):
    g=bpy.data.objects.new('l',None);bpy.context.collection.objects.link(g);g.location=(x,y,z);g.rotation_euler.z=rz;cu=ruido(mat('cuero',c,.5,0,Coat_Weight=.15),7,tuple(q*.35 for q in c),tuple(q*1.5 for q in c),.55,.02,12);q=.055;O=[caja('h',L-.16,D-.12,H-2*q,PG,(0,.03,H/2),0,.01),caja('c',L,D,q,cu,(0,0,q/2),0,.02),caja('c',L,D,q,cu,(0,0,H-q/2),0,.02)]
    def lomo(x0,x1,r,m):
        n=18;V=[];
        for X in(x0,x1):
            for i in range(n+1):a=math.pi/2+math.pi*i/n;V.append((X,-D/2+.02+math.cos(a)*(.13+r),H/2+math.sin(a)*(H/2+r)))
        k=n+1;return malla('lo',V,[(i,i+1,k+i+1,k+i) for i in range(n)]+[tuple(range(k)),tuple(range(k,2*k))],m,False)
    O.append(lomo(-L/2,L/2,0,cu))
    for f in(-.36,-.18,.18,.36):
        O.append(lomo(f*L-.035,f*L+.035,.022,cu))
        for d in(-.062,.062):O.append(lomo(f*L+d-.008,f*L+d+.008,.004,OR))
    for d in(-.47,.47):O.append(lomo(d*L-.014,d*L+.014,.004,OR))
    for o in O:
        o.parent=g
        if o.name.startswith('lo'):
            o.data.polygons.foreach_set('use_smooth',[len(p.vertices)==4 for p in o.data.polygons])
libro(3.1,2.2,.46,0,.05,(.10,.022,.018),.0,.25);libro(2.75,2.0,.40,.46,-.07,(.025,.06,.055),.05,.2);libro(2.45,1.8,.36,.86,.06,(.085,.045,.02),-.02,.15);top=1.22
# lentes
G=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(G);G.location=(-.02,-.42,top);G.rotation_euler=(math.radians(-5),0,math.radians(9));r=.44;sx=.535;cz=r+.03;gl=[]
vi=mat('vidrio',(1,1,1),.0,0,Transmission_Weight=1,IOR=1.02)
def lente():
    m,i,e=foto('refl',1.35);t=m.node_tree;N,L=t.nodes,t.links;tr=N.new('ShaderNodeBsdfTransparent');gs=N.new('ShaderNodeBsdfGlossy');gs.inputs['Roughness'].default_value=.02;mx=N.new('ShaderNodeMixShader');mx.inputs[0].default_value=.9;L.new(tr.outputs[0],mx.inputs[1]);L.new(e.outputs[0],mx.inputs[2]);m2=N.new('ShaderNodeMixShader');fr=N.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.45;m2.inputs[0].default_value=.05;L.new(mx.outputs[0],m2.inputs[1]);L.new(gs.outputs[0],m2.inputs[2]);o=next(q for q in N if q.type=='OUTPUT_MATERIAL');L.new(m2.outputs[0],o.inputs[0]);return m
LE=lente()
for q in(-1,1):
    c=[(q*sx+r*math.cos(a/72*math.tau),0,cz+r*math.sin(a/72*math.tau)) for a in range(72)];gl.append(tubo('aro',c,.024,OR,True))
    k=71;V=[(q*sx,-.03,cz)];U=[(0,0)];F=[];an=6
    for j in range(1,an+1):
        for a in range(72):
            t=a/72*math.tau;f=j/an;V.append((q*sx+(r-.01)*f*math.cos(t),-.03*(1-f*f),cz+(r-.01)*f*math.sin(t)));U.append((f*math.cos(t),f*math.sin(t)))
    for a in range(72):F.append((0,1+(a+1)%72,1+a))
    for j in range(an-1):
        for a in range(72):F.append((1+j*72+a,1+j*72+(a+1)%72,1+(j+1)*72+(a+1)%72,1+(j+1)*72+a))
    l=malla('lente',V,F,LE,True);uv=l.data.uv_layers.new()
    for lp in l.data.loops:
        a,b=U[lp.vertex_index];uv.data[lp.index].uv=(.51+a*.225,1-.545+b*.225)
    gl.append(l)
    gl.append(tubo('pat',[(q*(sx+r),0,cz+.08),(q*(sx+r+.06),.03,cz+.09),(q*(sx+r+.07),.2,cz+.09),(q*(sx+r+.03),1.2,cz-.02),(q*(sx+r),1.55,cz-.16),(q*(sx+r-.02),1.75,cz-.42)],.02,OR));gl.append(caja('bis',.07,.06,.09,OR,(q*(sx+r+.035),.015,cz+.085),0,.012))
    gl.append(tubo('na',[(q*(sx-r+.02),0,cz-.08),(q*.1,.1,cz-.1),(q*.1,.13,cz-.16)],.009,OR));pl=torno('pl',[(0,-.02),(.035,-.012),(.045,0),(.035,.012),(0,.02)],mat('pl',(.9,.85,.75),.2,0,Transmission_Weight=.7),(q*.1,.13,cz-.18),20);pl.rotation_euler=(0,math.pi/2,0);pl.scale=(1.7,1,1);gl.append(pl)
gl.append(tubo('pu',[(-(sx-r)+.0,0,cz+.1),(-.06,-.01,cz+.2),(0,-.015,cz+.225),(.06,-.01,cz+.2),(sx-r,0,cz+.1)],.021,OR))
for o in gl:o.parent=G
# velas
CE=mat('cera',(.86,.74,.52),.42,0,Subsurface_Weight=.75,Subsurface_Scale=.22);CE.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.45,.18);ME=mat('mecha',(.01,.01,.01),.9)
FL=emi('llama',(1,.5,.12),1);t=FL.node_tree;N,L=t.nodes,t.links;e=next(q for q in N if q.type=='EMISSION');co=N.new('ShaderNodeTexCoord');se=N.new('ShaderNodeSeparateXYZ');rm=N.new('ShaderNodeValToRGB');cr=rm.color_ramp;cr.elements[0].position=0;cr.elements[0].color=(.12,.10,.35,1);cr.elements[1].position=1;cr.elements[1].color=(1,.30,.03,1);[setattr(cr.elements.new(p),'color',c) for p,c in[(.16,(.8,.32,.08,1)),(.4,(1,.72,.32,1)),(.75,(1,.52,.12,1))]];L.new(co.outputs['Generated'],se.inputs[0]);L.new(se.outputs[2],rm.inputs[0]);L.new(rm.outputs[0],e.inputs[0]);e.inputs[1].default_value=13
def vela(x,y,r,h,sem,plato=True,en=55,z=0):
    rn=random.Random(sem);seg=64;P=[(r*1.0,0),(r,h*.5),(r*.99,h-.05),(r*.95,h),(r*.86,h+.01),(r*.74,h-.05),(r*.3,h-.09),(0,h-.09)];o=torno('ve',P,CE,(x,y,z),seg);
    for v in o.data.vertices:
        a=math.atan2(v.co.y,v.co.x);k=noise.noise(Vector((math.cos(a)*1.3+sem,math.sin(a)*1.3,v.co.z*.6)));v.co.x*=1+k*.05;v.co.y*=1+k*.05
        if v.co.z>h-.06:v.co.z+=.10*noise.noise(Vector((math.cos(a)*1.7,math.sin(a)*1.7,sem)))
    for i in range(9):
        a=rn.random()*math.tau;l=(.12+.5*rn.random())*min(h*.8,1.1);rr=r*1.0;q=.03+.028*rn.random();tubo('go',[(x+rr*.8*math.cos(a),y+rr*.8*math.sin(a),z+h-.03),(x+rr*.97*math.cos(a),y+rr*.97*math.sin(a),z+h-.06),(x+rr*.985*math.cos(a),y+rr*.985*math.sin(a),z+h-l*.6),(x+rr*.985*math.cos(a+.05),y+rr*.985*math.sin(a+.05),z+h-l)],q,CE,False,[.7,1,.85,1.35])
    tubo('me',[(x,y,z+h-.1),(x+.005,y,z+h+.04),(x+.03,y,z+h+.12)],.012,ME);f=torno('ll',[(0,0),(.035,.03),(.062,.1),(.066,.16),(.05,.27),(.024,.39),(.006,.48),(0,.5)],FL,(x+.015,y,z+h+.03),28);f.visible_shadow=False;f.scale=(1,1,1.05);l=luz('POINT',en,(x,y-.02,z+h+.27),(1,.52,.2),.07)
    if plato:torno('pt',[(0,.02),(r*1.5,.02),(r*1.75,.08),(r*1.8,.12),(r*1.72,.12),(r*1.5,.05),(0,.05)],LA,(x,y,z-.02),64)
vela(-1.5,.95,.25,2.35,1);vela(1.52,.8,.24,1.85,2);vela(1.18,1.75,.2,2.75,3,True,40);vela(-1.12,1.9,.2,1.75,4,True,30)
# varita apoyada en los libros
VA=ruido(mat('varita',(.16,.07,.03),.35,0,Coat_Weight=.4),5,(.05,.02,.008),(.24,.11,.045),.6,.02,10,(4,4,.5));pf=[(0,0),(.05,.005),(.066,.03),(.05,.07),(.062,.11),(.07,.2),(.058,.3),(.068,.4),(.06,.52),(.044,.57),(.062,.6),(.062,.64),(.04,.68),(.037,1.1),(.03,1.7),(.021,2.3),(.016,2.42),(0,2.43)];a=Vector((-1.62,-1.12,.09));b=Vector((.72,-1.13,1.42));va=torno('va',pf,VA,a,40);va.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();dz=(b-a).normalized();pt=a+dz*2.47;tp=torno('tip',[(0,-.03),(.026,-.015),(.03,0),(.026,.015),(0,.03)],emi('tip',(1,.86,.55),60),pt,20);luz('POINT',16,pt+Vector((0,-.08,.05)),(1,.78,.42),.03)
for i in range(110):
    q=R();c=pt+Vector(((R()-.5)*1.5*q,-.25*R(),(R()-.42)*1.3*q));k=.002+.009*R()**3;torno('ch',[(0,-k),(k,0),(0,k)],emi('ch',(1,.62,.22),30+40*R()),c,8)
# hojas de pergamino
PE=ruido(mat('perg',(.6,.46,.26),.85),2.2,(.30,.19,.08),(.62,.48,.28),.4,.02,10);n=24;V=[];[V.append((1.05+1.5*i/n,-2.4+1.25*j/n,.012+.05*noise.noise(Vector((i*.12,j*.12,2)))+.35*max(0,i/n-.78)**1.5+.02)) for j in range(n+1) for i in range(n+1)];o=malla('pe',V,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)],PE,True)
W=s.world.node_tree.nodes['Background'];W.inputs[0].default_value=(.12,.07,.3,1);W.inputs[1].default_value=.10
luz('AREA',120,(1.2,4.3,4.6),(.55,.5,1),1.6,(0,-.5,1.0));luz('AREA',70,(-4,-5.5,4.5),(1,.66,.4),2.4,(0,0,1.3))
camara((.0,-9,2.75),(0,0,.86),50,1.3,8.62);s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.15;guarda(T+'/mesa.png')
