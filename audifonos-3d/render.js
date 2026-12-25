// node render.js -> audifonos-3d.mp4 (21 s, sin fondo final ni sonido)
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{spawn,execFileSync:run}=require('child_process');
const FPS=30,N=630,K=4,D=__dirname,T=process.env.OUT||path.join(os.tmpdir(),'audifonos-frames');fs.mkdirSync(T,{recursive:true});
(async()=>{await Promise.all([...Array(K).keys()].map(async k=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+D+'/anuncio.html');await p.evaluate(()=>ready);
 const a=Math.round(N*k/K),z=Math.round(N*(k+1)/K),f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','12','-threads','1',`${T}/p${k}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=a;i<z;i++){await p.evaluate(t=>seek(t),i/FPS);const s=await p.screenshot({type:'jpeg',quality:95});if(!f.stdin.write(s))await new Promise(r=>f.stdin.once('drain',r))}
 f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()}));
 fs.writeFileSync(T+'/l.txt',[...Array(K).keys()].map(k=>`file 'p${k}.mp4'`).join('\n'));
 run('ffmpeg',['-v','error','-y','-f','concat','-i',T+'/l.txt','-c:v','libx264','-profile:v','high','-preset','medium','-crf','18','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',D+'/audifonos-3d.mp4'])})();
