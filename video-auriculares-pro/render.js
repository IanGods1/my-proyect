// node render.js            -> genera los MP4
// node render.js 1,5.2,34   -> guarda solo esos segundos como imagen (prueba)
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{spawn,execFileSync:run}=require('child_process');
const NEGRO=process.env.TEMA==='negro',SUF=NEGRO?'-negro':'';
const FPS=30,DUR=14,N=FPS*DUR,K=4,D=__dirname,T=process.env.OUT||path.join(os.tmpdir(),'auriculares-pro-frames');fs.mkdirSync(T,{recursive:true});
async function page(){const b=await chromium.launch({args:['--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+D+'/anuncio.html#render'+SUF);await p.evaluate(()=>ready);return[b,p]}
(async()=>{
 if(process.argv[2]){const[b,p]=await page();for(const t of process.argv[2].split(',')){await p.evaluate(t=>seek(t),+t);await p.screenshot({path:`${T}/t${t}.jpg`,type:'jpeg',quality:85})}return b.close()}
 await Promise.all([...Array(K).keys()].map(async k=>{const[b,p]=await page();const a=N*k/K,z=N*(k+1)/K;
  const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','12','-threads','1',`${T}/p${k}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let i=a;i<z;i++){await p.evaluate(t=>seek(t),i/FPS);const s=await p.screenshot({type:'jpeg',quality:95});if(!f.stdin.write(s))await new Promise(r=>f.stdin.once('drain',r))}
  f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()}));
 fs.writeFileSync(T+'/l.txt',[...Array(K).keys()].map(k=>`file 'p${k}.mp4'`).join('\n'));
 const enc=(vf,o)=>run('ffmpeg',['-v','error','-y','-f','concat','-i',T+'/l.txt','-i',D+'/audio.m4a','-vf',vf,'-c:v','libx264','-profile:v','high','-level','4.1','-preset','fast','-crf','17','-maxrate','18M','-bufsize','24M','-g','60','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','copy','-t',String(DUR),'-movflags','+faststart',D+'/'+o]);
 enc('null','anuncio-auriculares-pro'+SUF+'-vertical-1080x1920.mp4');enc('transpose=1','anuncio-auriculares-pro'+SUF+'-girado-1920x1080.mp4');
})();
