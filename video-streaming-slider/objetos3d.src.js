// Objetos 3D propios (sin logos). Compilar: npx esbuild objetos3d.src.js --bundle --minify --outfile=objetos3d.js
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(860,860);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;
const cam=new T.PerspectiveCamera(28,1,.1,50);cam.position.set(0,.25,8.6);cam.lookAt(0,0,0);
const rnd=n=>{const s=Math.sin(n*127.1+3.3)*43758.5453;return s-Math.floor(s)};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
function esc(rim){const s=new T.Scene();s.environment=env;s.environmentIntensity=.75;const k=new T.DirectionalLight('#fff',2.6);k.position.set(-3,5,5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-3,right:3,top:3,bottom:-3});k.shadow.bias=-.0006;k.shadow.normalBias=.02;s.add(k);const r=new T.DirectionalLight(rim,3.5);r.position.set(4,2,-4);s.add(r);const g=new T.Group();s.add(g);return{s,g}}
const S=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.42,...o});
const mesh=(g,m)=>{const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=true;return x};
const O={};
{const{s,g}=esc('#ff8a80');const m=S('#15171d',{roughness:.5,clearcoat:.4});
 const b=mesh(new RoundedBoxGeometry(3,1.95,.2,5,.07),m);b.position.y=-.45;g.add(b);
 const face=tex(1500,975,(c,w,h)=>{c.fillStyle='#15171d';c.fillRect(0,0,w,h);c.strokeStyle='#e9ecf2';c.lineWidth=7;c.fillStyle='#e9ecf2';const L=(y)=>{c.beginPath();c.moveTo(60,y);c.lineTo(w-60,y);c.stroke()};L(330);L(640);for(const x of[500,1000]){c.beginPath();c.moveTo(x,60);c.lineTo(x,330);c.stroke()}
  c.font='700 52px P';c.fillText('ESCENA',90,120);c.fillText('TOMA',540,120);c.fillText('ROLLO',1040,120);c.font='800 150px P';c.fillText('12',90,285);c.fillText('3',540,285);c.fillText('7',1040,285);c.font='700 52px P';c.fillText('HOY',90,415);c.fillText('EN',90,730);c.font='800 135px P';c.fillText('Maratón',90,575);c.fillText('su pantalla',90,880)});
 const f=mesh(new T.PlaneGeometry(2.86,1.82),new T.MeshPhysicalMaterial({map:face,roughness:.55,clearcoat:.3}));f.position.set(0,-.45,.102);g.add(f);
 const st=(d)=>tex(1200,130,(c,w,h)=>{c.fillStyle='#f4f5f8';c.fillRect(0,0,w,h);c.fillStyle='#15171d';for(let x=-200;x<w+200;x+=240){c.beginPath();c.moveTo(x,0);c.lineTo(x+120,0);c.lineTo(x+120+d*90,h);c.lineTo(x+d*90,h);c.fill()}});
 const bar=d=>{const q=new T.Group();q.add(mesh(new RoundedBoxGeometry(3,.32,.22,4,.05),S('#f0f1f4',{clearcoat:.5})));const p=mesh(new T.PlaneGeometry(2.92,.27),new T.MeshPhysicalMaterial({map:st(d),roughness:.4,clearcoat:.5}));p.position.z=.112;q.add(p);return q};
 const lo=bar(1);lo.position.y=.7;g.add(lo);const hi=new T.Group();hi.position.set(-1.42,.88,0);const u=bar(-1);u.position.set(1.42,.17,0);hi.add(u);g.add(hi);
 const pin=mesh(new T.CylinderGeometry(.09,.09,.27,32),S('#c9ced8',{metalness:1,roughness:.25}));pin.rotation.x=Math.PI/2;pin.position.set(-1.33,.8,0);g.add(pin);
 O.claqueta={s,g,f:t=>{const a=t<.25?.5:t<.42?.5-.5*Math.pow((t-.25)/.17,2):t<.62?.06*Math.sin((t-.42)/.2*Math.PI):0;const b2=t>1.7?.36*(1-Math.pow(1-Math.min(1,(t-1.7)/.9),3)):0;hi.rotation.z=a+b2;g.rotation.set(.08+.03*Math.sin(t),-.42+.2*Math.sin(t*.9),-.07);g.scale.setScalar(.92);g.position.y=-.12}}}
{const{s,g}=esc('#9fc0ff');const ph=(1+Math.sqrt(5))/2,P=[],H=[];
 for(const a of[-1,1])for(const b of[-1,1]){P.push([0,a,b*ph],[a,b*ph,0],[b*ph,0,a]);H.push([0,a/ph,b*ph],[a/ph,b*ph,0],[b*ph,0,a/ph]);for(const c of[-1,1])H.push([a,b,c])}
 const F=[...P.map(v=>[new T.Vector3(...v).normalize(),2.327438,1]),...H.map(v=>[new T.Vector3(...v).normalize(),2.267284,0])];
 const w=2048,h=1024,c1=document.createElement('canvas'),c2=document.createElement('canvas');c1.width=c2.width=w;c1.height=c2.height=h;const x1=c1.getContext('2d'),x2=c2.getContext('2d'),d1=x1.createImageData(w,h),d2=x2.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w*2*Math.PI,v=y/h*Math.PI,X=-Math.cos(u)*Math.sin(v),Y=Math.cos(v),Z=Math.sin(u)*Math.sin(v);let a=-9,b=-9,k=0;for(const[n,r,p]of F){const q=(n.x*X+n.y*Y+n.z*Z)/r;if(q>a){b=a;a=q;k=p}else if(q>b)b=q}
  const e=(a-b)*60,m=Math.min(1,e/.55),i=(y*w+x)*4,C=k?[22,28,48]:[246,248,252],z=e<.13?.45:1;for(let j=0;j<3;j++){d1.data[i+j]=C[j]*z;d2.data[i+j]=255*Math.sqrt(1-(1-m)**2)}d1.data[i+3]=d2.data[i+3]=255}
 x1.putImageData(d1,0,0);x2.putImageData(d2,0,0);const t1=new T.CanvasTexture(c1);t1.colorSpace=T.SRGBColorSpace;t1.anisotropy=8;const t2=new T.CanvasTexture(c2);
 const b=mesh(new T.SphereGeometry(1.52,128,96),new T.MeshPhysicalMaterial({map:t1,bumpMap:t2,bumpScale:5,roughness:.38,clearcoat:.55,clearcoatRoughness:.25}));g.add(b);
 O.balon={s,g,f:t=>{b.rotation.set(.35+t*.35,t*.95,.2);g.position.y=.06*Math.sin(t*2)}}}
{const{s,g}=esc('#c79bff');s.environmentIntensity=1.7;const gold=S('#f7c765',{metalness:1,roughness:.24}),dark=S('#17101f',{roughness:.35,clearcoat:.6});
 const sh=new T.Shape();sh.absarc(0,0,1.62,0,Math.PI*2);for(let i=0;i<5;i++){const a=i/5*Math.PI*2+Math.PI/2,h=new T.Path();h.absarc(Math.cos(a)*.95,Math.sin(a)*.95,.43,0,Math.PI*2,true);sh.holes.push(h)}const ce=new T.Path();ce.absarc(0,0,.15,0,Math.PI*2,true);sh.holes.push(ce);
 const ex=new T.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:5,curveSegments:72});
 for(const z of[-.36,.29]){const q=mesh(ex,gold);q.position.z=z;g.add(q)}
 const film=mesh(new T.CylinderGeometry(1.36,1.36,.5,96),dark);film.rotation.x=Math.PI/2;g.add(film);for(let i=0;i<9;i++){const r=mesh(new T.TorusGeometry(1.365,.012,8,120),S('#3a2b4c'));r.position.z=-.22+i*.055;g.add(r)}
 const hub=mesh(new T.TorusGeometry(.24,.06,20,60),gold);hub.position.z=.4;g.add(hub);
 const w=new T.Group();while(g.children.length)w.add(g.children[0]);g.add(w);
 O.carrete={s,g,f:t=>{w.rotation.z=-t*.75;g.rotation.set(.12,-.62+.28*Math.sin(t*.8),0);g.position.y=.04*Math.sin(t*1.8)}}}
{const{s,g}=esc('#8df0ff');const st=tex(2048,64,(c,w,h)=>{for(let i=0;i<24;i++){c.fillStyle=i%2?'#ffffff':'#0b8fb3';c.fillRect(i*w/24,0,w/24+1,h)}});
 const b=mesh(new T.CylinderGeometry(1.12,.82,1.95,96,1,true),new T.MeshPhysicalMaterial({map:st,roughness:.45,clearcoat:.35,side:T.DoubleSide}));b.position.y=-.62;g.add(b);
 const r=mesh(new T.TorusGeometry(1.12,.045,16,96),S('#fff'));r.rotation.x=Math.PI/2;r.position.y=.355;g.add(r);
 const base=new T.IcosahedronGeometry(1,3),cols=['#fff0c4','#ffe49c','#ffd36b'];const mats=cols.map(c=>S(c,{roughness:.75,sheen:.6,sheenColor:new T.Color('#fff1c9')}));
 const maiz=(n,x,y,z,k)=>{const q=new T.Group();for(let j=0;j<6;j++){const m=mesh(base,mats[(n+j)%3]),e=.1+.06*rnd(n*9+j);m.scale.set(e*1.1,e,e*1.05);m.position.set((rnd(n*7+j)-.5)*.24,(rnd(n*5+j+40)-.5)*.24,(rnd(n*3+j+80)-.5)*.24);q.add(m)}q.position.set(x,y,z);q.rotation.set(rnd(n)*6,rnd(n+1)*6,0);q.scale.setScalar(k);return q};
 for(let i=0;i<130;i++){const a=i*2.39996,u=Math.sqrt((i+.5)/130),rr=u*1.04;g.add(maiz(i,Math.cos(a)*rr,.36+.62*(1-u*u)+rnd(i+200)*.1,Math.sin(a)*rr,1.08))}
 const fl=[];for(let i=0;i<7;i++){const q=maiz(300+i,0,0,0,1);g.add(q);fl.push(q)}
 O.palomitas={s,g,f:t=>{g.rotation.set(.16,.25*Math.sin(t*.9)+t*.12,-.06);g.position.y=-.12;fl.forEach((q,i)=>{const p=((t*.55+i/7)%1),a=i*2.1+.4;q.position.set(Math.cos(a)*(.3+p*1.1),.9+3.4*p*(1-p)*1.15-p*.3,Math.sin(a)*(.3+p*.8));q.rotation.set(t*2+i,t*1.4,0);q.scale.setScalar(Math.min(1,p*9,(1-p)*7))})}}}
window.dibuja=(k,t,cv)=>{const o=O[k];o.f(t);R.render(o.s,cam);const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.drawImage(R.domElement,0,0,cv.width,cv.height)};
