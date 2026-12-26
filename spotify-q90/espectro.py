# Saca del audio la altura de 48 barras por cuadro -> espectro.js
import subprocess,json,numpy as np
x=np.frombuffer(subprocess.run("ffmpeg -v error -i audio.m4a -ac 1 -ar 24000 -f f32le -".split(),capture_output=True).stdout,np.float32)
x=np.r_[np.zeros(1024),x,np.zeros(4096)];w=np.hanning(2048);e=np.geomspace(45,9000,49)/(24000/2048);o=[]
for i in range(180):
    m=np.abs(np.fft.rfft(x[i*800:i*800+2048]*w));o.append([m[int(a):max(int(a)+1,int(b))].mean() for a,b in zip(e,e[1:])])
o=np.log1p(np.array(o));o=(o-np.percentile(o,8,0))/(np.percentile(o,97,0)-np.percentile(o,8,0));o=np.clip(o,0,1.15)
for i in range(1,180):o[i]=np.maximum(o[i],o[i-1]*.82)
open('espectro.js','w').write('window.ESP='+json.dumps(np.round(o,2).tolist(),separators=(',',':')))
