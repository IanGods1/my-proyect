# Recorta las bicis del fondo blanco y crea el color rosado a partir de la roja
import cv2,numpy as np
PROT=[[(680,366),(752,368),(772,400),(798,490),(782,524),(735,522),(712,492)],[(152,530),(290,538),(345,640),(334,654),(205,612)],[(690,678),(716,674),(744,766),(720,786)],[(172,705),(320,665),(425,680),(435,740),(420,800),(340,840),(170,800)]]
SEM=[(977,357),(1180,364),(1156,929),(1236,934),(1270,957),(1072,600),(1090,580),(676,910),(716,1030),(700,1040),(493,1030),(480,1020),(1247,940),(1250,975),(700,140),(712,160),(735,185),(757,205),(775,218)]
def rec(n):
    i=cv2.imread(f'img/{n}.jpg').astype(np.float32);h,w=i.shape[:2];mn=i.min(2);sat=i.max(2)-mn
    y=np.arange(h)[:,None]*np.ones((1,w))
    cand=((mn>200)&(sat<22))|((y>1330)&(mn>120)&(sat<40));cand=cand.astype(np.uint8)
    pr=np.zeros((h,w),np.uint8) # calcomanías blancas: no se tocan
    for q in PROT:cv2.fillPoly(pr,[(np.array(q)*1.6).astype(np.int32)],1)
    cand[pr>0]=0
    k,l=cv2.connectedComponents(cand,connectivity=4);b=np.unique(np.r_[l[0],l[:,0],l[:,-1],l[-1]]);b=np.r_[b,[l[y1,x1] for x1,y1 in SEM]];bg=np.isin(l,b[b>0])
    ru=np.zeros((h,w),np.uint8) # huecos entre los rayos
    for c,r in[((1272,1282),(196,236)),((272,1210),(150,170))]:cv2.ellipse(ru,c,r,0,0,360,1,-1)
    bg|=(ru>0)&(pr==0)&(mn>175)&(sat<45)
    bg[(pr>0)]=False
    z=cv2.dilate(bg.astype(np.uint8),np.ones((5,5)))>0
    B=cv2.GaussianBlur(np.where(bg&(mn>215),mn,0).astype(np.float32),(0,0),40)/np.maximum(cv2.GaussianBlur((bg&(mn>215)).astype(np.float32),(0,0),40),1e-3);B=np.clip(B,215,255)
    a=np.where(z,np.clip((1-mn/B)*1.06-.05,0,1),1.);c=np.clip((i-(1-a[...,None])*B[...,None])/np.maximum(a[...,None],.02),0,255)
    so=bg&(y>1330);a=np.where(so,a*.55*np.clip((1600-y)/120,0,1),a);c[so]=(30,15,10);a[pr>0]=1
    kk,ll,st,_=cv2.connectedComponentsWithStats((a>.35).astype(np.uint8));a=np.where((ll!=1+np.argmax(st[1:,4]))&(a>.35)&(y>1380),0,a) # restos del reflejo
    a=np.where((y>1455)&(np.arange(w)[None]<700)&(np.arange(w)[None]>240)&(mn>95),a*.25,a)
    return np.dstack([c,a*255]).astype(np.uint8)
def guarda(n,o):cv2.imwrite(f'img/{n}.png',cv2.resize(o,(1200,1200),interpolation=cv2.INTER_AREA))
guarda('azul',rec('azul'));r=rec('roja');guarda('roja',r)
v=cv2.cvtColor(r[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32);H,Sa,V=v[...,0],v[...,1],v[...,2];m=(((H<10)|(H>168))&(Sa>70)&(V>50)).astype(np.float32);m=cv2.GaussianBlur(m,(0,0),1)[...,None]
p=v.copy();p[...,0]=165;p[...,1]=Sa*.68;p[...,2]=np.clip(V*1.12,0,255);p=cv2.cvtColor(p.astype(np.uint8),cv2.COLOR_HSV2BGR)
o=r.copy();o[...,:3]=(r[...,:3]*(1-m)+p*m).astype(np.uint8);guarda('rosada',o)
