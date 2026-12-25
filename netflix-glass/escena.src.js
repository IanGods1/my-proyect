// Tarjeta de vidrio 3D. Compilar: npx esbuild escena.src.js --bundle --minify --outfile=escena.js
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const W=1080,H=1920,R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;document.querySelector('#v').appendChild(R.domElement);
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;
const cl=x=>Math.min(1,Math.max(0,x)),out=x=>1-Math.pow(1-cl(x),4),back=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2};
const sc=new T.Scene();sc.environment=env;sc.environmentIntensity=.55;const cam=new T.PerspectiveCamera(34,W/H,.1,60);
const U={t:{value:0},f:{value:0}};
const bg=new T.Mesh(new T.PlaneGeometry(16,24),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 p;uniform float t,f;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
void main(){vec2 a=p-vec2(-2.2+.7*sin(t*1.25664),3.2),b=p-vec2(2.4-.7*sin(t*1.25664),-3.4);vec3 c=vec3(.012,.002,.006);c+=vec3(.62,.012,.03)*exp(-dot(a,a)/9.)*(1.+f);c+=vec3(.42,.008,.03)*exp(-dot(b,b)/11.)*(1.+f);c+=(h(gl_FragCoord.xy)-.5)*.008;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));bg.position.z=-6;sc.add(bg);
const rojo=new T.MeshPhysicalMaterial({color:'#e01020',roughness:.18,clearcoat:1,emissive:'#5a0008',emissiveIntensity:.5}),nac=new T.MeshPhysicalMaterial({color:'#ff5a4a',roughness:.15,clearcoat:1,emissive:'#701008',emissiveIntensity:.4});
const esf=[[-1.75,2.35,-1.6,.95,rojo],[1.95,-1.55,-1.5,1.0,rojo],[1.75,2.75,-2.2,.5,nac],[-2.05,-1.75,-1.9,.55,nac],[.2,.3,-2.6,.8,rojo]].map(([x,y,z,r,m])=>{const s=new T.Mesh(new T.SphereGeometry(r,96,64),m);s.userData={x,y,z};sc.add(s);return s});
const anillo=new T.Mesh(new T.TorusGeometry(2.0,.15,40,160),rojo);anillo.position.z=-2.9;sc.add(anillo);
const L=new T.DirectionalLight('#fff',2.4);L.position.set(-4,6,6);const L2=new T.DirectionalLight('#ff8a80',3);L2.position.set(5,-2,-3);sc.add(L,L2);
const forma=(w,h,q)=>{const f=new T.Shape(),a=w/2,b=h/2;f.moveTo(-a+q,-b);f.lineTo(a-q,-b);f.absarc(a-q,-b+q,q,-Math.PI/2,0);f.lineTo(a,b-q);f.absarc(a-q,b-q,q,0,Math.PI/2);f.lineTo(-a+q,b);f.absarc(-a+q,b-q,q,Math.PI/2,Math.PI);f.lineTo(-a,-b+q);f.absarc(-a+q,-b+q,q,Math.PI,Math.PI*1.5);return f};
const placa=new T.ExtrudeGeometry(forma(3.8,4.9,.36),{depth:.2,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:8,curveSegments:32});placa.translate(0,0,-.1);
const card=new T.Group();sc.add(card);
const vid=new T.Mesh(placa,new T.MeshPhysicalMaterial({color:'#ffd9d9',transmission:1,roughness:.40,thickness:.9,ior:1.42,clearcoat:1,clearcoatRoughness:.06,attenuationColor:'#ff5a60',attenuationDistance:3.2,specularIntensity:1,iridescence:.25,envMapIntensity:.8}));card.add(vid);
const cv=document.createElement('canvas');cv.width=1560;cv.height=2000;const x=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
const cara=new T.Mesh(new T.PlaneGeometry(3.9,5),new T.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false,depthWrite:false}));cara.position.z=.156;card.add(cara);
const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
const PIN=[.55,.8,1.05,1.3],AB=1.6;
function dibuja(t){x.clearRect(0,0,1560,2000);x.globalAlpha=1;
 let g=x.createLinearGradient(0,0,1560,2000);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,'rgba(255,255,255,.18)');g.addColorStop(.7,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,.7)');x.strokeStyle=g;x.lineWidth=7;rr(14,14,1532,1972,156);x.stroke();
 g=x.createLinearGradient(0,0,0,2000);g.addColorStop(0,'rgba(40,0,6,.10)');g.addColorStop(1,'rgba(40,0,6,.42)');x.fillStyle=g;rr(14,14,1532,1972,156);x.fill();
 x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#fff';x.shadowColor='rgba(40,0,5,.55)';x.shadowBlur=34;x.font='800 330px P';x.letterSpacing='-11px';x.fillText('Netflix',780,385);x.letterSpacing='0px';x.font='700 92px P';x.fillText('Perfil privado con PIN',780,535);x.shadowBlur=0;
 const ok=t>AB;for(let i=0;i<4;i++){const X=225+i*290,Y=640,on=t>PIN[i],q=on?back((t-PIN[i])/.25):0,b=ok?1+.10*Math.sin(cl((t-AB-i*.05)/.35)*Math.PI):1;x.save();x.translate(X+120,Y+120);x.scale(b,b);
  x.fillStyle=ok?'rgba(255,255,255,.95)':on?'rgba(255,255,255,.34)':'rgba(255,255,255,.14)';x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=5;rr(-120,-120,240,240,58);x.fill();x.stroke();if(q){x.fillStyle=ok?'#c40d1c':'#fff';x.beginPath();x.arc(0,0,42*q,0,7);x.fill()}x.restore()}
 const p=back((t-AB-.1)/.45);if(t>AB+.1){x.save();x.globalAlpha=cl(p*1.5);x.translate(780,1420);x.scale(.55+.45*p,.55+.45*p);x.shadowColor='rgba(40,0,5,.6)';x.shadowBlur=44;x.fillStyle='#fff';x.textAlign='left';x.font='800 500px P';x.letterSpacing='-26px';const w=x.measureText('Q50').width;x.font='700 116px P';x.letterSpacing='-2px';const w2=x.measureText('al mes').width,X=-(w+w2+26)/2;x.fillText('al mes',X+w+26,80);x.font='800 500px P';x.letterSpacing='-26px';x.fillText('Q50',X,80);x.restore()}
 const c=out((t-2.5)/.45);if(c>0){x.save();x.globalAlpha=c;const b=1+(t>3.2?.022*Math.max(0,Math.sin((t-3.2)*Math.PI*2)):0);x.translate(780,1772+(1-c)*110);x.scale(b,b);x.fillStyle='#fff';rr(-630,-100,1260,200,100);x.fill();x.fillStyle='#a80a18';x.textAlign='center';x.font='700 90px P';x.fillText('Responda a este estado',0,35);x.restore()}
 for(const s of[AB,3.5]){const u=(t-s)/.8;if(u>0&&u<1){x.save();rr(14,14,1532,1972,156);x.clip();const k=-700+u*3200;const q=x.createLinearGradient(k,0,k+620,260);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,1560,2000);x.restore()}}
 tx.needsUpdate=true}
window.escena=t=>{const w=t*2*Math.PI/5;U.t.value=t;const f=t>AB?Math.exp(-(t-AB)*3.5):0;U.f.value=f*1.1;
 cam.position.set(0,0,13-.35*Math.sin(w/2));cam.lookAt(0,0,0);
 const e=out(t/.9);card.position.y=.22+.05*Math.sin(w);card.rotation.set(.05*Math.cos(w)+(1-e)*.12,-.13*Math.cos(w)-(1-e)*.38,0);card.scale.setScalar(1+.035*f);
 esf.forEach((s,i)=>{const u=s.userData;s.position.set(u.x+.28*Math.sin(w+i*1.7),u.y+.32*Math.cos(w+i*2.1),u.z)});anillo.rotation.set(.9+.35*Math.sin(w),.5+.4*Math.cos(w),w/2);
 dibuja(t);R.render(sc,cam)};
