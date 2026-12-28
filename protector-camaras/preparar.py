# Quita el texto de la foto y alarga la mesa hacia abajo -> img/foto.jpg (2000x2700)
import cv2,numpy as np
i=cv2.imread('img/original.jpg').astype(np.float32);H=2700;rg=np.random.default_rng(3)
o=np.zeros((H,2000,3),np.float32);o[:2000]=i
# tono suave de la mesa: se toma de la franja limpia y se continúa hacia abajo
f=cv2.GaussianBlur(i[1790:1850].mean(0,keepdims=True),(0,0),60)[0]
r=cv2.GaussianBlur(i,(0,0),25);det=(i-r)[1500:1840,60:760]  # textura real de la mesa
te=np.zeros((900,2000,3),np.float32);y=0
for y in range(0,900,220):
    for x in range(0,2000,420):
        a,b=rg.integers(0,det.shape[0]-260),rg.integers(0,det.shape[1]-460);p=det[a:a+260,b:b+460]
        if rg.random()>.5:p=p[:,::-1]
        h,w=min(260,900-y),min(460,2000-x);m=np.minimum(np.minimum(np.arange(260)+1,260-np.arange(260))/40,1)[:,None]*np.minimum(np.minimum(np.arange(460)+1,460-np.arange(460))/40,1)[None];te[y:y+h,x:x+w]+=(p*m[...,None])[:h,:w]
base=f[None]*np.ones((900,1,1));t=np.linspace(0,1,900)[:,None,None];med=f.mean(0);base=base*(1-np.clip(t*1.6,0,1))+med*np.clip(t*1.6,0,1);n=np.clip(base+te,0,255)
k=np.clip((np.arange(900)-0)/70,0,1)[:,None,None];o[1800:2700]=o[1800:2700]*(1-k)*(np.arange(900)<200)[:,None,None]+n*np.where((np.arange(900)<200)[:,None,None],k,1)
cv2.imwrite('img/foto.jpg',np.clip(o,0,255).astype('uint8'),[1,95])
# máscara del teléfono (zonas oscuras) para que el destello solo toque el metal
g=cv2.GaussianBlur(cv2.cvtColor(np.clip(o,0,255).astype('uint8'),cv2.COLOR_BGR2GRAY),(0,0),3).astype(np.float32);m=np.clip((125-g)/50,0,1);m[1760:]=0;z=np.zeros((H,2000,4),np.uint8);z[...,:3]=255;z[...,3]=(m*255);cv2.imwrite('img/mascara.png',z)
