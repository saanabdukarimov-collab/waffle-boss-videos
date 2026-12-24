import json,numpy as np
from scipy.ndimage import median_filter,gaussian_filter1d
def boxes():
  Q={int(k):np.array(v) for k,v in json.load(open("quad.json")).items()}
  K=[k for k in sorted(Q) if k>=int(33.7*30)]
  A=[]
  for k in K:
    tl,tr,br,bl=Q[k]; d=br-tr; d=d/np.linalg.norm(d); A.append([*tl,*tr,*d])
  A=median_filter(np.array(A),(5,1)); A=gaussian_filter1d(A,0.7,axis=0)
  out={}
  full=range(K[0],K[-1]+1); A=np.stack([np.interp(full,K,A[:,j]) for j in range(6)],1)
  for k,r in zip(full,A):
    tl,tr,d=r[:2],r[2:4],r[4:]; u=tr-tl; w=np.linalg.norm(u)
    # text slopes slightly more than top edge
    P=lambda a,b: tl+u*a+d*w*(b+0.10*a)
    e=np.interp(k/30,[35.8,35.95,36.05,36.2,36.35,36.5,36.7,40.6,40.8,41.0,41.2,41.4],[0,.12,.42,.45,.28,.1,0,0,.17,.22,.1,0])
    a,b=1.0+.55*e,1.46+e
    out[k]=np.float32([P(-.09,a),P(.78,a),P(.78,b),P(-.09,b)])
  return out
def apply(f,q):
  import cv2
  m=np.zeros(f.shape[:2],np.uint8);cv2.fillConvexPoly(m,np.int32(q),255);m=cv2.GaussianBlur(m,(15,15),0)[...,None]/255.
  b=cv2.GaussianBlur(cv2.resize(cv2.resize(f,(45,80),interpolation=cv2.INTER_AREA),(720,1280)),(31,31),0)
  return (f*(1-m)+b*m).astype(np.uint8)
