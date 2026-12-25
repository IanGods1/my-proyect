// Combo de vidrio 3D. Edita SV y TOTAL. Compilar: npx esbuild escena.src.js --bundle --minify --outfile=escena.js
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const SV=[{n:'Netflix',s:'Perfil privado con PIN',p:50,c:'#ff2d3c',o:'#e01020'},{n:'Disney+',s:'Con ESPN',p:35,c:'#4d86ff',o:'#1f55f0'},{n:'Prime Video',s:'Una pantalla para usted',p:25,c:'#25c9ea',o:'#08a2c8'}],TOTAL=90,SUMA=SV.reduce((a,v)=>a+v.p,0);
const W=1080,H=1920,DUR=8,R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;document.querySelector('#v').appendChild(R.domElement);
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;
const cl=x=>Math.min(1,Math.max(0,x)),out=x=>1-Math.pow(1-cl(x),4),back=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2};
const sc=new T.Scene();sc.environment=env;sc.environmentIntensity=.55;const cam=new T.PerspectiveCamera(34,W/H,.1,60),U={t:{value:0},f:{value:0}};
const bg=new T.Mesh(new T.PlaneGeometry(16,24),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 p;uniform float t,f;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float g(vec2 c,float r){vec2 a=p-c;return exp(-dot(a,a)/r);}
void main(){float w=t*.785398;vec3 c=vec3(.004,.007,.022);c+=vec3(.55,.012,.03)*g(vec2(-2.6+.6*sin(w),4.6),9.)*(1.+f);c+=vec3(.02,.09,.62)*g(vec2(3.+.5*cos(w),.9),9.)*(1.+f);c+=vec3(.0,.26,.38)*g(vec2(-2.4-.6*sin(w),-3.6),10.)*(1.+f);c+=(h(gl_FragCoord.xy)-.5)*.008;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));bg.position.z=-6;sc.add(bg);
const L=new T.DirectionalLight('#fff',2.4);L.position.set(-4,6,6);const L2=new T.DirectionalLight('#9fc4ff',2.5);L2.position.set(5,-2,-3);sc.add(L,L2);
const esf=[[-1.85,2.95,-1.3,.72,0],[1.95,1.75,-1.5,.42,0],[1.95,.75,-1.4,.82,1],[-2.0,1.2,-1.8,.46,1],[-1.95,-.35,-1.4,.78,2],[1.9,-.75,-1.7,.44,2],[2.05,-2.35,-1.5,.62,1],[-2.0,-2.2,-1.7,.42,0],[.3,2.2,-2,.5,0],[-.4,1.1,-2,.5,1],[.5,-.05,-2,.5,2]].map(([x,y,z,r,k])=>{const s=new T.Mesh(new T.SphereGeometry(r,80,56),new T.MeshPhysicalMaterial({color:SV[k].o,roughness:.17,clearcoat:1,emissive:SV[k].o,emissiveIntensity:.18}));s.userData={x,y,z};sc.add(s);return s});
const forma=(w,h,q)=>{const f=new T.Shape(),a=w/2,b=h/2;f.moveTo(-a+q,-b);f.lineTo(a-q,-b);f.absarc(a-q,-b+q,q,-Math.PI/2,0);f.lineTo(a,b-q);f.absarc(a-q,b-q,q,0,Math.PI/2);f.lineTo(-a+q,b);f.absarc(-a+q,b-q,q,Math.PI/2,Math.PI);f.lineTo(-a,-b+q);f.absarc(-a+q,-b+q,q,Math.PI,Math.PI*1.5);return f};
function placa(w,h,q,tinte,op={}){const g=new T.Group(),e=new T.ExtrudeGeometry(forma(w-.1,h-.1,q-.05),{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:8,curveSegments:28});e.translate(0,0,-.08);g.add(new T.Mesh(e,new T.MeshPhysicalMaterial({color:'#fff',transmission:1,roughness:.38,thickness:.8,ior:1.42,clearcoat:1,clearcoatRoughness:.06,attenuationColor:tinte,attenuationDistance:2.4,envMapIntensity:.8,...op})));
 const c=document.createElement('canvas');c.width=w*400;c.height=h*400;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false}));m.position.z=.136;g.add(m);sc.add(g);
 const x=c.getContext('2d'),X=c.width,Y=c.height,Q=q*400-14;return{g,t,x,X,Y,rr(){x.beginPath();x.roundRect(12,12,X-24,Y-24,Q)}}}
const B=SV.map(v=>placa(3.95,1,.3,v.c)),PT=placa(3.95,1.62,.36,'#dfe9ff');
const mas=[0,1].map(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(128,128,120,0,7);x.fill();x.fillStyle='#0b1c4a';x.beginPath();x.roundRect(58,112,140,32,16);x.roundRect(112,58,32,140,16);x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.42,.42),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false}));m.renderOrder=9;sc.add(m);return m});
const YB=[2.34,1.23,.12],TP=[.5,1,1.5],TX=2,TA=2.7,TQ=3;
const borde=(b,k=1)=>{const g=b.x.createLinearGradient(0,0,b.X,b.Y);g.addColorStop(0,`rgba(255,255,255,${.95*k})`);g.addColorStop(.4,`rgba(255,255,255,${.2*k})`);g.addColorStop(1,`rgba(255,255,255,${.7*k})`);b.x.strokeStyle=g;b.x.lineWidth=6;b.rr();b.x.stroke()};
const brillo=(b,u,a)=>{if(u<=0||u>=1)return;const x=b.x;x.save();b.rr();x.clip();const k=-700+u*(b.X+1400),q=x.createLinearGradient(k,0,k+520,180);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,`rgba(255,255,255,${a})`);q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,b.X,b.Y);x.restore()};
const fu=(x,w,s,l=0)=>{x.font=`${w} ${s}px P`;x.letterSpacing=l+'px'};
function barra(b,v,i,t){const x=b.x;x.clearRect(0,0,b.X,b.Y);const g=x.createLinearGradient(0,0,b.X,0);x.fillStyle='rgba(4,6,22,.40)';b.rr();x.fill();g.addColorStop(0,v.o+'b8');g.addColorStop(1,v.o+'38');x.fillStyle=g;b.rr();x.fill();borde(b);
 x.fillStyle='#fff';x.shadowColor='rgba(0,0,20,.5)';x.shadowBlur=26;x.textAlign='left';fu(x,800,i==2?164:186,-6);x.fillText(v.n,80,212);fu(x,500,68);x.fillText(v.s,86,316);x.shadowBlur=0;
 const q=back((t-TP[i])/.35);if(t>TP[i]){x.save();x.translate(1388,200);x.scale(q,q);x.textAlign='center';x.fillStyle='rgba(255,255,255,.2)';x.beginPath();x.roundRect(-128,-80,256,160,50);x.fill();x.fillStyle='#fff';fu(x,800,100,-3);x.fillText('Q'+v.p,0,36);x.restore()}
 brillo(b,(t-TP[i]+.1)/.7,.45);brillo(b,(t-5.2-i*.15)/.8,.4);b.t.needsUpdate=true}
function total(t){const b=PT,x=b.x;x.clearRect(0,0,b.X,b.Y);x.fillStyle='rgba(255,255,255,.90)';b.rr();x.fill();borde(b);const N='#0b1c4a';x.fillStyle=N;
 x.textAlign='left';const s=t<TQ?1:0;
 if(t<TQ){const n=Math.round(SUMA*out((t-TX-.1)/.4));x.textAlign='center';fu(x,700,84);x.fillText('Por separado',b.X/2,140);fu(x,800,400,-18);x.fillText('Q'+n,b.X/2,520);const k=out((t-TA)/.25);if(k>0){const w=x.measureText('Q'+SUMA).width+70;x.strokeStyle='#e01020';x.lineWidth=34;x.lineCap='round';x.beginPath();x.moveTo(b.X/2-w/2,440);x.lineTo(b.X/2-w/2+w*k,440-90*k);x.stroke()}}
 else{const q=back((t-TQ)/.4);x.save();x.translate(455,345);const z=1.5-.5*q;x.scale(z,z);x.globalAlpha=cl(q*2);x.textAlign='center';fu(x,800,440,-24);x.fillText('Q'+TOTAL,0,155);x.restore();
  const a=out((t-TQ-.25)/.4);x.globalAlpha=a;x.textAlign='center';fu(x,700,92);x.fillText('al mes',1190,515);fu(x,700,58);x.fillStyle='#4a5878';const T1='Por separado Q'+SUMA,wx=1190,w=x.measureText(T1).width,w2=x.measureText('Q'+SUMA).width;x.fillText(T1,wx,150);x.strokeStyle='#e01020';x.lineWidth=9;x.beginPath();x.moveTo(wx+w/2-w2-6,130);x.lineTo(wx+w/2+6,130);x.stroke();x.globalAlpha=1;
  const p=back((t-TQ-.5)/.4);if(t>TQ+.5){x.save();x.translate(1190,300);x.scale(p,p);x.fillStyle='#e01020';x.beginPath();x.roundRect(-270,-88,540,176,88);x.fill();x.fillStyle='#fff';fu(x,800,88,-2);x.fillText('Ahorre Q'+(SUMA-TOTAL),0,31);x.restore()}}
 brillo(b,(t-TQ)/.7,.9);b.t.needsUpdate=true}
window.escena=t=>{const w=t*2*Math.PI/DUR;U.t.value=t;const f=t>TQ?Math.exp(-(t-TQ)*3.2):0;U.f.value=f*1.3;
 const sh=t>TQ&&t<TQ+.4?(1-(t-TQ)/.4)**2*.05:0;cam.position.set(sh*Math.sin(t*95),sh*Math.cos(t*83),13.05-.2*Math.sin(w/2));cam.lookAt(sh*.5*Math.sin(t*95),0,0);
 B.forEach((b,i)=>{const e=out((t+.25-i*.06)/.9),d=i%2?1:-1,h=t>TP[i]?Math.exp(-(t-TP[i])*7):0;b.g.position.set((1-e)*d*.5,YB[i]+.025*Math.sin(w*2+i),h*.35);b.g.rotation.set(.03*Math.cos(w+i),d*(1-e)*.6+.07*Math.sin(w+i*.8),0);barra(b,SV[i],i,t)});
 mas.forEach((m,i)=>{const q=t>TP[i+1]-.2?back((t-TP[i+1]+.2)/.35):0;m.position.set(.82,(YB[i]+YB[i+1])/2,.45);m.scale.setScalar(Math.max(.001,q));m.rotation.z=(1-q)*-2;m.visible=q>0});
 const e=back((t-TX+.1)/.5);PT.g.visible=t>TX-.1;PT.g.position.set(0,-1.27-(1-e)*2.6,.1+f*.5);PT.g.rotation.set((1-e)*-.7+.03*Math.cos(w),.06*Math.sin(w+2),0);if(PT.g.visible)total(t);
 esf.forEach((s,i)=>{const u=s.userData;s.position.set(u.x+.18*Math.sin(w+i*1.7),u.y+.2*Math.cos(w+i*2.1),u.z)});
 const c=document.querySelector('#cta'),q=out((t-4)/.45);c.style.opacity=q;c.style.transform=`translateY(${(1-q)*70}px) scale(${1+(t>5?.025*Math.max(0,Math.sin((t-5)*Math.PI*2)):0)})`;R.render(sc,cam)};
