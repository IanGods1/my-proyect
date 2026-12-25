// Compilar: npx esbuild escena.src.js --bundle --minify --outfile=escena.js
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(1080,1920);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;document.querySelector('#v').appendChild(R.domElement);
const cl=x=>Math.min(1,Math.max(0,x)),io=x=>{x=cl(x);return x<.5?4*x**3:1-(-2*x+2)**3/2},out=x=>1-(1-cl(x))**4,back=x=>{x=cl(x);return 1+2.4*(x-1)**3+1.4*(x-1)**2},mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const sc=new T.Scene();sc.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.02).texture;sc.environmentIntensity=.7;
const cam=new T.PerspectiveCamera(30,1080/1920,.1,50);cam.position.z=11;
for(const[c,i,...p]of[['#fff',3,-4,5,5],['#ffe2a8',3.5,5,2,-2],['#9db8ff',3,-5,-1,-2]]){const l=new T.DirectionalLight(c,i);l.position.set(...p);sc.add(l)}
const forma=(w,h,q,f=new T.Shape())=>{const a=w/2,b=h/2;f.moveTo(-a+q,-b);f.lineTo(a-q,-b);f.absarc(a-q,-b+q,q,-Math.PI/2,0);f.lineTo(a,b-q);f.absarc(a-q,b-q,q,0,Math.PI/2);f.lineTo(-a+q,b);f.absarc(-a+q,b-q,q,Math.PI/2,Math.PI);f.lineTo(-a,-b+q);f.absarc(-a+q,-b+q,q,Math.PI,Math.PI*1.5);return f};
const ext=(s,d,b=0)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:5,curveSegments:24});g.translate(0,0,-d/2);return g};
const aro=(w,h,q,e)=>{const s=forma(w,h,q);s.holes.push(forma(w-2*e,h-2*e,Math.max(.02,q-e),new T.Path()));return s};
const TEMAS=[['#0a1a6e','#2f7bff','#7fe0ff'],['#2b0a5e','#9a3dff','#ff7ad9'],['#03402f','#10b981','#c8ff8a'],['#5a1204','#ff6a1f','#ffd56b']];
function fondo(tm,cut,w,h){const c=document.createElement('canvas');c.width=600;c.height=Math.round(600*h/w);const x=c.getContext('2d'),H=c.height;let g=x.createLinearGradient(0,0,600,H);g.addColorStop(0,tm[0]);g.addColorStop(1,'#05060c');x.fillStyle=g;x.fillRect(0,0,600,H);
 for(let i=0;i<7;i++){x.save();x.translate(300,H*.72);x.rotate(-.5+i*.11);g=x.createLinearGradient(-500,0,500,0);g.addColorStop(0,tm[1]);g.addColorStop(1,tm[2]);x.globalAlpha=.24+.05*i;x.fillStyle=g;x.beginPath();x.ellipse(-40+i*34,60-i*30,520-i*46,250-i*24,0,0,7);x.fill();x.restore()}
 x.fillStyle='#fff';x.textAlign='center';x.font='500 40px P';x.fillText('Listo para proteger',300,H*.17);x.font='700 168px P';x.fillText('10:10',300,H*.17+160);
 x.fillStyle='#000';x.beginPath();if(cut==0)x.roundRect(215,30,170,48,24);else if(cut==1)x.roundRect(180,-40,240,92,34);else if(cut==2)x.arc(300,54,22,0,7);else x.arc(80,58,22,0,7);x.fill();
 x.globalCompositeOperation='destination-in';x.beginPath();x.roundRect(0,0,600,H,cut==2?46:72);x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const vidM=(o={})=>new T.MeshPhysicalMaterial({color:'#dff1ff',transparent:true,opacity:.075,roughness:.04,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.6,depthWrite:false,side:T.DoubleSide,...o});
const brM=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false});
function tel(w,h,q,cut,tms){const g=new T.Group(),met=new T.MeshPhysicalMaterial({color:'#3a3d45',metalness:1,roughness:.28});g.add(new T.Mesh(ext(forma(w-.08,h-.08,q-.04),.1,.04),met));
 const f=new T.Mesh(ext(forma(w-.05,h-.05,q-.03),.01),new T.MeshPhysicalMaterial({color:'#000',roughness:.12,clearcoat:1}));f.position.z=.092;g.add(f);
 const mp=tms.map(t=>fondo(t,cut,w-.13,h-.13)),m=new T.MeshBasicMaterial({map:mp[0],transparent:true,toneMapped:false}),p=new T.Mesh(new T.PlaneGeometry(w-.13,h-.13),m);p.position.z=.1;g.add(p);
 const b=new T.Mesh(ext(forma(.62,.62,.18),.06,.02),met);b.position.set(-w/2+.42,h/2-.42,-.12);g.add(b);for(const[X,Y]of[[-.14,.14],[.14,-.14],[-.14,-.14]]){const l=new T.Mesh(new T.CylinderGeometry(.11,.11,.05,32),new T.MeshPhysicalMaterial({color:'#050608',roughness:.05,clearcoat:1}));l.rotation.x=Math.PI/2;l.position.set(b.position.x+X,b.position.y+Y,-.18);g.add(l)}
 g.userData={m,mp};sc.add(g);return g}
function lamina(w,h,q,e,cb,ob,negro){const g=new T.Group();g.add(new T.Mesh(ext(forma(w-.03,h-.03,q),.018,.015),vidM()));const b=new T.Mesh(ext(aro(w,h,q,e),.05),brM(cb,ob));g.add(b);if(negro){const n=new T.Mesh(new T.ShapeGeometry(aro(w-.02,h-.02,q,.075),24),new T.MeshPhysicalMaterial({color:'#000',roughness:.1,clearcoat:1,side:T.DoubleSide}));n.position.z=.028;g.add(n)}return g}
const W=1.6,H=3.3,Q=.25,M=tel(W,H,Q,0,TEMAS);
const G9=lamina(W-.01,H-.01,Q,.012,'#fff',.95,true),GP=lamina(W-.06,H-.06,Q-.02,.012,'#cbb8ff',.8),GN=lamina(W-.08,H-.08,Q-.03,.014,'#e6fff6',.9);GP.children[0].material.color.set('#30283f');GP.children[0].material.opacity=.2;
const hg=new T.PlaneGeometry(W-.08,H-.08,24,140),h0=hg.attributes.position.array.slice(),HG=new T.Group();{const c=document.createElement('canvas');c.width=400;c.height=824;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.roundRect(0,0,400,824,56);x.fill();x.fillStyle='#8a8a8a';x.beginPath();x.roundRect(6,6,388,812,50);x.fill();const a=new T.CanvasTexture(c);HG.add(new T.Mesh(hg,vidM({color:'#bfe4ff',opacity:.3,alphaMap:a,iridescence:1,iridescenceIOR:1.5,roughness:.1,emissive:'#5fb4ff',emissiveIntensity:.22})))}
const capas=[G9,GP,GN,HG];capas.forEach(c=>M.add(c));
function curva(a){const p=hg.attributes.position.array,h=H-.08,r=.55;for(let i=0;i<p.length;i+=3){const s=h0[i+1]+h/2,d=s-a*h;if(d<=0){p[i+1]=h0[i+1];p[i+2]=0}else{const t=Math.min(d/r,1.9),x=Math.max(0,d-1.9*r);p[i+1]=a*h-h/2+r*Math.sin(t)+x*Math.cos(1.9);p[i+2]=r*(1-Math.cos(t))+x*Math.sin(1.9)}}hg.attributes.position.needsUpdate=true;hg.computeVertexNormals()}
const bU={u:{value:-1},k:{value:1}},br=new T.Mesh(new T.ShapeGeometry(forma(W-.06,H-.06,Q-.03),24),new T.ShaderMaterial({uniforms:bU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;uniform float u,k;void main(){float d=p.x+p.y*.45-u;float a=exp(-d*d*30.)*.55+exp(-(d+.35)*(d+.35)*260.)*.35;gl_FragColor=vec4(vec3(1.),a*k);}'}));br.position.z=.17;M.add(br);
const otros=[[1.5,3.3,.12,2,1],[1.6,3.2,.24,1,2],[1.52,3.25,.17,3,3]].map(([w,h,q,c,t])=>{const g=tel(w,h,q,c,[TEMAS[t]]),l=lamina(w-.05,h-.05,q,.013,'#fff',.85);g.add(l);g.userData.l=l;return g});
const T0=[1.5,3,4.5,6],TF=7.5,CAE=.62;window.TIPOS=T0;window.TFIN=TF;
window.escena=t=>{let n=-1;T0.forEach((v,i)=>{if(t>=v-.02)n=i});const fin=io((t-TF+.1)/.7),L=n<0?0:t-T0[n];
 let g=0;[...T0].forEach(v=>g+=io((t-v+.24)/.5));g+=fin>0?io((t-TF+.24)/.6):0;
 let ry=-.42+.1*Math.sin(t*1.3),rx=-.16;const pv=n==1?ss(.55,.85,L)-ss(1.02,1.24,L):0;if(n==1){ry=mix(ry,-.05,ss(.1,.4,L))-pv*.88}if(n==3){ry=mix(ry,-.62,ss(.1,.4,L)*(1-ss(1.0,1.25,L)));}
 M.rotation.set(mix(rx,-.04,fin),mix(ry,.2,fin)+g*Math.PI*2,0);const im=n>=0?Math.exp(-Math.max(0,L-CAE)*9)*(L>CAE):0;
 M.position.set(mix(0,-.44,fin),mix(-.22+.03*Math.sin(t*2),.12,fin),mix(-im*.18,.35,fin));M.scale.setScalar(mix(mix(1,1.1,out(t/1)),.60,fin));
 const tm=Math.max(0,fin>.35?0:n);M.userData.m.map=M.userData.mp[tm];
 const ang=Math.abs(ry),osc=n==1&&L>.3&&fin<.05?1-.965*ss(.3,.62,ang)*ss(.45,.55,L):1;M.userData.m.color.setScalar(osc);
 capas.forEach((c,i)=>{c.visible=fin>.35?i==0:i==n&&L>.02;const e=i==3?1:1-(1-cl((L-.12)/(CAE-.12)))**1;const y=fin>.35?.13:i==3?.125:.13+1.6*(1-e*e);c.position.set(0,0,y);c.rotation.set(0,0,0);if(i==2&&fin<=.35)c.rotation.x=(1-out((L-.05)/.55))*1.6;if(i==0&&fin<=.35)c.rotation.z=(1-out((L-.05)/.55))*.35});
 if(n==3)curva(fin>0?1:mix(.04,1,io((L-.2)/.95)));
 const g0=n<0?(t-.35)/.9:n==3?(L-1.05)/.45:n==1?-1:(L-CAE)/.6,gl=fin>.9?(t-8.6)/.8:g0;bU.u.value=mix(-2.2,2.2,cl(gl));bU.k.value=gl>0&&gl<1?1:0;
 otros.forEach((o,i)=>{const e=back((t-TF-.12-i*.1)/.6),p=[[.44,.12,.35,-.2],[-1.12,.2,-.5,.42],[1.12,.2,-.5,-.42]][i];o.visible=t>TF+.1;o.position.set(p[0],mix(-3.4,p[1],e),p[2]);o.rotation.set(-.04,p[3]+(1-e)*1.4+.05*Math.sin(t*2+i),0);o.scale.setScalar(.6);o.userData.l.position.z=.13+1.1*(1-out((t-TF-.55-i*.1)/.45));o.userData.l.visible=t>TF+.4});
 R.render(sc,cam)};
