# Castillo de diseño propio, de noche. python castillo.py <carpeta> [muestras]
import sys;from comun import *
T=sys.argv[1];s=nuevo(1300,1300,int(sys.argv[2]) if len(sys.argv)>2 else 90,True);random.seed(8);R=random.random
def piedra(n,a,b):
    m=ruido(mat(n,a,.9),1.1,a,b,.5,.12,10);t=m.node_tree;N,L=t.nodes,t.links;co=N.new('ShaderNodeTexCoord');br=N.new('ShaderNodeTexBrick');br.inputs['Scale'].default_value=2.2;br.inputs['Mortar Size'].default_value=.03;br.inputs['Color1'].default_value=(1,1,1,1);br.inputs['Color2'].default_value=(.62,.62,.62,1);br.inputs['Mortar'].default_value=(.3,.3,.3,1);mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(math.pi/2,0,0);L.new(co.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],br.inputs[0]);mx=N.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.75;b=N['Principled BSDF'];o=b.inputs['Base Color'].links[0].from_socket;L.new(o,mx.inputs[1]);L.new(br.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],b.inputs['Base Color']);return m
P=piedra('piedra',(.09,.085,.09),(.27,.25,.24));TE=ruido(mat('teja',(.03,.035,.05),.55),6,(.018,.022,.035),(.06,.068,.09),.6,.08,6,(1,1,4));RO=ruido(mat('roca',(.05,.05,.05),.95),.35,(.018,.018,.022),(.1,.095,.09),1,.5,12);AR=ruido(mat('arbol',(.01,.02,.012),1),3,(.004,.009,.006),(.016,.028,.018),.6,.1);LV=[emi('v%d'%i,c,f) for i,(c,f) in enumerate([((1,.5,.16),3.6),((1,.6,.26),5.5),((1,.4,.1),2.4)])]
def ven(x,y,z,a,w=.16,h=.42):# ventana en arco mirando hacia el ángulo a
    p=[(-w/2,0),(w/2,0),(w/2,h*.65)]+[(w/2*math.cos(t),h*.65+w*.75*math.sin(t)) for t in(.6,1.1,1.57,2.04,2.54)]+[(-w/2,h*.65)];o=malla('v',[(0,u,v) for u,v in p],[tuple(range(len(p)))],random.choice(LV));o.location=(x,y,z);o.rotation_euler.z=a
def torre(x,y,r,h,k,z0=0,luces=.5,al=True):
    e=r*1.17;torno('t',[(r*1.12,z0-6),(r*1.08,z0),(r,z0+h*.2),(r*.97,z0+h*.86),(e,z0+h*.92),(e,z0+h),(e*.9,z0+h),(e*.9,z0+h-.12),(0,z0+h-.12)],P,(x,y,0),40)
    if al:
        n=int(e*9)+5
        for i in range(n):a=i/n*math.tau;caja('a',.16,e*math.tau/n*.55,.26,P,(x+e*.95*math.cos(a),y+e*.95*math.sin(a),z0+h+.13),a)
    torno('c',[(e*.98,z0+h+.02),(e*.72,z0+h+k*.25),(e*.36,z0+h+k*.64),(.035,z0+h+k),(0,z0+h+k*1.02)],TE,(x,y,0),32);torno('p',[(.03,0),(.02,k*.16),(0,k*.17)],TE,(x,y,z0+h+k),8)
    nv=int(h/1.05)
    for i in range(nv):
        for a in[-math.pi/2+q for q in(-1.0,-.5,0,.5,1.0)]:
            if R()<luces*.95:ven(x+r*1.075*math.cos(a),y+r*1.075*math.sin(a),z0+.7+i*1.0+.15*R(),a)
def nave(x,y,w,d,h,k,z0=0,rz=0,filas=2):
    caja('n',w,d,h+6,P,(x,y,z0+h/2-3),rz);c,q=math.cos(rz),math.sin(rz);W,D=w/2+.12,d/2+.15;o=malla('te',[(-W,-D,0),(W,-D,0),(W,D,0),(-W,D,0),(-W,0,k),(W,0,k)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)],TE);o.location=(x,y,z0+h);o.rotation_euler.z=rz
    n=int(w/.62)
    for f in range(filas):
        for i in range(n):
            u=(i+.5)/n*w-w/2
            if R()<.72:ven(x+u*c+(d/2+.012)*q,y+u*q-(d/2+.012)*c,z0+h*(.16+.42*f),rz-math.pi/2,.2,h*.27)
    for i in range(n+1):
        u=i/n*w-w/2;caja('cf',.13,.34,h*.86+4,P,(x+u*c+(d/2+.1)*q,y+u*q-(d/2+.1)*c,z0+h*.43-2),rz)
torre(0,0,1.25,11.5,5.2);torre(1.5,.5,.55,13.6,3.6);torre(-3.6,.8,.95,8.2,3.9);torre(3.9,.4,1.0,9,4.1);torre(-6.3,1.3,.8,5.4,3.1);torre(6.9,1.2,.75,6.2,3.2);torre(-1.9,-1.4,.6,6,2.9);torre(2.3,-1.7,.62,5.2,2.7);torre(-4.9,-1.0,.55,4,2.4);torre(5.3,-1.4,.6,4.4,2.5);torre(-9,1.8,.62,3.8,2.3,-.6);torre(9.4,1.6,.62,3.9,2.3,-.7);torre(-2.6,2.6,.7,10.4,3.8);torre(5.4,2.7,.7,10.2,3.7)
nave(0,-1.2,3.6,2.4,4.4,2.6);nave(-3.6,-.2,3.4,2,4,2.0,0,.1);nave(4,-.4,3.4,2,4.2,2.1,0,-.1);nave(-7.2,1,4,1.6,2.5,1.5,-.4,.12);nave(8,1.2,3.4,1.6,2.7,1.5,-.5,-.1)
def alt(x,y):
    q=math.sqrt((x/11.5)**2+((y-1)/5.2)**2);b=-.4 if q<1 else -.4-(q-1)**.8*9.5;n=noise.fractal(Vector((x*.16,y*.16,3)),1,2.1,8)*2.2*min(1,max(0,(q-.86)*4))+noise.fractal(Vector((x*.7,y*.7,9)),1,2,5)*.45*min(1,max(0,(q-.9)*5));return max(b,-19)+n
n=230;V=[];F=[]
for j in range(n):
    for i in range(n):x,y=-34+68*i/(n-1),-24+52*j/(n-1);V.append((x,y,alt(x,y)))
for j in range(n-1):
    for i in range(n-1):a=j*n+i;F.append((a,a+1,a+n+1,a+n))
malla('cerro',V,F,RO,True)
ar=torno('ar',[(0,-.2),(.05,-.2),(.05,.1),(.34,.12),(.2,.42),(.27,.44),(.13,.8),(.19,.82),(0,1.4)],AR,(0,0,-99),9,False)
for i in range(2600):
    x,y=-30+60*R(),-21+27*R();z=alt(x,y)
    if ((x/11.5)**2+((y-1)/5.2)**2)<1.12 or R()<.25 or noise.noise(Vector((x*.25,y*.25,1)))<-.12:continue
    o=ar.copy();bpy.context.collection.objects.link(o);k=.75+.9*R();o.scale=(k,k,k*(1+.4*R()));o.location=(x,y,z);o.rotation_euler.z=R()*6
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.09,.26,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.5
luz('SUN',5.5,(-14,9,20),(.62,.72,1),.02,(0,0,0));luz('SUN',.5,(12,-16,10),(.75,.5,1),.2,(0,0,3))
for x,y,z,e in[(0,-4,.8,260),(-5,-3.2,.8,170),(5.2,-3.4,.8,170),(-9,-1,.2,90),(9,-1,.2,90)]:luz('POINT',e,(x,y,z),(1,.5,.18),.4)
camara((-5,-44,-3.5),(.2,0,4.6),50);s.view_settings.look='AgX - Medium High Contrast';guarda(T+'/castillo.png')
