# Resplandor, viñeta y grano: python flyer.py <carpeta>
import sys,cv2,numpy as np
T=sys.argv[1];i=cv2.imread(T+'/mesa.png')[...,:3].astype(np.float32)/255;i=cv2.resize(i,(2160,3840),interpolation=cv2.INTER_LANCZOS4);b=np.maximum(i-.72,0)/.28;y,x=np.mgrid[0:3840,0:2160].astype(np.float32);v=1-.42*np.clip(np.hypot((x-1080)/1500,(y-1500)/2300),0,1)**2.4;i*=v[...,None];i+=b*np.array([.10,.2,.3])
q=cv2.resize(b,(540,960),interpolation=cv2.INTER_AREA);g=sum(k*cv2.GaussianBlur(q,(0,0),s) for k,s in[(.30,3),(.20,11),(.22,38)]);i=1-(1-np.clip(i,0,1))*(1-np.clip(cv2.resize(g,(2160,3840))*np.array([.55,.8,1.05]),0,1))
n=np.random.default_rng(1).normal(0,1,(3840,2160)).astype(np.float32);i+=cv2.GaussianBlur(n,(0,0),1.1)[...,None]*.017
cv2.imwrite('img/escena.jpg',(np.clip(i,0,1)*255).astype('uint8'),[1,94])
