// 1Hora negro, estuche redondo
import {T,casco,interior,cap,rim,calca,ss,mix,fis,deSDF} from './comun.js';
import logo from './logo-1hora.png';
export default function(){const K={W:2.22,D:.95,R:.86},modelo=new T.Group();
const neg=fis('#0c0d0f',.16,{clearcoat:1,clearcoatRoughness:.05}),den=fis('#1d1e21',.2,{clearcoat:1,vertexColors:true}),pl=fis('#eceef0',.16,{metalness:.85}),mate=fis('#1a1b1d',.75),osc=fis('#050506',.5),oro=fis('#d8b878',.2,{metalness:1});
const base=casco(2.5,2.19,K,neg);modelo.add(base);
base.add(interior((x,z,d)=>{const ax=Math.abs(x),h=1-ss(.5,1,Math.hypot((ax-1.2)/.66,(z+.02)/.52)),st=1-ss(.7,1,Math.hypot((ax-.48)/.34,z/.34)),k=rim(d);return[mix(-.12-Math.max(h*.55,st*.85),0,k),mix(1-.35*Math.max(h,st),1,k)]},K,den));
for(const x of[-.48,.48])for(const z of[-.08,.08]){const c=new T.Mesh(new T.CylinderGeometry(.035,.035,.03,20),oro);c.position.set(x,-.96,z);base.add(c)}
const lg=calca(logo,1.62,'#b4b7bc',{metalness:.4});lg.position.set(0,-1.18,K.D+.004);base.add(lg);
const v=new T.Mesh(new T.SphereGeometry(.042,24,16),new T.MeshBasicMaterial({color:'#2bff3a',toneMapped:false}));v.scale.z=.4;v.position.set(0,-.5,K.D);base.add(v);
const lab=cap(.055,1.72,mate,.35);lab.rotation.z=Math.PI/2;lab.position.set(0,-.09,K.D-.004);base.add(lab);
const usb=cap(.075,.3,osc,.5);usb.rotation.set(0,Math.PI/2,Math.PI/2);usb.position.set(0,-2.44,0);base.add(usb);
const tapa=new T.Group();tapa.position.set(0,.012,-K.D);modelo.add(tapa);const tc=casco(.96,.93,K,neg);tc.rotation.z=Math.PI;tc.position.z=K.D;tapa.add(tc);
tc.add(interior((x,z,d)=>{const X=(Math.abs(x)-1.2)/.82,Z=(z+.02)/.6,e=Math.abs(X)**1.35+Math.abs(Z)**1.35,h=1-ss(.35,1,e),k=rim(d);return[mix(-.24-h*.42,0,k),mix(1-.25*h,1,k)]},K,den));
const bis=new T.Mesh(new T.CylinderGeometry(.06,.06,1.4,32),mate);bis.rotation.z=Math.PI/2;bis.position.set(0,-.02,-K.D+.02);modelo.add(bis);
const su=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4},L=Math.hypot;
const cono=(x,y,z,a,b,r1,r2)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],p=[x-a[0],y-a[1],z-a[2]],q=Math.min(1,Math.max(0,(p[0]*d[0]+p[1]*d[1]+p[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2)));return L(p[0]-d[0]*q,p[1]-d[1]*q,p[2]-d[2]*q)-mix(r1,r2,q)};
function audifono(s){const g=new T.Group(),f=(X,y,z)=>{const x=X*s,ta=cono(x,y,z*1.08,[-.0,-1.62,0],[.05,.22,0],.255,.285),ca=(L((x-.62)/.66,(y-.36)/.64,(z+.02)/.56)-1)*.56,no=cono(x,y,z,[.62,.33,-.02],[1.35,.16,-.12],.56,.30);let d=su(ta,su(ca,no,.12),.34);d=Math.max(d,-(y+1.5));return Math.max(d,(x-1.24)*.96-(y-.2)*.22-.0)};
 g.add(deSDF(f,s>0?[-.5,-1.62,-.75]:[-1.6,-1.62,-.75],s>0?[1.6,1.12,.75]:[.5,1.12,.75],96,neg));
 const an=new T.Mesh(new T.CylinderGeometry(.262,.25,.12,56),pl);an.scale.z=.93;an.position.set(0,-1.55,0);g.add(an);const pt=cap(.035,.17,osc,1);pt.rotation.z=Math.PI/2;pt.position.set(0,-1.605,0);g.add(pt);
 const re=new T.Mesh(new T.CircleGeometry(.25,40),fis('#55585e',.4,{metalness:.7}));re.position.set(s*1.244,.185,-.105);re.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(s*.975,-.223,0));g.add(re);
 const mv=cap(.085,.36,mate,.35);mv.position.set(-s*.215,-.02,.1);mv.rotation.y=-s*1.1;g.add(mv);return g}
const der=audifono(1),izq=audifono(-1);modelo.add(der,izq);
function pose(ab,fu,t=0){tapa.rotation.x=-ab*1.80;const y=.055*Math.sin(t*1.7);izq.position.set(mix(-.55,-.72,fu),mix(-.72,2.72,fu)+y*fu,mix(0,.55,fu));izq.rotation.set(0,0,-.2*fu);der.position.set(mix(.55,.62,fu),mix(-.72,3.3,fu)-y*fu,mix(0,.35,fu));der.rotation.set(0,0,-.2*fu)}
return{modelo,pose,centro:.9,dist:18.6,piso:-2.52}}
