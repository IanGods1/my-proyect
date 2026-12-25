// Ewtto blanco
import {T,casco,interior,cap,rim,calca,ss,mix} from './comun.js';
import logo from './logo-ewtto.png';
export default function(){const W=2.21,D=.88,R=.78;
const blanco=new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.3,clearcoat:.8,clearcoatRoughness:.16,side:T.DoubleSide}),dentro=new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.45,clearcoat:.25,vertexColors:true,side:T.DoubleSide}),
 silicon=new T.MeshPhysicalMaterial({color:'#e9e9ec',roughness:.5,sheen:.4,side:T.DoubleSide}),cromo=new T.MeshPhysicalMaterial({color:'#e9d3ae',metalness:1,roughness:.2}),negro=new T.MeshPhysicalMaterial({color:'#0b0c0e',roughness:.25,clearcoat:1}),gris=new T.MeshPhysicalMaterial({color:'#b9bbc0',roughness:.5}),led=new T.MeshBasicMaterial({color:'#2fa8ff',toneMapped:false});
const modelo=new T.Group(),K={W,D,R};
const base=casco(2.08,.95,K,blanco);modelo.add(base);
base.add(interior((x,z,d)=>{const ax=Math.abs(x),e=Math.hypot((ax-1.12)/.60,(z+.02)/.52),h=1-ss(.45,1,e),st=1-ss(.7,1,Math.hypot((ax-.46)/.34,z/.33)),p=Math.max(h*.55,st*.8),k=rim(d);return[mix(-.13-p,0,k),mix(.92-.36*Math.max(h,st),1,k)]},K,dentro));
for(const x of[-.46,.46])for(const z of[-.08,.08]){const c=new T.Mesh(new T.CylinderGeometry(.035,.035,.03,20),cromo);c.position.set(x,-.92,z);base.add(c)}
const lg=calca(logo,1.58,'#a9abb0',{metalness:.3});lg.position.set(0,-1.06,D+.004);base.add(lg);
const lu=cap(.024,.07,negro,.5);lu.position.set(0,-.66,D);base.add(lu);
const usb=cap(.075,.3,negro,.5);usb.rotation.z=Math.PI/2;usb.position.set(0,-2.02,0);usb.rotation.y=Math.PI/2;base.add(usb);
// tapa con bisagra atrás
const tapa=new T.Group();tapa.position.set(0,.012,-D);modelo.add(tapa);const tc=casco(.98,.93,K,blanco);tc.rotation.z=Math.PI;tc.position.z=D;tapa.add(tc);
tc.add(interior((x,z,d)=>{const ax=Math.abs(x),X=(ax-1.27),Z=z+.03,e=Math.hypot(X/(.62+.12*Z),Z/.56),h=1-ss(.72,1.02,e),tab=(1-ss(.68,.82,ax))*ss(.36,.5,z),k=Math.max(rim(d),tab*.93);return[mix(-.34-h*.3,0,k),mix(.94-.2*h,1,k)]},K,dentro));
const bis=new T.Mesh(new T.CylinderGeometry(.07,.07,1.5,32),gris);bis.rotation.z=Math.PI/2;bis.position.set(0,-.02,-D+.02);modelo.add(bis);
// audífono (derecho; el izquierdo es el espejo)
function audifono(s){const g=new T.Group();const cab=new T.Mesh(new T.SphereGeometry(1,72,54),blanco);cab.scale.set(.63,.67,.52);cab.position.set(s*.0,.0,-.1);g.add(cab);
 const pr=[[.23,0],[.25,.1],[.27,.2]].map(p=>new T.Vector2(...p)),ej=new T.Group();ej.position.set(s*.36,-.12,-.18);ej.rotation.set(-.28*0,0,0);ej.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(s*.93,-.24,-.26).normalize());g.add(ej);
 const cu=new T.Mesh(new T.CylinderGeometry(.27,.40,.42,48),blanco);cu.position.y=.1;ej.add(cu);
 const t=[];for(let i=0;i<=26;i++){const a=i/26*Math.PI*.5;t.push(new T.Vector2(.19+.34*Math.cos(a)**.8,.28+.5*Math.sin(a)))}t.unshift(new T.Vector2(.44,.20),new T.Vector2(.51,.22));t.push(new T.Vector2(.17,.76),new T.Vector2(.16,.55));const pu=new T.Mesh(new T.LatheGeometry(t,64),silicon);ej.add(pu);
 const re=new T.Mesh(new T.CircleGeometry(.17,32),negro);re.rotation.x=-Math.PI/2;re.position.y=.62;ej.add(re);
 const X=-s*.2,ta=new T.Group();ta.position.set(X,0,.23);ta.scale.z=.86;g.add(ta);const q=.25,yb=-1.13;const pt=[];for(let i=0;i<=18;i++){const a=Math.PI/2*(1-i/18);pt.push(new T.Vector2(q*Math.cos(a),.12+.23*Math.sin(a)))}pt.push(new T.Vector2(q,yb));ta.add(new T.Mesh(new T.LatheGeometry(pt.reverse(),56),blanco));
 const pc=[new T.Vector2(q-.004,yb)];for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;pc.push(new T.Vector2(q-.09+.09*Math.cos(a),yb-.18-.09*Math.sin(a)))}pc.push(new T.Vector2(0,yb-.27));ta.add(new T.Mesh(new T.LatheGeometry(pc.reverse(),56),cromo));
 const an=new T.Mesh(new T.TorusGeometry(q-.002,.008,10,56),gris);an.rotation.x=Math.PI/2;an.position.y=yb;ta.add(an);
 const l=cap(.02,.13,led,.5);l.position.set(0,-.02,q+.0);ta.add(l);const mi=cap(.035,.12,negro,.4);mi.position.set(0,-.55,-q);ta.add(mi);
 return g}
const der=audifono(1),izq=audifono(-1);modelo.add(der,izq);
function pose(ab,fu,t=0){tapa.rotation.x=-ab*1.80;const y=.055*Math.sin(t*1.7);[[izq,-1],[der,1]].forEach(([g,s])=>{g.position.set(s*mix(.66,.88,fu),mix(-.58,3.08,fu)+y*fu*(1),mix(-.05,0,fu));g.rotation.set(0,s*.06*fu,0)})}
return{modelo,pose,centro:.85,dist:17.5,piso:-2.1}}
