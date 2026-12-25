// Estudio 3D del anuncio (objetos propios, sin logos ajenos). Compilar: npx esbuild escena.src.js --bundle --minify --outfile=escena.js
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import LOGO from './logo3d.json';
const W=1080,H=1920,R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;
const rnd=n=>{const s=Math.sin(n*127.1+3.3)*43758.5453;return s-Math.floor(s)};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const S=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.42,...o});
const mesh=(g,m)=>{const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=true;return x};
const esc=()=>({s:null,g:new T.Group()});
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
{const{s,g}=esc('#c79bff');const gold=S('#f7c765',{metalness:1,roughness:.24,envMap:env,envMapIntensity:1.8}),dark=S('#17101f',{roughness:.35,clearcoat:.6});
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
 O.maiz=maiz;O.palomitas={s,g,f:t=>{g.rotation.set(.16,.25*Math.sin(t*.9)+t*.12,-.06);g.position.y=-.12;fl.forEach((q,i)=>{const p=((t*.55+i/7)%1),a=i*2.1+.4;q.position.set(Math.cos(a)*(.3+p*1.1),.9+3.4*p*(1-p)*1.15-p*.3,Math.sin(a)*(.3+p*.8));q.rotation.set(t*2+i,t*1.4,0);q.scale.setScalar(Math.min(1,p*9,(1-p)*7))})}}}

const DX=16,V=CFG.servicios,SETS=[{a:'#2467ff'},...V.map(v=>({a:v.a})),{a:'#2a5be0'},{a:'#2467ff'}],INI=[0,...V.map(v=>v.ini),CFG.planes,CFG.cierre];
const cl=x=>Math.min(1,Math.max(0,x)),out=x=>1-Math.pow(1-cl(x),4),io=x=>{x=cl(x);return x<.5?16*x**5:1-Math.pow(-2*x+2,5)/2},back=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2};
const sc=new T.Scene();sc.environment=env;sc.environmentIntensity=.7;const mundo=new T.Group(),extra=new T.Group();sc.add(mundo,extra);
const cam=new T.PerspectiveCamera(34,W/H,.1,80);
const key=new T.DirectionalLight('#fff',2.7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-4,right:4,top:5,bottom:-3});key.shadow.bias=-.0006;key.shadow.normalBias=.02;const rim=new T.DirectionalLight('#fff',4),rim2=new T.DirectionalLight('#fff',2.2);sc.add(key,key.target,rim,rim.target,rim2,rim2.target);
// piso y pared
const RT=new T.WebGLRenderTarget(540,960,{type:T.HalfFloatType,samples:4});
const U={rt:{value:RT.texture},cols:{value:SETS.map(s=>new T.Color(s.a))},som:{value:new T.Vector4(0,1,1,0)},flash:{value:0}};
const GL=`uniform sampler2D rt;uniform vec3 cols[7];uniform vec4 som;uniform float flash;varying vec3 wp;
vec3 colr(float x,out float d){float i=clamp(floor(x/16.+.5),0.,6.);d=x-i*16.;return cols[int(i)];}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}`;
const vs='varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const wall=new T.Mesh(new T.PlaneGeometry(180,44),new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:GL+`void main(){float d;vec3 c=colr(wp.x,d);float r=length(vec2(d,(wp.y-2.6)*.72));float g=exp(-r*r/18.);float e=smoothstep(8.,5.,abs(d));vec3 k=c*(.05+1.15*g*(1.+flash))*e+c*.012;k=mix(k,vec3(1.),.10*exp(-r*r/5.)*e);
 k+=(h(gl_FragCoord.xy)-.5)*.006;gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
}`}));wall.position.set(48,8,-7);
const piso=new T.Mesh(new T.PlaneGeometry(180,34),new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:GL+`void main(){float d;vec3 c=colr(wp.x,d);float e=smoothstep(8.,5.,abs(d));float r=length(vec2(d,(wp.z+.6)*.8));vec3 k=c*(.035+.60*exp(-r*r/13.))*e+c*.01;
 float lejos=smoothstep(-2.5,-7.,wp.z);k=mix(k,c*.27*exp(-d*d/18.)*e,lejos*.8);
 vec2 uv=gl_FragCoord.xy/vec2(1080.,1920.);vec3 s=vec3(0.);float w=0.;float sp=.0016+.0045*smoothstep(-1.,5.,wp.z);for(int i=0;i<21;i++){float a=float(i)*2.4,q=sqrt(float(i)/21.);vec2 o=vec2(cos(a),sin(a)*1.7)*q*sp*3.;s+=min(texture2D(rt,uv+o).rgb,vec3(1.6));w+=1.;}s/=w;
 float bl=exp(-pow((wp.x-som.x)/som.y,2.)-pow((wp.z-som.w)/(som.y*.75),2.));k*=1.-.8*som.z*bl;
 k+=s*.34*smoothstep(5.5,.2,wp.z);k+=(h(gl_FragCoord.xy)-.5)*.006;gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
}`}));piso.rotation.x=-Math.PI/2;piso.position.set(48,0,10);extra.add(wall,piso);
// luces de escenario
const haz=tex(256,512,(c,w,h)=>{for(let y=0;y<h;y++){const a=y/h,wd=(.05+.42*a)*w,g=c.createLinearGradient(w/2-wd,0,w/2+wd,0),k=Math.pow(1-a,1.3)*.62;g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${k})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(w/2-wd,y,wd*2,1)}});
const hz=[];SETS.forEach((s,i)=>{for(const k of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(4.6,13),new T.MeshBasicMaterial({map:haz,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,color:new T.Color(s.a).lerp(new T.Color('#fff'),.55)}));m.geometry=m.geometry.clone().translate(0,-6.5,0);m.position.set(i*DX+k*2.9,11.2,-4.6);m.userData={k,i};extra.add(m);hz.push(m)}});
// polvo desenfocado
const bk=tex(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,62);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.75,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const pv=[];for(let i=0;i<7*26;i++){const s=Math.floor(i/26),near=i%26<7,m=new T.Sprite(new T.SpriteMaterial({map:bk,transparent:true,opacity:near?.10:.34,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,color:new T.Color(SETS[s].a).lerp(new T.Color('#fff'),.6)}));const z=near?4+rnd(i)*3:-4+rnd(i)*5;m.scale.setScalar(near?.25+.4*rnd(i+5):.03+.06*rnd(i+5));m.userData={x:s*DX+(rnd(i+9)-.5)*(near?4:8),y:rnd(i+20)*7,z,s:rnd(i+30)};extra.add(m);pv.push(m)}
// nombres detras del objeto
const nom=V.map((v,i)=>{const t=tex(2048,640,(c,w,h)=>{let f=620;c.textAlign='center';c.textBaseline='alphabetic';do{f-=4;c.font=`800 ${f}px P`;c.letterSpacing=-f*.035+'px'}while(c.measureText(v.n).width>w-50);c.fillStyle='#fff';const fs=Math.min(f,470);c.font=`800 ${fs}px P`;c.letterSpacing=-fs*.035+'px';c.fillText(v.n,w/2,470)});const m=new T.Mesh(new T.PlaneGeometry(4.5,4.5*640/2048),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false}));extra.add(m);return m});
// objetos
const K=['claqueta','balon','carrete','palomitas'],HO={};K.forEach(k=>{const h=new T.Group();h.add(O[k].g);mundo.add(h);HO[k]=h});
const logo=new T.Group();{const m=S('#ffffff',{roughness:.22,clearcoat:1,clearcoatRoughness:.08,metalness:.05}),side=S('#2f6bff',{roughness:.25,metalness:.6});for(const q of LOGO){const s=new T.Shape(q.p.map(p=>new T.Vector2(...p)));s.holes=q.h.map(h=>new T.Path(h.map(p=>new T.Vector2(...p))));const g=new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.012,bevelThickness:.02,bevelSegments:3});g.translate(0,0,-.1);logo.add(mesh(g,[m,side]))}logo.scale.setScalar(1.75);mundo.add(logo)}
const lluvia=[];for(let i=0;i<46;i++){const q=O.maiz(500+i,0,0,0,1);mundo.add(q);lluvia.push(q)}
const chispas=[];for(let i=0;i<60;i++){const m=new T.Sprite(new T.SpriteMaterial({map:bk,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,color:['#fff','#ffd9a0','#ff9a8a'][i%3]}));extra.add(m);chispas.push(m)}
const DUR=.84;
const camPos=t=>{let p=0;for(let i=1;i<7;i++)p+=io((t-INI[i]+.44)/DUR);return p};window.camPos=camPos;
function pose(t){
 const p=camPos(t),n=Math.round(p),X=n*DX,lt=t-INI[n],v=(camPos(t+.01)-camPos(t-.01))/.02;
 const lento=.5*Math.sin(lt*.42-.6),push=n==0?.45*Math.pow(1-cl(t/1.1),3):0;
 let sh=0;const golpe=n==1?lt-.42:n==2?lt-.34:n==4?lt-.2:9;if(golpe>0&&golpe<.45)sh=(1-golpe/.45)**2*.07;
 cam.position.set(p*DX+lento*.75+sh*Math.sin(t*95),2.55+.12*Math.sin(lt*.5)+sh*Math.cos(t*83),13.1-Math.min(6,Math.max(0,lt))*.13-push*2+1.6*Math.min(1,Math.abs(v)/5));
 cam.lookAt(p*DX+lento*.12,1.12,0);cam.rotation.z+=-.05*Math.max(-1,Math.min(1,v/5));cam.updateMatrixWorld();
 key.position.set(X-3.5,8,7);key.target.position.set(X,1.5,0);rim.position.set(X+5,4,-5);rim.target.position.set(X,1.5,0);rim2.position.set(X-5,3,-4);rim2.target.position.set(X,1.5,0);const col=new T.Color(SETS[n].a).lerp(new T.Color('#fff'),.45);rim.color.copy(col);rim2.color.copy(col);
 U.flash.value=golpe>0&&golpe<.6?.7*(1-golpe/.6)**2:0;
 K.forEach(k=>{HO[k].visible=false});logo.visible=false;lluvia.forEach(q=>q.visible=false);chispas.forEach(q=>q.visible=false);U.som.value.set(X,1.25,1,0);
 if(n==0){[['claqueta',-.95,2.02,-.3,.44],['balon',.95,2.0,-.3,.42],['carrete',-.9,.73,.4,.41],['palomitas',.9,.66,.4,.44]].forEach(([k,x,y,z,s],i)=>{const h=HO[k];h.visible=true;O[k].f(t+1.9+i*.5);h.position.set(X+x,y+.05*Math.sin(t*2+i*1.6),z);h.rotation.set(0,0,0);h.scale.setScalar(s*(.72+.28*back((t+.42-i*.07)/.6)))});U.som.value.set(X,2.0,.85,.5)}
 if(n==1){const h=HO.claqueta;h.visible=true;O.claqueta.f(Math.max(0,lt));const g=lt>.42?Math.exp(-(lt-.42)*7)*Math.sin((lt-.42)*26)*.05:0;h.position.set(X,1.42+.03*Math.sin(lt*2),0);h.rotation.set(0,.12*Math.sin(lt*.8),g);h.scale.setScalar(.84);
  chispas.forEach((q,i)=>{const u=lt-.42,L=.5+rnd(i)*.7;if(u<0||u>L)return;q.visible=true;const a=-.3+rnd(i+7)*3.7,s=2+rnd(i+3)*4.5;q.position.set(X+(rnd(i+11)-.5)*2.6+Math.cos(a)*s*u,2.15+Math.sin(a)*s*u-3.2*u*u,.3+(rnd(i+5)-.3)*2.5*u);q.scale.setScalar((.05+.1*rnd(i+2))*(1-u/L))})}
 if(n==2){const h=HO.balon;h.visible=true;O.balon.f(Math.max(0,lt)*(1+.4*Math.exp(-Math.max(0,lt))));O.balon.g.position.y=0;const u=lt+.3;let y=0,sq=0;const b=[[0,.64,4.4],[.64,1.24,1.25],[1.24,1.66,.5],[1.66,1.92,.16]];if(u<.64)y=5.2*(1-(cl(u/.64))**2);else for(const[a,c,hh]of b.slice(1))if(u>=a&&u<c){const k=(u-a)/(c-a);y=hh*4*k*(1-k)}for(const a of[.64,1.24,1.66])sq=Math.max(sq,(1-Math.min(1,Math.abs(u-a)/.07))*(a==.64?.13:.05));h.position.set(X,(1.26*(1-sq)+y),0);h.rotation.set(0,0,0);h.scale.set(.83*(1+sq*.5),.83*(1-sq),.83*(1+sq*.5));U.som.value.set(X,1.0+y*.3,1/(1+y*.8),0)}
 if(n==3){const h=HO.carrete;h.visible=true;O.carrete.f(Math.max(0,lt));const k=out((lt+.25)/1.15),dx=-(1-k)*7;const g=O.carrete.g;g.position.y=0;g.rotation.set(.04*k,(-.62+.28*Math.sin(lt*.8))*k,0);g.children[0].rotation.z=-dx/1.26-Math.max(0,lt)*.75*k;h.position.set(X+dx,1.275,0);h.rotation.set(0,0,0);h.scale.setScalar(.76);U.som.value.set(X+dx,1.1,1,0)}
 if(n==4){const h=HO.palomitas;h.visible=true;O.palomitas.f(Math.max(0,lt));const u=lt-.2,s=u>0?Math.exp(-u*6)*Math.sin(u*24)*.13:-.10*cl((lt+.25)/.45);h.position.set(X,1.41+(s<0?s*.5:0),0);h.rotation.set(0,0,0);h.scale.set(.82*(1-s*.6),.82*(1+s),.82*(1-s*.6));
  lluvia.forEach((q,i)=>{const d=rnd(i)*.45,w=u-d;if(w<0)return;const a=rnd(i+60)*6.283,r=.5+rnd(i+70)*1.7,vy=3.4+rnd(i+80)*2.5,y=2.2+vy*w-5.4*w*w;if(y<.1)return;q.visible=true;q.position.set(X+Math.cos(a)*r*w*1.5,y,Math.sin(a)*r*w*2.2+.2);q.rotation.set(w*6+i,w*5,i);q.scale.setScalar(Math.min(.85,w*9))})}
 if(n==5){K.forEach((k,i)=>{const h=HO[k];h.visible=true;O[k].f(Math.max(0,lt)+1.6+i);const q=back((lt-.55-i*.1)/.5);h.position.set(X+(i-1.5)*.70,[.37,.31,.33,.35][i]+(1-q)*2.2,3.6);h.rotation.set(0,0,0);h.scale.setScalar(.2*Math.max(.001,q))});U.som.value.set(X,1.6,.5,3.6)}
 if(n==6){logo.visible=true;const q=out((lt+.1)/1.1);logo.position.set(X,2.5,0);logo.rotation.set(.04*Math.sin(lt*1.1),(1-q)*-5.2+.30*Math.sin(lt*1.1),0);logo.scale.setScalar(1.62*(.4+.6*q));U.som.value.set(X,2.2,.5,0)}
 nom.forEach((m,i)=>{m.visible=n==i+1;if(!m.visible)return;const q=out((lt+.12)/.6);m.position.set(X,3.36-(1-q)*.9,-1.5);m.material.opacity=cl(q*1.3)});
 hz.forEach(m=>{const{k,i}=m.userData;m.visible=Math.abs(i-p)<.8;m.rotation.z=k*(-.30+.13*Math.sin(t*.9+k+i));m.material.opacity=(i==6||i==0?.34:.42)*(1+U.flash.value)});
 pv.forEach(m=>{const u=m.userData;m.position.set(u.x+.25*Math.sin(t*.5+u.s*9),(u.y+t*(.1+.18*u.s))%7,u.z);m.visible=Math.abs(m.position.x-cam.position.x)<9});
 return v}
function dib(t){const v=pose(t);
 mundo.scale.y=-1;extra.visible=false;R.shadowMap.autoUpdate=false;R.setRenderTarget(RT);R.setClearColor(0,1);R.toneMapping=T.NoToneMapping;R.clear();R.render(sc,cam);R.setRenderTarget(null);R.toneMapping=T.ACESFilmicToneMapping;
 mundo.scale.y=1;extra.visible=true;R.shadowMap.autoUpdate=true;R.render(sc,cam);return v}
const ac=document.createElement('canvas');ac.width=W;ac.height=H;const ax=ac.getContext('2d');
window.escena=(t,cv)=>{const v=Math.abs(pose(t)),N=v>.12?Math.min(16,4+Math.ceil(v*3)):1;ax.globalAlpha=1;for(let i=0;i<N;i++){dib(t+(N>1?((i+.5)/N-.5)*.9/30:0));ax.globalAlpha=1/(i+1);ax.drawImage(R.domElement,0,0)}
 const c=cv.getContext('2d');c.globalCompositeOperation='source-over';c.globalAlpha=1;c.filter='none';c.drawImage(ac,0,0);
 c.globalCompositeOperation='screen';c.globalAlpha=.30;c.filter='contrast(1.9) brightness(.72) blur(22px)';c.drawImage(ac,0,0,W,H);c.filter='none';c.globalAlpha=1;c.globalCompositeOperation='source-over'};
