# Une cases (6 s) + vidrios (10 s). Uso: python3 unir.py <frames_cases> <frames_vidrios> <carpeta_sonidos>
import subprocess,sys,os
a,b,s=sys.argv[1:4]
ev=[(1,.4,x) for x in(2950,3400,3850)]+[(2,.6,3900)]+[(3,.45,x) for x in(380,920,1460,2050)]
ev+=[(3,.45,6000+x) for x in(1300,2800,4300,5800,7300)]+[(1,.4,6000+x) for x in(2120,3620,5120)]+[(1,.35,14000),(2,.6,8150),(2,.5,13100),(2,.6,14550)]
fc="[0]aresample=48000,atrim=0:16,volume=0.6,afade=t=in:d=0.03,afade=t=out:st=15.3:d=0.7[m];"
for i in(1,2,3):
    q=[k for k,e in enumerate(ev) if e[0]==i];fc+=f"[{i}]aresample=48000,asplit={len(q)}"+"".join(f"[s{k}]" for k in q)+";"
for k,(i,v,d) in enumerate(ev):fc+=f"[s{k}]volume={v},adelay={d}:all=1[e{k}];"
fc+="[m]"+"".join(f"[e{k}]" for k in range(len(ev)))+f"amix={len(ev)+1}:normalize=0,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5,apad,atrim=0:16[o]"
F=["ffmpeg","-v","error","-y"]
subprocess.run(F+sum([["-i",f"{s}/{n}.mp3"] for n in("music","hit","shine","sw")],[])+["-filter_complex",fc,"-map","[o]","-ar","48000","-c:a","aac","-b:a","160k","audio.m4a"],check=True)
open(b+"/union.txt","w").write("".join(f"file '{d}/p{k}.mp4'\n" for d in(a,b) for k in range(4)))
ps=[subprocess.Popen(F+["-f","concat","-safe","0","-i",b+"/union.txt","-i","audio.m4a","-vf",vf]+"-c:v libx264 -profile:v high -level 4.1 -preset fast -crf 17 -maxrate 18M -bufsize 24M -g 60 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy -t 16 -movflags +faststart".split()+[o]) for vf,o in(("null","anuncio-cases-y-vidrios-vertical-1080x1920.mp4"),("transpose=1","anuncio-cases-y-vidrios-girado-1920x1080.mp4"))]
sys.exit(any(p.wait() for p in ps))
