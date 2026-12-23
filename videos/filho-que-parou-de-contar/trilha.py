"""Trilha original (piano + cordas) em MIDI, 60 bpm, 1 compasso = 4 s."""
import mido,random,sys
random.seed(4); ev=[]
def n(ch,t,d,p,v): t=max(0,t+random.uniform(0,.018)); ev.append((t,1,ch,p,int(v))); ev.append((t+d,0,ch,p,0))
Am,F,Dm,E,Cc,Gg=(45,52,57,60),(41,48,57,60),(38,45,53,57),(40,47,56,59),(48,55,60,64),(43,50,59,62)
bars=[(Am,1),(F,1),(Dm,1),(E,1),(Am,2),(F,2),(Cc,2),(E,2),(Am,2),(Dm,0),(E,0),(F,3),(Gg,3),(Am,3),(F,3),(Dm,1),(Am,0)]
mel=[[(0,76),(2,72)],[(0,72),(3,71)],[(0,69),(2,74)],[(0,71),(2,68)],[(0,76),(1.5,77),(2,76)],[(0,72),(2,69)],[(0,67),(2,72),(3,74)],[(0,71),(2,68)],[(0,69),(2,72)],[(0,74)],[(0,71)],
 [(0,81),(1,79),(2,76),(3,77)],[(0,79),(1,77),(2,74),(3,79)],[(0,84),(1,83),(2,81),(3,76)],[(0,77),(1,76),(2,72),(3,69)],[(0,74),(2,69)],[(0,76)]]
for b,((ch,lv),m) in enumerate(zip(bars,mel)):
    t=b*4; v=[34,42,47,58][lv]
    if lv==0: 
        for p in ch: n(0,t,5,p,v)
    else:
        seq=[0,1,2,3,2,1] if lv<3 else [0,1,2,3,2,3,2,1]
        st=4/len(seq)
        for i,q in enumerate(seq): n(0,t+i*st,4-i*st+.3,ch[q],v-(4 if i else 0))
    for o,p in m: n(0,t+o,2.6,p,v+16)
    if lv>=2:
        for p in ch[1:]: n(1,t,4.1,p,[0,0,34,56][lv])
        if lv==3: n(1,t,4.1,m[0][1]-12,50); n(2,t,4.1,ch[0],50)
n(0,68,1.4,45,26); n(0,67,2.4,69,30)
mf=mido.MidiFile(ticks_per_beat=480); tr=mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=1000000))
for c,p in((0,0),(1,48),(2,42)): tr.append(mido.Message('program_change',channel=c,program=p)); tr.append(mido.Message('control_change',channel=c,control=91,value=95))
L=0
for t,on,c,p,v in sorted(ev):
    k=int(t*480); tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=p,velocity=v,time=k-L)); L=k
mf.save(sys.argv[1])
