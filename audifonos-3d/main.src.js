// Compilar: npx esbuild main.src.js --bundle --minify --loader:.png=dataurl --outfile=audifonos.js
import {T,estudio,io,mix,cl} from './comun.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import ewtto from './ewtto.src.js';import estuche from './hora-estuche.src.js';import diadema from './hora-diadema.src.js';
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;(document.querySelector('#v')||document.body).prepend(R.domElement);
const sc=new T.Scene();sc.environment=new T.PMREMGenerator(R).fromScene(estudio(),.015).texture;
const lz=new T.DirectionalLight('#fff',1.5);lz.position.set(-4,9,8);lz.castShadow=true;lz.shadow.mapSize.set(2048,2048);Object.assign(lz.shadow.camera,{left:-5,right:5,top:6,bottom:-5,near:1,far:30});lz.shadow.radius=7;lz.shadow.normalBias=.04;sc.add(lz);
const cv=document.createElement('canvas');cv.width=cv.height=256;{const x=cv.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.35,'rgba(0,0,0,.36)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}
const M=[ewtto,estuche,diadema].map((f,i)=>{const m=f(),g=new T.Group();g.add(m.modelo);m.g=g;sc.add(g);m.luz=[[1.75,.98],[1.5,1.15],[2.6,1.5]][i];
 m.modelo.traverse(o=>{if(o.isMesh){o.receiveShadow=!o.userData.plano;o.castShadow=!o.userData.plano}});
 const s=new T.Mesh(new T.PlaneGeometry([7.4,7,6.4][i],[4,4.2,4.6][i]),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.y=m.piso;g.add(s);return m});
const cam=new T.PerspectiveCamera(26,1,.1,100);let n=0,fz=1;
const usa=i=>{n=i;M.forEach((m,j)=>m.g.visible=j==i);lz.intensity=M[i].luz[0];sc.environmentIntensity=M[i].luz[1]};
const mira=(ry,el)=>{const m=M[n],d=m.dist*fz;m.g.rotation.y=ry;cam.position.set(0,m.centro+d*Math.sin(el),d*Math.cos(el));cam.lookAt(0,m.centro,0)};
window.tam=(w,h)=>{R.setPixelRatio(window.FIJO?1:Math.min(2,devicePixelRatio));R.setSize(w,h);cam.aspect=w/h;fz=Math.max(1,.62/cam.aspect);cam.updateProjectionMatrix()};
window.vista=(i,ry,el,a=1,f=1)=>{usa(i);M[i].pose(a,f);mira(ry,el);R.render(sc,cam)};
// video: 7 s por modelo
window.seek=t=>{const i=Math.min(2,Math.floor(t/7)),u=t-i*7;usa(i);M[i].pose(io((u-.4)/.8),io((u-.9)/.9),u);mira(mix(-.5,-.3,u/7)+io((u-1.5)/4.9)*Math.PI*2+(i==2?.95:0),mix(.24,.12,io(u/2)));R.render(sc,cam);return i};
if(window.VISOR){usa(0);tam(innerWidth,innerHeight);const o=new OrbitControls(cam,R.domElement);o.enableDamping=true;o.enablePan=false;o.minDistance=8;o.maxDistance=34;o.autoRotate=true;o.autoRotateSpeed=1.6;o.addEventListener('start',()=>o.autoRotate=false);
 const B=[...document.querySelectorAll('nav button')],ab=document.querySelector('#ab');let k=1,v=1;const pon=i=>{usa(i);mira(0,.16);if(i==2)cam.position.applyAxisAngle(new T.Vector3(0,1,0),-.75);o.target.set(0,M[i].centro,0);B.forEach((b,j)=>b.setAttribute('aria-pressed',j==i));ab.style.visibility=i==2?'hidden':'visible'};B.forEach((b,i)=>b.onclick=()=>pon(i));pon(0);
 ab.onclick=()=>{k=1-k;ab.textContent=k?'Cerrar estuche':'Abrir estuche'};onresize=()=>tam(innerWidth,innerHeight);const z=performance.now();let u=z;R.setAnimationLoop(q=>{v+=Math.sign(k-v)*Math.min(Math.abs(k-v),(q-u)/1500);u=q;M[n].pose(io(cl(v*2)),io(cl(v*2-1)),(q-z)/1000);o.update();R.render(sc,cam)})}
