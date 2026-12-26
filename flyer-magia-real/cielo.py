import sys,cv2,numpy as np
T=sys.argv[1];N=2000;rg=np.random.default_rng(4);y,x=np.mgrid[0:N,0:N].astype(np.float32)
def nb(e,sx=1,s=0):
    r=np.random.default_rng(s);o=np.zeros((N,N),np.float32);a=1;t=0
    for k in range(7):o+=a*cv2.resize(r.random((max(2,int(e*2**k)),max(2,int(e*2**k/sx))),np.float32),(N,N),interpolation=cv2.INTER_CUBIC);t+=a;a*=.55
    return o/t
g=(y/N)[...,None];im=(1-g)*np.array([.10,.035,.045])+g*np.array([.52,.20,.27])  # BGR
st=np.zeros((N,N),np.float32);p=rg.integers(0,N,(900,2));st[p[:,0],p[:,1]]=rg.random(900)**4*9;im+=cv2.GaussianBlur(st,(0,0),1.1)[...,None]*np.array([1,.95,.9])
mx,my,mr=1335,850,165;d=np.hypot(x-mx,y-my);m=np.clip((mr-d)/2+.5,0,1);tx=.72+.55*(nb(14,1,5)-.5)*2*.6+.25*(nb(40,1,6)-.5);im=im*(1-m[...,None])+m[...,None]*np.clip(.35+tx*.9,.62,1.15)[...,None]*np.array([.78,.93,1.0])
im+=(np.exp(-np.maximum(d-mr,0)/150)*.36*(1-m))[...,None]*np.array([.85,.72,.8])
c=np.clip((nb(4,3.2,9)-.47)*4.2,0,1)*np.clip(1.25-abs(y-900)/800,0,1);luzn=.12+.75*np.exp(-d/330);im=im*(1-.75*c[...,None])+(c*.75*luzn)[...,None]*np.array([.86,.66,.72])
# montañas lejanas
for k,(b,am,co) in enumerate([(1330,150,(.30,.13,.17)),(1420,120,(.19,.085,.105))]):
    l=b-am*nb(5+3*k,1,20+k)[900]*2+am;h=np.clip((y-l)/3,0,1)[...,None];im=im*(1-h)+h*np.array(co)
i=cv2.imread(T+'/castillo.png',-1).astype(np.float32)/255;C=np.zeros((N,N,4),np.float32);C[500:1800,350:1650]=i;fx=np.clip(np.minimum(x-350,1650-x)/230,0,1);a=(C[...,3]*fx)[...,None];im=im*(1-a)+C[...,:3]*a*1.25
ni=np.clip((y-1290)/330,0,1)*np.clip(.55+(nb(3,3.5,31)-.45)*2.6,0,1);im=im*(1-.8*ni[...,None])+ni[...,None]*.8*np.array([.40,.20,.24])
br=np.maximum(C[...,:3]*a-.62,0);im+=cv2.GaussianBlur(br,(0,0),16)*1.7+cv2.GaussianBlur(br,(0,0),5)*.7
im=np.clip(im,0,1);im+=rg.normal(0,.006,im.shape);cv2.imwrite(T+'/fondo.png',(np.clip(im,0,1)*255).astype('uint8'))
