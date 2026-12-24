import cv2,numpy as np,subprocess,sys,math,functools
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont
from tl import *; import blur
cv2.setNumThreads(1)
W,H=1080,1920; F="/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
YEL=(255,214,10);WHT=(255,255,255);RED=(255,59,48);GRN=(52,199,89);INK=(14,14,16)
N=round(DUR*30)
def font(s): return ImageFont.truetype(F,s)
@functools.lru_cache(400)
def text(s,size,col,stroke=12):
  f=font(size);b=f.getbbox(s,stroke_width=stroke);im=Image.new("RGBA",(b[2]-b[0]+16,b[3]-b[1]+24),(0,0,0,0));d=ImageDraw.Draw(im)
  d.text((8-b[0],14-b[1]),s,font=f,fill=(0,0,0,150),stroke_width=stroke,stroke_fill=(0,0,0,150))
  d.text((8-b[0],6-b[1]),s,font=f,fill=col,stroke_width=stroke,stroke_fill=INK);return np.array(im)
@functools.lru_cache(100)
def emo(e,size):
  f=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf",109);im=Image.new("RGBA",(150,150),(0,0,0,0))
  ImageDraw.Draw(im).text((8,8),e,font=f,embedded_color=True);im=im.crop(im.getbbox());return np.array(im.resize((size,int(size*im.height/im.width)),Image.LANCZOS))
@functools.lru_cache(100)
def pill(s,size,bg,fg,pad=34):
  f=font(size);b=f.getbbox(s);w,h=b[2]-b[0]+2*pad,b[3]-b[1]+int(1.3*pad);im=Image.new("RGBA",(w+20,h+24),(0,0,0,0));d=ImageDraw.Draw(im)
  d.rounded_rectangle((10,14,w+10,h+14),26,fill=(0,0,0,110));d.rounded_rectangle((10,4,w+10,h+4),26,fill=bg)
  d.text((10+pad-b[0],4+.65*pad-b[1]),s,font=f,fill=fg);return np.array(im)
@functools.lru_cache(4)
def stamp(s):
  f=font(150);b=f.getbbox(s);w,h=b[2]-b[0]+100,b[3]-b[1]+90;im=Image.new("RGBA",(w,h),(0,0,0,0));d=ImageDraw.Draw(im)
  d.rounded_rectangle((6,6,w-6,h-6),24,fill=(255,255,255,235),outline=RED,width=16);d.text((50-b[0],45-b[1]),s,font=f,fill=RED);return np.array(im)
def put(fr,im,cx,cy,sc=1.,rot=0.,al=1.):
  if sc<=.02 or al<=0:return
  h,w=im.shape[:2]; M=cv2.getRotationMatrix2D((w/2,h/2),rot,sc);R=int(math.hypot(w,h)*sc/2+4) if rot else 0
  hw,hh=(R,R) if rot else (int(w*sc/2)+2,int(h*sc/2)+2)
  M[0,2]+=hw-w/2;M[1,2]+=hh-h/2
  p=im.astype(np.float32);p[...,:3]*=p[...,3:]/255
  p=cv2.warpAffine(p,M,(2*hw,2*hh),flags=cv2.INTER_AREA if sc<.7 else cv2.INTER_LINEAR)
  x,y=int(round(cx-hw)),int(round(cy-hh));x0,y0,x1,y1=max(x,0),max(y,0),min(x+2*hw,W),min(y+2*hh,H)
  if x0>=x1 or y0>=y1:return
  p=p[y0-y:y1-y,x0-x:x1-x]; r=fr[y0:y1,x0:x1]; a=p[...,3:]*al/255
  fr[y0:y1,x0:x1]=np.clip(r*(1-a)+p[...,2::-1]*al,0,255).astype(np.uint8)
def back(x):
  x=min(max(x,0),1);c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2
def ease(x): x=min(max(x,0),1);return 1-(1-x)**3
def io(t,a,b,i=.28,u=.15): # pop scale, alpha
  if t<a or t>b:return 0,0
  return back((t-a)/i), min(1,(b-t)/u)
T_ST=o(12.66);ROUTE=(o(15.55),ST[3]);KM=(o(26.65),o(29.3));CH=(o(29.4),ST[5]);DEAL=(o(32.5),ST[6]);RUB=(o(33.85),o(35.2));SEC=(o(39.05),ST[7]);FIN=ST[7]
CAP=[(o(ws[0][1]),o(e),[(w,o(x)) for w,x in ws]) for e,ws in C]
HOT={"ОТМЕН":RED,"150":YEL,"19":GRN,"МИҢГЕ":GRN}
def caps(fr,t):
  for a,e,ws in CAP:
    if not a-.02<=t<e: continue
    y0=1385 if t<ST[3] else 800
    size=92
    ims=[text(w,size,WHT) for w,_ in ws]; lines=[[]];x=0
    for i,im in enumerate(ims):
      if lines[-1] and x+im.shape[1]>940: lines.append([]);x=0
      lines[-1].append(i);x+=im.shape[1]
    for li,L in enumerate(lines):
      tw=sum(ims[i].shape[1] for i in L);x=W/2-tw/2;y=y0+(li-(len(lines)-1)/2)*118
      s0=min(1,960/tw)
      for i in L:
        w,wt=ws[i];iw=ims[i].shape[1];k=(t-wt)
        cx=W/2+(x+iw/2-W/2)*s0;x+=iw
        if k<-.02: continue
        act=k>=0 and (i==len(ws)-1 or t<ws[i+1][1]); key=w.strip(",!?")
        col=HOT.get(key) or (YEL if act else WHT)
        sc=(.6+.4*back((k+.04)/.2))*s0*(1.05 if act else 1)
        put(fr,text(w,size,col),cx,y+18*(1-ease((k+.04)/.15)),sc)
def shake(t,t0,A,d=.35):
  k=t-t0
  return (0,0) if not 0<=k<d else (A*(1-k/d)*math.sin(k*95),A*(1-k/d)*math.cos(k*80))
def gfx(fr,t):
  s,al=io(t,.12,3.0)
  if al: put(fr,pill("150 КМ ЖОЛ = ",84,(*YEL,255),INK) if 0 else pill("150 КМ = ? ₽",100,(*YEL,255),INK),W/2,330,s,-3+1.2*math.sin(t*4),al);put(fr,emo("🚚",190),W/2+330,470+8*math.sin(t*9),s,0,al)
  s,al=io(t,o(11.05),T_ST-.02)
  if al: put(fr,pill("📋".replace("📋","")+"ЗАКАЗ: КОРПОРАТИВ",68,(255,255,255,245),INK),W/2,330,s,0,al)
  if T_ST<=t<ST[2]:
    put(fr,pill("ЗАКАЗ: КОРПОРАТИВ",68,(255,255,255,245),INK),W/2,330,1,0,min(1,(ST[2]-t)/.12))
    k=(t-T_ST)/.13;put(fr,stamp("ОТМЕН"),W/2,350,1+1.6*(1-ease(k)),9,min(1,k+.2)*min(1,(ST[2]-t)/.12))
  a,b=ROUTE
  if a<=t<b:
    al=min(1,(b-t)/.12);p=ease((t-a)/.3);x0,x1,y=170,910,360
    ov=fr.copy();q=ease((t-a-.2)/2.2);xe=int(x0+(x1-x0)*p)
    for x in range(x0,xe,44): cv2.line(ov,(x,y),(min(x+22,xe),y),(255,255,255),10,cv2.LINE_AA)
    xt=int(x0+(x1-x0)*q);cv2.line(ov,(x0,y),(xt,y),YEL[::-1],14,cv2.LINE_AA)
    cv2.circle(ov,(x0,y),22,INK[::-1],-1,cv2.LINE_AA);cv2.circle(ov,(x0,y),15,(255,255,255),-1,cv2.LINE_AA)
    cv2.addWeighted(ov,al,fr,1-al,0,fr)
    put(fr,emo("📍",110),x1,y-50,back((t-a-.15)/.3),0,al);put(fr,emo("🚚",150)[:,::-1],xt,y-58+4*math.sin(t*30),back((t-a)/.25),0,al)
    put(fr,pill("МЕЖДУ ГОРОД",60,(*YEL,255),INK),W/2,y+110,back((t-a-.15)/.3),0,al)
  s,al=io(t,*KM)
  if al:
    v=int(round(150*ease((t-KM[0])/1.0)));put(fr,text(f"{v} КМ",210,YEL,16),W/2,430,s*(1+.08*max(0,1-abs(t-KM[0]-1.0)/.12)),0,al);put(fr,emo("🛣️",150),W/2,240,s,0,al)
  s,al=io(t,CH[0],o(30.7))
  if al: put(fr,emo("📉",250),W/2,430,s,-6*math.sin(t*7),al)
  s,al=io(t,o(30.7),CH[1])
  if al: put(fr,emo("👍",270),W/2,430,s,10*math.sin(t*12),al)
  s,al=io(t,*DEAL)
  if al: put(fr,emo("🤝",300),W/2,430,s,5*math.sin(t*14),al)
  s,al=io(t,*RUB)
  if al: put(fr,emo("💰",290),W/2,440,s,6*math.sin(t*10),al)
  s,al=io(t,o(36.95),SEC[0])
  if al: put(fr,emo("💵",230),W/2-60,430,s,-8,al);put(fr,text("+",190,GRN),W/2+130,430,s,0,al)
  s,al=io(t,*SEC)
  if al: put(fr,emo("🤫",310),W/2,430,s,5*math.sin(t*8),al)
  if t>=FIN:
    k=t-FIN;v=int(round(19034*ease(k/1.1)));s=back(k/.3)*(1+.12*max(0,1-abs(k-1.1)/.13))
    if k>1.1:
      r=np.random.RandomState(7)
      for i in range(16):
        q=k-1.1;x=r.uniform(60,1020);vv=r.uniform(500,900);dl=r.uniform(0,.5);y=-100+(q-dl)*vv
        if q>dl: put(fr,emo("💸" if i%2 else "💵",int(r.choice([90,120]))),x+30*math.sin(q*5+i),y,1,r.uniform(-25,25)+20*math.sin(q*6+i))
    put(fr,pill("150 КМ",76,(*YEL,255),INK),W/2,330,back(k/.25),-3)
    put(fr,text(f"{v:,} ₽".replace(","," "),190,GRN if k>1.1 else WHT,16),W/2,540,s)
def base(t):
  j=max(i for i,s in enumerate(ST) if s<=t+1e-6);a,b,v,sp=SEG[j];k=t-ST[j];idx=min(int(round((v+k*sp)*30)),MAXI);f=FR[idx]
  if idx in BX: f=blur.apply(f,BX[idx])
  L=(b-a)/sp
  z,cx,cy=1.02+.05*k/L,.5,.5
  if j==0: z,cx,cy=1.03+.05*k/L,.46,.5
  if j==1:
    kk=t-T_ST
    z,cx,cy=(1.14+.03*k/L,.46,.5) if kk<0 else (1.28-.03*kk,.46,.47)
  if j==2: z=1.04+.07*k/L
  if j==4: z,cx,cy=1.04+.1*k/L,.52,.62
  if j==6: z,cx,cy=1.03+.09*k/L,.5,.7
  if j==7: z,cx,cy=1.12+.13*ease(k/1.2),.5,.72
  tr=0
  if j>=2 and k<.17: tr=1-k/.17; z+=.3*tr**2
  dx,dy=shake(t,T_ST,26);d2=shake(t,FIN+1.1,14);dx+=d2[0];dy+=d2[1]
  if dx or dy: z=max(z,1.08)
  s=1.5*z;mx=(720*s-W);my=(1280*s-H);ox=min(max(cx*720*s-W/2+dx,0),mx);oy=min(max(cy*1280*s-H/2+dy,0),my)
  g=cv2.warpAffine(f,np.float32([[s,0,-ox],[0,s,-oy]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
  g=cv2.addWeighted(g,1.45,cv2.GaussianBlur(g,(0,0),2.2),-.45,0)
  x=g.astype(np.float32)/255;m=x.mean(2,keepdims=True);x=m+(x-m)*1.14;x=np.clip(x,0,1);x=x+.10*(x-.5)*4*x*(1-x)
  g=np.clip(x*255*VIG,0,255).astype(np.uint8)
  if tr>.15: n=int(60*tr)|1;g=cv2.blur(g,(1,n)) if j%2 else cv2.blur(g,(n,1))
  kk=t-T_ST
  if 0<=kk<.2: g=np.clip(g*(1-.45*(1-kk/.2))+np.array([48,59,255])*.45*(1-kk/.2),0,255).astype(np.uint8)
  if j==7 and k<.2: g=np.clip(g+255*.7*(1-k/.2),0,255).astype(np.uint8)
  return g
yy,xx=np.mgrid[0:H,0:W];VIG=(1-.22*np.clip(np.hypot((xx-W/2)/W,(yy-H/2)/H)*1.5-.35,0,1))[...,None].astype(np.float32)
def frame(n):
  t=n/30;g=base(t);gfx(g,t);caps(g,t)
  return cv2.cvtColor(g,cv2.COLOR_BGR2YUV_I420).tobytes() if not PNG else g
PNG=len(sys.argv)>1
c=cv2.VideoCapture("in.mp4");FR=[]
while len(FR)<int(47.2*30):
  ok,f=c.read()
  if not ok:break
  FR.append(f)
MAXI=len(FR)-1;BX=blur.boxes()
if __name__=="__main__":
  print(N,DUR)
  with Pool(4) as p:
    if PNG:
      ts=[float(x) for x in sys.argv[1].split(",")];o_=[cv2.resize(x,(324,576),interpolation=cv2.INTER_AREA) for x in p.map(frame,[int(x*30) for x in ts])]
      while len(o_)%8:o_.append(o_[0]*0)
      cv2.imwrite("prev.png",np.vstack([np.hstack(o_[i:i+8]) for i in range(0,len(o_),8)]))
    else:
      q=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt yuv420p -s {W}x{H} -r 30 -i - -vf setparams=colorspace=smpte170m,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset veryfast -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 v.mp4".split(),stdin=subprocess.PIPE)
      for b in p.imap(frame,range(N),chunksize=4): q.stdin.write(b)
      q.stdin.close();print("rc",q.wait())
