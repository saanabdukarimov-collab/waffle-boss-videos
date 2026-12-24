import numpy as np,wave,sherpa_onnx as so
from scipy.signal import stft,istft,butter,sosfiltfilt
from scipy.ndimage import uniform_filter
def L(f):
  w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768,w.getframerate()
def W(f,s,r):
  o=wave.open(f,"wb");o.setparams((1,2,r,0,"NONE",""));o.writeframes((np.clip(s,-1,1)*32767).astype(np.int16).tobytes());o.close()
a,r=L("a48.wav")
a=sosfiltfilt(butter(4,130,"hp",fs=r,output="sos"),a).astype(np.float32)
f,t,Z=stft(a,r,nperseg=2048,noverlap=1536); P=abs(Z)**2
q=((t>21.8)&(t<23.8))|((t>41)&(t<42.6))|((t>45)&(t<47))
Np=P[:,q].mean(1,keepdims=True)
# slow floor following
fl=np.stack([np.percentile(P[:,max(0,i-140):i+140],30,axis=1) for i in range(0,P.shape[1],20)],1)
fl=np.repeat(fl,20,1)[:,:P.shape[1]]/0.36
N=np.maximum(fl,Np*0.5)
S=uniform_filter(P,(3,5)); G=np.sqrt(np.clip(1-1.6*N/S,0,1)); G=uniform_filter(G,(3,3)); 
def rec(floor): 
  _,y=istft(Z*np.maximum(G,floor),r,nperseg=2048,noverlap=1536); y=y[:len(a)]; return (y).astype(np.float32)
norm=lambda y:y/np.percentile(abs(y),99.7)*0.6
W("hp.wav",norm(a),r); W("sub.wav",norm(rec(0.12)),r)
d=so.OfflineSpeechDenoiser(so.OfflineSpeechDenoiserConfig(model=so.OfflineSpeechDenoiserModelConfig(dpdfnet=so.OfflineSpeechDenoiserDpdfNetModelConfig(model="dn.onnx"),num_threads=4)))
for n,x in [("hpdn",norm(a)),("subdn",norm(rec(0.3)))]:
  s=np.array(d(x.astype(np.float32),r).samples); print(n,abs(s).max()); W(n+".wav",norm(s),r)
