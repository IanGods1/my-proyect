// Compilar: npx esbuild escena.src.js --bundle --minify --loader:.png=dataurl --outfile=escena.js  (usa los modelos de ../audifonos-3d)
import {T,io,mix,cl,ss} from '../audifonos-3d/comun.js';
import ewtto from '../audifonos-3d/ewtto.src.js';import estuche from '../audifonos-3d/hora-estuche.src.js';import diadema from '../audifonos-3d/hora-diadema.src.js';
const W=1080,H=1920,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H);R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.autoClear=false;
const sc=new T.Scene();
// estudio oscuro con tiras de luz: al girar el entorno, los reflejos recorren el producto
{const e=new T.Scene();e.background=new T.Color('#0a0b0d');const b=(w,h,x,y,z,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};b(2.2,13,-8,2,4,7);b(1.4,12,8,1,5,5);b(11,2.4,0,10,2,5);b(2,12,-7,0,-7,6);b(2,12,7,1,-7,6);b(1,9,1.5,3,11,1.6);sc.environment=new T.PMREMGenerator(R).fromScene(e,.012).texture}
const key=new T.DirectionalLight('#fff',1);key.position.set(-4,9,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:8,bottom:-3,near:1,far:30});key.shadow.radius=6;key.shadow.normalBias=.04;
const rA=new T.DirectionalLight('#fff',3),rB=new T.DirectionalLight('#fff',3);rA.position.set(-7,3,-5);rB.position.set(7,4,-5);sc.add(key,rA,rB);
const M=[ewtto,estuche,diadema].map(f=>{const m=f(),g=new T.Group(),q=new T.Group();q.add(m.modelo);m.modelo.position.y=-m.piso;g.add(q);m.g=g;m.q=q;sc.add(g);m.modelo.traverse(o=>{if(o.isMesh){o.receiveShadow=o.castShadow=!o.userData.plano}});return m});
const cam=new T.PerspectiveCamera(26,W/H,.1,100),RT=new T.WebGLRenderTarget(W/2,H/2,{type:T.HalfFloatType,samples:4});
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.ShaderMaterial({uniforms:{m:{value:RT.texture},h:{value:.3},k:{value:.4}},transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D m;uniform float h,k;varying vec2 u;void main(){float d=max(0.,h-u.y);vec4 c=vec4(0.);float s=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){float w=exp(-float(i*i+j*j)*.18);c+=w*texture2D(m,u+vec2(float(i),float(j)*.6)*(.0008+d*.022));s+=w;}c/=s;float f=k*exp(-d*9.);gl_FragColor=vec4(c.rgb,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb*c.a*f,c.a*f);}`});qs.add(new T.Mesh(new T.PlaneGeometry(2,2),qm));
export const T0=[2,5,8],TF=10.5,DUR=14;Object.assign(window,{T0,TF,DUR});
const out=x=>1-(1-cl(x))**4,inn=x=>cl(x)**3,back=x=>{x=cl(x);return 1+2.2*(x-1)**3+1.2*(x-1)**2},COL=[['#ff5a1f','#ffb08a'],['#2fa4ff','#9fe0ff'],['#7a4dff','#ff6ad5']],c1=new T.Color(),c2=new T.Color();
function luz(i,k,e,x){c1.set(COL[i][0]);c2.set(COL[i][1]);rA.color.copy(c1);rB.color.copy(c2);key.intensity=k;sc.environmentIntensity=e;rA.intensity=rB.intensity=x}
function cuadro(t){const v=[0,0,0];let cx=0,cy=2.4,cz=20,ty=2.4,exp=1;
 const seg=t<T0[0]?-1:t<T0[1]?0:t<T0[2]?1:t<TF?2:3,fin=seg==3,u=fin?t-TF:seg<0?t:t-T0[seg];
 M.forEach((m,i)=>{m.g.visible=false;m.g.scale.setScalar(1);m.g.position.set(0,0,0);m.g.rotation.set(0,0,0)});
 if(seg<0){// macro en penumbra: la luz dibuja la diadema
  const m=M[2],k=out(u/2.1);m.g.visible=true;m.g.rotation.y=mix(-1.25,-.62,k)+inn((u-1.72)/.28)*1.8;m.g.position.x=-inn((u-1.72)/.28)*8;cz=mix(9.6,21,k);cy=mix(1.8,2.6,k);ty=mix(1.3,1.55,k);luz(2,mix(.05,.5,ss(.2,1.4,u)),mix(.15,.95,ss(0,1.3,u)),mix(1,4,ss(.1,1,u)));sc.environmentRotation.y=mix(-2.2,.5,out(u/1.9))}
 else if(!fin){const m=M[seg],a=out(u/.55),L=(seg==2?TF:T0[seg+1])-T0[seg],s=inn((u-L+.24)/.24);m.g.visible=true;m.g.position.x=(1-a)*6.5-s*8;
  if(seg<2){m.pose(io((u-.42)/.45),(seg?.80:.86)*back((u-.72)/.62),t);m.g.rotation.y=mix(1.7,-.42,a)+u*.27+s*1.5;cz=mix(20.5,seg?25.6:24.6,io((u-.35)/.8))-u*.25;cy=mix(5,4.3,io(u/1.4));ty=mix(1.9,2.95,io((u-.35)/.8));seg?luz(1,.7,1.15,4.2):luz(0,1.15,.72,1.9)}
  else{m.g.rotation.y=mix(1.6,-.95,a)+u*.36+s*1.5;m.g.rotation.z=.05*Math.sin(u*1.4);cz=mix(14.5,22.6,io((u-.4)/.7));cy=mix(1.6,3.4,io((u-.4)/.7));ty=mix(1.7,2.6,io((u-.4)/.7));luz(2,.75,1.1,4.5)}
  sc.environmentRotation.y=mix(-1.6,.55,out(u/1.5))+u*.09}
 else{const X=[[-1.17,1.7,.43,.30],[1.17,1.7,.43,-.30],[0,-1.1,.84,-.5]];M.forEach((m,i)=>{const[x,z,e,r]=X[i],w=i==2?out(u/.55):back((u-.12-i*.12)/.55);m.g.visible=i==2||u>.12+i*.12;m.g.scale.setScalar(e*(i==2?1:mix(.6,1,w)));m.g.position.set(i==2?(1-w)*8:x*mix(3.2,1,w),i==2?1.0:0,z);m.g.rotation.y=r+(1-w)*(i==0?-2:2)+(i==2?u*.16:Math.sin(u*.9+i)*.09);if(i<2)m.pose(1,back((u-.5-i*.12)/.6),t)});cz=mix(23.6,22.4,out(u/3.5));cy=4.4;ty=2.35;luz(1,.7,.8,2.6);rA.color.set('#ff6a2b');sc.environmentRotation.y=mix(-1.4,.7,io(u/2.6))}
 cam.position.set(cx,cy,cz);cam.lookAt(0,ty,0);cam.updateMatrixWorld();
 M[0].g.traverse(o=>{if(o.isMesh)o.material.envMapIntensity=1});
 // reflejo en el piso
 const p=new T.Vector3(0,0,0).project(cam);qm.uniforms.h.value=p.y*.5+.5;qm.uniforms.k.value=seg==0?.30:.55;const y=M.map(m=>m.g.position.y);M.forEach(m=>{m.g.scale.y*=-1;m.g.position.y*=-1});const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;R.setRenderTarget(RT);R.setClearColor(0,0);R.clear();R.render(sc,cam);R.setRenderTarget(null);R.toneMapping=tm;M.forEach((m,i)=>{m.g.scale.y*=-1;m.g.position.y=y[i]});
 R.clear();R.render(qs,qc);R.render(sc,cam);return qm.uniforms.h.value}
const cv=document.querySelector('#p'),x=cv.getContext('2d');
window.escena=t=>{const rap=[2,5,8,10.5].some(v=>t>v-.26&&t<v+.36),n=rap?([2,5,8,10.5].some(v=>Math.abs(t-v)<.17)?14:6):1;let h;x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';x.globalAlpha=1/n;const lado=[2,5,8,10.5].find(v=>t>=v-.27&&t<v+.37);for(let i=0;i<n;i++){let q=t+(i/n-.5)*.03;if(lado!==undefined)q=t<lado?Math.min(q,lado-.0005):Math.max(q,lado);h=cuadro(q);x.drawImage(R.domElement,0,0)}return h};
