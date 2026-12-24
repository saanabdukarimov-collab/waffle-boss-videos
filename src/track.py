import cv2,numpy as np,json
c=cv2.VideoCapture("in.mp4");i=0;Q={};dbg=[]
while 1:
  ok,f=c.read()
  if not ok:break
  t=i/30
  if 19<=t<=47.6:
    h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); g=f.astype(int)
    m=((g[...,2]-g[...,1]>18)&(g[...,0]-g[...,1]>10)&(h[...,2]>85)|((h[...,0]>12)&(h[...,0]<32)&(h[...,1]>150)&(h[...,2]>110))).astype(np.uint8)*255
    m[:200]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5)));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((41,41)))
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    if cs:
      k=max(cs,key=cv2.contourArea)
      if cv2.contourArea(k)>8000:
        p=k[:,0].astype(float)
        s=p.sum(1);d=p[:,0]-p[:,1]
        q=[p[s.argmin()],p[d.argmax()],p[s.argmax()],p[d.argmin()]]
        Q[i]=[list(map(float,x)) for x in q]
        if i%24==0:
          g=f.copy();cv2.polylines(g,[np.int32(q)],1,(0,255,0),4);cv2.putText(g,f"{t:.1f}",(20,80),0,2,(0,0,255),4);dbg.append(cv2.resize(g,(216,384)))
  i+=1
json.dump(Q,open("quad.json","w"))
while len(dbg)%11:dbg.append(np.zeros_like(dbg[0]))
cv2.imwrite("dbg.png",np.vstack([np.hstack(dbg[j:j+11]) for j in range(0,len(dbg),11)]))
