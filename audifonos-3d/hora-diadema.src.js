// 1Hora audífonos grandes de diadema
import {T,toCreasedNormals,cap,calca,ss,mix,fis,malla} from './comun.js';
import logo from './logo-1hora.png';
export default function(){const modelo=new T.Group();
const mate=fis('#2b2c2f',.5,{clearcoat:.25,clearcoatRoughness:.5}),sat=fis('#1a1b1e',.24,{clearcoat:.8,clearcoatRoughness:.2}),piel=fis('#17181a',.55,{sheen:.5,sheenRoughness:.5}),met=fis('#d5d8dc',.24,{metalness:1}),osc=fis('#0a0a0b',.7),tela=fis('#0f1012',.95);
const A=1.74,B=1.86,Y0=1.72,pt=a=>[A*Math.sin(a),Y0+B*Math.cos(a)],G=Math.PI/180;
// tira que sigue el arco: ángulos en grados, espesor y ancho
function tira(a0,a1,e,w,m,cor=0){const n=90,q=72,P=[];for(let j=0;j<=n;j++){const u=j/n,a=mix(a0,a1,u)*G,[x,y]=pt(a),h=.002;let nx=Math.sin(a)/A,ny=Math.cos(a)/B;const l=Math.hypot(nx,ny);nx/=l;ny/=l;const L=Math.abs(a1-a0)*G*1.8,dd=Math.min(u,1-u)*L,b=.07,k=dd>=b?0:b-Math.sqrt(Math.max(0,b*b-(b-dd)**2));for(let i=0;i<=q;i++){const f=i/q*Math.PI*2,c=Math.cos(f),s=Math.sin(f),p=.42,r=Math.sign(c)*Math.abs(c)**p*(e/2-k*.8)+cor*(1-(Math.sign(s)*Math.abs(s)**p)**2),z=Math.sign(s)*Math.abs(s)**p*(w/2-k);P.push(x+nx*r,y+ny*r,z)}}
 const g=new T.Group(),o=new T.Mesh(malla(P,null,q+1,n+1),m);g.add(o);for(const j of[0,n]){const s=P.slice(j*(q+1)*3,(j+1)*(q+1)*3),c=[0,0,0];for(let i=0;i<s.length;i++)c[i%3]+=s[i]/(q+1);const V=[...c,...s],I=[];for(let i=1;i<=q;i++)I.push(0,i,i+1);const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(V,3));h.setIndex(I);h.computeVertexNormals();g.add(new T.Mesh(h,m))}modelo.add(g);return g}
tira(-47,47,.30,.86,mate,.03);tira(-46,46,.2,.74,piel,-.1);
for(const s of[-1,1]){tira(s*46,s*55,.33,.9,sat,.03);tira(s*54,s*68,.09,.6,met);tira(s*64,s*100,.30,.84,mate,.03)}
const forma=(w,h,r)=>{const f=new T.Shape(),a=w/2,b=h/2;f.moveTo(-a+r,-b);f.lineTo(a-r,-b);f.absarc(a-r,-b+r,r,-Math.PI/2,0);f.lineTo(a,b-r);f.absarc(a-r,b-r,r,0,Math.PI/2);f.lineTo(-a+r,b);f.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);f.lineTo(-a,-b+r);f.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5);return f};
const losa=(w,h,r,d,b,m)=>{const g=new T.ExtrudeGeometry(forma(w-2*b,h-2*b,r-b),{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:12,curveSegments:40});g.translate(0,0,b);return new T.Mesh(toCreasedNormals(g,.6),m)};
function copa(s){const g=new T.Group();g.rotation.y=s*Math.PI/2;const c=new T.Group();c.add(g);// z local = hacia afuera
 const a=losa(2.30,2.46,.82,.5,.1,sat);a.position.z=-.28;const b=losa(2.08,2.24,.76,.34,.12,mate);b.position.z=.08;const d=losa(1.84,2.0,.68,.34,.13,mate);d.position.z=.28;g.add(a,b,d);
 const jn=losa(1.90,2.06,.70,.05,.02,osc);jn.position.z=.40;g.add(jn);
 // almohadilla
 const o=[],w=1.12,h=1.2,r=.8,add=(x,y,n,m)=>o.push([x,y,n,m]);for(const[X,Y,f]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=30;i++){const t=(f+i/30)*Math.PI/2;add(X*(w-r)+r*Math.cos(t),Y*(h-r)+r*Math.sin(t),Math.cos(t),Math.sin(t))}o.push(o[0]);const P=[],q=40;for(let j=0;j<=q;j++){const f=j/q*Math.PI*2,p=.8,C=Math.cos(f),Z=Math.sin(f),u=Math.sign(C)*Math.abs(C)**p*.27-.27,z=-.56+Math.sign(Z)*Math.abs(Z)**p*.3;for(const[x,y,n,m]of o)P.push(x+n*u,y+m*u,z)}g.add(new T.Mesh(malla(P,null,o.length,q+1),piel));
 const te=new T.Mesh(new T.ShapeGeometry(forma(1.5,1.66,.5),24),tela);te.position.z=-.33;g.add(te);
 const ve=cap(.075,.26,osc,.25);ve.rotation.z=Math.PI/2;ve.position.set(0,.66,.62);g.add(ve);
 for(let i=0;i<4;i++){const k=cap(.065,.15,sat,.7);k.position.set(-s*1.045,.5-i*.32,.25);k.rotation.y=Math.PI/2;g.add(k)}
 const pi=new T.Mesh(new T.CylinderGeometry(.085,.085,.44,32),met);pi.position.set(0,1.22,.14);g.add(pi);const bo=new T.Mesh(new T.CylinderGeometry(.17,.2,.1,40),sat);bo.position.set(0,1.2,.14);g.add(bo);
 c.position.set(s*1.62,-.02,0);c.rotation.z=s*.05;modelo.add(c);return c}
copa(1);copa(-1);
// logo sobre la diadema (lado derecho e izquierdo)
for(const s of[1,-1]){const l=calca(logo,.62,'#8b8e94'),a=s*36*G,[x,y]=pt(a);let nx=Math.sin(a)/A,ny=Math.cos(a)/B;const k=Math.hypot(nx,ny);nx/=k;ny/=k;l.position.set(x+nx*.187,y+ny*.187,0);const N=new T.Vector3(nx,ny,0),X=new T.Vector3(s*ny,-s*nx,0),Y=new T.Vector3().crossVectors(N,X);l.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,N));modelo.add(l)}
return{modelo,pose(){},centro:1.15,dist:16.5,piso:-1.3}}
