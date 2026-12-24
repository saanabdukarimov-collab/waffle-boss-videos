import numpy as np,wave
from scipy.signal import butter,sosfilt,lfilter
from tl import *
R=48000;rs=np.random.RandomState(1)
w=wave.open("sub.wav");v=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float64)/32768
n=int(DUR*R)+R//10;V=np.zeros(n);X=np.zeros(n)
for i,((a,b,_,s),st) in enumerate(zip(SEG,ST)):
  y=v[int(a*R):int(b*R)].copy()
  if s!=1: y=np.concatenate([y,y[::-1]])[:int((DUR-st)*R)]*.7
  f=int(.02*R);y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f);p=int(st*R);y=y[:n-p];V[p:p+len(y)]+=y
# simple leveller
env=np.sqrt(lfilter([1-.9997],[1,-.9997],V**2)+1e-9);V*=np.minimum(.17/np.maximum(env,.06),2.2)
T=lambda d:np.arange(int(d*R))/R
def add(y,t,g): p=max(0,int(t*R));y=y[:n-p];X[p:p+len(y)]+=y*g
def whoosh(d=.45):
  t=T(d);z=rs.randn(len(t));o_=np.zeros(len(t));B=1024;zi=None
  for i in range(0,len(t),B):
    fc=400+3800*np.sin(np.pi*i/len(t));so=butter(2,[fc*.6,fc*1.5],"bp",fs=R,output="sos");zi=np.zeros((so.shape[0],2)) if zi is None else zi
    o_[i:i+B],zi=sosfilt(so,z[i:i+B],zi=zi)
  return o_*np.sin(np.pi*t/d)**2
def pop(f=520):t=T(.12);return np.sin(2*np.pi*(f*t+f*2.5*t**2/.24))*np.exp(-t*38)*np.minimum(1,t*800)
def thud():
  t=T(.6);return np.sin(2*np.pi*(55*t+ 90*(1-np.exp(-t*25))/25))*np.exp(-t*8)*1.2+sosfilt(butter(2,1800,fs=R,output="sos"),rs.randn(len(t)))*np.exp(-t*45)*1.2
def buzz():t=T(.38);return np.sign(np.sin(2*np.pi*140*t))*.35*np.minimum(1,(.38-t)*20)*(t%.2<.15)
def tick():t=T(.03);return np.sin(2*np.pi*2300*t)*np.exp(-t*220)
def bell(fs,d=1.4):t=T(d);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*(4+i))/(1+i*.5) for i,f in enumerate(fs))*np.minimum(1,t*900)
def riser(d):t=T(d);return (np.sin(2*np.pi*(220*t+330*t**2/d))*.5+sosfilt(butter(2,2500,"hp",fs=R,output="sos"),rs.randn(len(t)))*.35)*(t/d)**2
add(whoosh(),0,.5);add(pop(),.14,.5)
for j in range(2,7): add(whoosh(),ST[j]-.2,.55)
add(pop(600),o(11.05),.45)
tt=o(12.66);add(thud(),tt,.75);add(buzz(),tt+.08,.22);add(pop(380),o(13.42),.3)
add(pop(700),o(15.7),.4);add(pop(900),ST[3]-.65,.35)
for i in range(16): add(tick(),o(26.65)+1.0*(1-(1-i/15)**(1/3)),.22)
add(bell([1318,2637]),o(26.65)+1.0,.16)
t=T(.5);add(np.sin(2*np.pi*(620*t-420*t**2))*np.exp(-t*4)*np.minimum(1,t*200),o(29.4),.2)
add(bell([880,1760,2640],.8),o(30.7),.16);add(pop(480),o(32.5),.5)
add(bell([1568,2093,3136],1),o(33.9),.17);add(pop(560),o(36.95),.45);add(pop(330),o(39.05),.5)
add(riser(1.0),ST[7]-.75+.65,.28)
F=ST[7]
for i in range(22): add(tick(),F+1.1*(1-(1-i/21)**(1/3)),.22)
c=F+1.1;add(thud(),c,.5)
nz=T(.12);add(rs.randn(len(nz))*np.exp(-nz*50),c-.05,.15)
add(bell([2093,2637,3136,4186],1.8),c,.26);add(bell([2637,3951],1.5),c+.11,.2)
rng=rs
for i in range(14): add(bell([rng.uniform(3500,6500)],.25),c+.2+i*.09,.05)
Y=V+X*.8;f=int(.3*R);e=int(DUR*R);Y=Y[:e];Y[-f:]*=np.linspace(1,0,f);Y=np.tanh(Y*1.1)
for nm,y in [("mix.wav",Y),("v_only.wav",V[:e])]:
  y=y/abs(y).max()*.95;q=wave.open(nm,"wb");q.setparams((1,2,R,0,"NONE",""));q.writeframes((y*32767).astype(np.int16).tobytes());q.close()
r=lambda y:20*np.log10(np.sqrt((y**2).mean())+1e-9);print("voice",r(V),"sfx peak",abs(X).max(),"voice peak",abs(V).max())
