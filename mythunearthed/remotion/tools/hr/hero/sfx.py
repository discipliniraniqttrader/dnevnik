import numpy as np,subprocess,wave
S='/tmp/claude-0/s/673309961611/scratchpad/hero/';sr=48000;N=int(327/30*sr);r=np.random.default_rng(3)
raw=subprocess.run(['ffmpeg','-v','error','-i','/home/user/zenit/remotion/data/hr_lean_to_mix.wav','-t','10.9','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout
b=np.zeros(N);x=np.frombuffer(raw,np.float32)[:N];b[:len(x)]=x;print('bed rms',np.sqrt((b**2).mean()),'peak',abs(b).max())
f=np.zeros(N)
def lp(x,c):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X/(1+(q/c)**4),len(x))
def bp(x,a,c): return lp(x,c)-lp(x,a)
def put(fr,s,g):
    i=int(fr/30*sr);s=s[:max(0,N-i)];f[i:i+len(s)]+=g*s
def thud(f0,d,n,c):
    t=np.arange(int(d*sr))/sr;return np.sin(2*np.pi*(f0*t+f0*.6*(1-np.exp(-t*30))/30))*np.exp(-t*9/d*.6)+n*lp(r.normal(size=len(t)),c)*np.exp(-t*16)*3
put(60,thud(62,.4,.9,900),.5);put(177,thud(70,.4,.9,1400),.45)
for k in(150,162):put(k,thud(95,.25,1.0,3500),.4)
for i,k in enumerate((267,280,292,304,316)):
    t=np.arange(int(.22*sr))/sr;p=1+.06*i;put(k,sum(a*np.sin(2*np.pi*q*p*t)*np.exp(-t*d) for q,a,d in((210,1,22),(540,.6,34),(1130,.3,55)))+.5*lp(r.normal(size=len(t)),2500)*np.exp(-t*60),.42)
n=r.normal(size=N);t=np.arange(N)/30**0/sr*30
def env(pts): return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
f+=bp(n,250,900)*env([(0,.5),(44,.3),(128,.25),(140,.08),(196,.08),(207,1.7),(246,1.4),(256,.2),(327,.15)])*(1+.35*np.sin(t*.13))*.55
f+=bp(n,900,2600)*env([(0,0),(200,0),(207,.8),(246,.6),(256,0)])*(1+.5*np.sin(t*.21))*.35
for _ in range(46):   # frost crackle
    k=84+40*r.random()**.7;m=int(.02*sr);put(k,bp(r.normal(size=4096),2500,9000)[:m]*np.exp(-np.arange(m)/sr*260),.35*r.random()+.08)
t2=np.arange(int(.3*sr))/sr;put(128,np.sin(2*np.pi*(500*t2+1500*t2**2))*np.exp(-t2*11),.16)
for k in(142,155,166):
    m=int(.3*sr);e=np.sin(np.pi*np.arange(m)/m)**2;put(k,bp(r.normal(size=m),500,2200)*e,.5)
o=.42*b+f;o*=.8/abs(o).max();w=wave.open(S+'mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
