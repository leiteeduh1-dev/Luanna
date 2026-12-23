"""Mixagem voz + efeitos (sem música). Uso: efeitos.py PASTA_SFX voz.wav saida.wav  (sons: Epidemic Sound, não versionados)"""
import sys,subprocess,wave,math,functools,numpy as np
D,V,O=sys.argv[1:]; SR=48000; N=int(69.5*SR)
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
load=functools.cache(lambda n: rd(f'{D}/{n}.mp3'))
fx=np.zeros((N,2)); env=np.zeros((N,2))
def put(n,t,g,src=0,dur=None,fi=.005,fo=.08,pan=0,bus=None):
    """g = pico final (0-1); pan -1..1"""
    a=load(n)[int(src*SR):]; a=(a[:int(dur*SR)] if dur else a).copy(); a*=g/max(1e-6,abs(a).max())
    k=np.arange(len(a))/SR; a*=(np.minimum(1,k/fi)*np.minimum(1,(k[-1]-k)/fo+1e-9))[:,None]*np.array([min(1,1-pan),min(1,1+pan)])
    i=int(t*SR); 
    if i<0: a=a[-i:]; i=0
    a=a[:N-i]; (fx if bus is None else bus)[i:i+len(a)]+=a
def steps(t0,t1,v,g,pan0=0,pan1=0):
    k=math.ceil((t0*v-math.pi/2)/math.pi); j=0
    while (t:=(math.pi/2+math.pi*k)/v)<t1:
        if t>=t0: put('passos',t-.03,g*(1 if j%2 else .8),(4.97,0)[j%2],.28,fo=.12,pan=pan0+(pan1-pan0)*(t-t0)/(t1-t0)); j+=1
        k+=1
# camas de ambiente, bem baixas
for t in (0,19.9,39.8,59.7): put('ambiente',t,.020,0,20.4 if t<59 else 9.8,.3,.4,bus=env)
W=lambda t,g=.13: put('whoosh',t-.2,g,0,.8,fo=.4)
# 1 casa
put('giz',0,.16,0,1.4); put('luz',.95,.30,0,.25); put('relogio',1.6,.10,.0,3.4,fo=.5)
# 2 sonho / não dá futuro
W(5.0); steps(5.1,6.8,5.2,.42,-.8,-.1); put('brilho',5.7,.20,fo=.5); put('pop',8.86,.40); put('boom',8.95,.38,fo=.6); put('apaga',9.2,.20,fo=.5)
# 3 fulano
W(10.45); put('pop',12.8,.40); put('palmas',12.95,.26,5,1.3,.1,.5,pan=.5); put('apaga',13.25,.15,fo=.5)
# 4 errei
put('whoosh',14.5,.22,0,.7,fo=.2); put('queda',14.92,.75,.08,.5,fo=.2); put('boom',14.97,.30,fo=.5)
put('vozes',15.35,.26,6.2,1.6,.25,.35)
for i in range(4): put('pop',15.75+i*.08,.18)
# 5 acertei / ninguém
W(16.9); put('brilho',17.15,.30,fo=.5); put('pop',17.2,.30); put('pop',17.36,.24); put('pop',17.52,.2); put('grilos',18.2,.20,1,1.95,.25,.25)
# 6-7
W(20.05,.10); put('coracao',20.9,.24,0,.45)
W(21.95); put('palmas',22.25,.42,4.5,1.9,.15,.4); put('brilho',22.85,.24,fo=.6)
# 8 não
steps(24.3,26.1,5,.40,.3,.9); put('boom',25.55,.60,fo=.9); put('apaga',25.6,.20,fo=.5)
# 9 parei
put('pop',26.45,.32); put('pop',28.0,.50)
put('desliga',28.78,.0001,0,.1); put('desliga',29.3,.20,0,.62,fo=.03)
put('relogio',29.95,.34,0,.95,fo=.05); put('luz',30.82,.55,0,.25)
# 10 coração
for m in (31,32): put('coracao',(math.pi/2+2*math.pi*m)/6.2-.03,.80,0,.5)
# 11 pequeno
for t,g in ((34.0,.22),(34.6,.30),(35.2,.42)): put('boom',t,g,fo=.8)
put('apaga',34.1,.14,fo=.6)
# 12 pai, mãe
put('pop',36.87,.34); put('pop',37.62,.34)
for t in (38.4,38.85,39.3): put('notas',t,.22,0,1.0,fo=.3,pan=.3)
put('lapis',40.25,.24,.1,1.5,.05,.25,pan=.4); put('pop',41.35,.26,pan=.3); put('pop',41.5,.26,pan=.6)
# 13 vai, eu tô aqui
put('calor',42.15,.34,.2,4.2,.5,1.2); put('pop',44.42,.32); put('brilho',44.5,.28,fo=.6)
# 14-15 valor
put('brilho',48.15,.26,fo=.6); put('quebra',50.42,.62,1.38,1.4,fo=.5); put('boom',50.42,.32,fo=.6); put('whoosh',51.15,.22,0,.8); put('brilho',51.35,.30,fo=.7)
# 16 continua
put('vento',52.5,.30,0,3.5,.4,.9); steps(52.7,55.9,5.4,.42,-.5,.2); put('brilho',54.75,.26,fo=.7)
# 17 abraço
steps(56.0,56.5,5.2,.42,.8,.5); steps(57.0,57.75,5.2,.42,-.8,-.5); put('calor',57.0,.30,.4,4.0,.6,1.0); put('abraco',58.95,.36,4.35,1.2,.05,.4)
# 18 porta
steps(61.05,62.5,5,.44,0,.7); put('porta',61.05,.30,0,1.3,.03,.4,pan=.5); put('porta',62.98-.62,.70,5.4,1.6,.1,.4,pan=.5)
# 19 silêncio
put('relogio',63.35,.26,0,2.62,fo=.05); put('luz',65.97,.75,0,.25); put('relogio',67.0,.12,0,1.9,fo=1); put('coracao',66.9,.0001,0,.1)
v=rd(V); v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N]
# a voz abaixa os efeitos de leve
e=np.convolve(abs(v).mean(1)[::480],np.ones(12)/12,'same'); duck=1-.42*np.clip(e/.06,0,1); duck=np.interp(np.arange(N),np.arange(len(duck))*480,duck)
m=v+env+fx*duck[:,None]; m*=np.interp(np.arange(N)/SR,[0,68,69.4],[1,1,0])[:,None]
print('pico',abs(m).max()); m=np.tanh(m*1.02/.95)*.95 if abs(m).max()>.95 else m
w=wave.open(O,'wb'); w.setparams((2,2,SR,0,'NONE','')); w.writeframes((np.clip(m,-1,1)*32767).astype('<i2').tobytes())
