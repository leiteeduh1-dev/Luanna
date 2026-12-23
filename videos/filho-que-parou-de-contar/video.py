"""Animação de bonequinhos. Uso: video.py frame T saida.png | video.py seg INICIO FIM saida.mp4"""
import sys,math,random,subprocess
import cairocffi as C
W,H,FPS,DUR=1080,1920,30,69.5
G=1160; YEL=(1,.80,.33); WH=(1,1,1)
def cl(x,a=0,b=1): return max(a,min(b,x))
def ez(t,a,b):
    x=cl((t-a)/(b-a)); return x*x*(3-2*x)
def lp(a,b,k): return a+(b-a)*k
class S:
    def __init__(s,c,T): s.c=c; s.T=T; s.rng=random.Random(int(T*7))
    def j(s,a=1.6): return s.rng.uniform(-a,a)
    def line(s,pts,w=12,col=WH,a=1,close=False,fill=False,dash=None):
        c=s.c; c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND)
        c.set_dash(dash or [])
        c.new_path()
        for i,(x,y) in enumerate(pts): (c.line_to if i else c.move_to)(x+s.j(),y+s.j())
        if close: c.close_path()
        c.set_source_rgba(*col,a)
        if fill: c.fill_preserve()
        c.set_line_width(w); c.stroke(); c.set_dash([])
    def circ(s,x,y,r,col=WH,a=1,w=None,sy=1):
        c=s.c; c.save(); c.translate(x,y); c.scale(1,max(sy,.02)); c.new_path(); c.arc(0,0,r,0,2*math.pi); c.restore()
        c.set_source_rgba(*col,a)
        if w: c.set_line_width(w); c.stroke()
        else: c.fill()
    def glow(s,x,y,r,col=YEL,a=.5):
        if a<=0 or r<=0: return
        g=C.RadialGradient(x,y,0,x,y,r)
        for o,k in((0,1),(.25,.5),(.55,.16),(1,0)): g.add_color_stop_rgba(o,*col,a*k)
        s.c.set_source(g); s.c.rectangle(x-r,y-r,2*r,2*r); s.c.fill()
    def star(s,x,y,r=34,b=1):
        p=1+.07*math.sin(s.T*3.5)
        s.glow(x,y,r*7*p,a=.6*b)
        col=tuple(lp(.36,k,b) for k in YEL)
        pts=[(x+(r if i%2==0 else r*.46)*math.sin(i*math.pi/5),y-(r if i%2==0 else r*.46)*math.cos(i*math.pi/5)) for i in range(10)]
        s.line(pts,8,col,1,True,True)
    def text(s,t,x,y,size,col=WH,a=1,bold=True,fam="Montserrat"):
        c=s.c; c.select_font_face(fam,C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD if bold else C.FONT_WEIGHT_NORMAL); c.set_font_size(size)
        e=c.text_extents(t); c.move_to(x-e[4]/2,y); c.set_source_rgba(*col,a); c.show_text(t)
    def bubble(s,x,y,w,h,lines,tail,k=1,size=46,a=1):
        """balão com ponta em tail"""
        if k<=0 or a<=0: return
        c=s.c; c.save(); c.translate(*tail); c.scale(k,k); c.translate(-tail[0],-tail[1])
        c.push_group(); r=44
        d=1 if tail[0]>x else -1
        bx=cl(tail[0]-d*30,x-w/2+80,x+w/2-80)
        s.line([(bx-26,y+h/2-6),tail,(bx+26,y+h/2-6)],6,WH,1,True,True)
        c.new_path()
        for cx,cy,q in((x+w/2-r,y-h/2+r,-1),(x+w/2-r,y+h/2-r,0),(x-w/2+r,y+h/2-r,1),(x-w/2+r,y-h/2+r,2)): c.arc(cx,cy,r,q*math.pi/2,(q+1)*math.pi/2)
        c.close_path(); c.set_source_rgb(*WH); c.fill()
        for i,t in enumerate(lines): s.text(t,x,y+size*.36+(i-(len(lines)-1)/2)*size*1.2,size,(0,0,0))
        c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()
    def ground(s,x0=90,x1=990,a=.45): s.line([(x0,G+8),(x1,G+8)],5,a=a)
    def heart(s,x,y,r,col,a=1):
        c=s.c; c.new_path(); c.move_to(x,y+r); c.curve_to(x-r*1.7,y-r*.2,x-r*.8,y-r*1.3,x,y-r*.4); c.curve_to(x+r*.8,y-r*1.3,x+r*1.7,y-r*.2,x,y+r); c.set_source_rgba(*col,a); c.fill()
    def trophy(s,x,y,k=1):
        c=s.c; c.save(); c.translate(x,y); c.scale(k,k)
        s.line([(-34,-80),(34,-80),(24,-30),(0,-14),(-24,-30)],8,close=True,fill=True)
        s.line([(-34,-70),(-58,-62),(-48,-38),(-26,-34)],8); s.line([(34,-70),(58,-62),(48,-38),(26,-34)],8)
        s.line([(0,-14),(0,8)],10); s.line([(-26,10),(26,10)],14); c.restore()
    def fig(s,x,y=G,k=1,kind='kid',d=1,hands=((28,125),(-28,125)),feet=((30,0),(-30,0)),hip=165,mood='neutral',look=1,lean=0,tilt=0,back=False,a=1,tear=0,headdy=0):
        """d: direção; hands: (frente,baixo) em relação ao ombro; feet: (frente,altura do chão)"""
        c=s.c; c.push_group(); c.save(); c.translate(x,y); c.scale(k*d,k)
        T=s.T; br=math.sin(T*2+x)*2.5
        hp=(0,-hip); sh=(lean,-hip-135+br); hd=(lean*1.35+tilt*.8,sh[1]-82+headdy); R=74
        def ik(p,q,l,sg):
            dx,dy=q[0]-p[0],q[1]-p[1]; D=math.hypot(dx,dy) or 1
            if D>2*l: q=(p[0]+dx/D*2*l,p[1]+dy/D*2*l); dx,dy=q[0]-p[0],q[1]-p[1]; D=2*l
            h=math.sqrt(max(0,l*l-D*D/4))*sg
            return [p,((p[0]+q[0])/2-dy/D*h,(p[1]+q[1])/2+dx/D*h),q]
        parts=[]
        w=17
        for fx,fh in feet:
            L=ik(hp,(fx,-fh-6),82.5,-1); parts.append(L+[(L[2][0]+22,L[2][1])])
        parts.append([hp,sh])
        arms=[ik((sh[0],sh[1]+16),(sh[0]+hx,sh[1]+16+hy),66,1) for hx,hy in hands]
        dress=[(sh[0]-16,sh[1]+6),(sh[0]+16,sh[1]+6),(hp[0]+58,hp[1]+52),(hp[0]-58,hp[1]+52)]
        shirt=[(sh[0]-36,sh[1]+8),(sh[0]+36,sh[1]+8),(hp[0]+28,hp[1]+6),(hp[0]-28,hp[1]+6)]
        for p in parts: s.line(p,w+14,(0,0,0))
        for p in parts: s.line(p,w)
        if kind=='mom': s.line(dress,26,(0,0,0),1,True); s.line(dress,12,WH,1,True,True)
        if kind=='dad':
            s.line(shirt,26,(0,0,0),1,True); s.line(shirt,12,WH,1,True,True)
            if not back: s.line([(sh[0]+4,sh[1]+14),(sh[0]*.6+4,sh[1]+78)],9,(0,0,0))
        for p in arms: s.line(p,w+12,(0,0,0))
        for p in arms: s.line(p,w)
        c.save(); c.translate(*hd); c.rotate(tilt*.012)
        if kind=='mom':
            hair=[(-80,-6),(80,-6),(88,58),(60,72),(-60,72),(-88,58)]
            s.circ(0,-4,95,(0,0,0)); s.line(hair,26,(0,0,0),1,True); s.circ(0,-4,87,(.62,.62,.62)); s.line(hair,12,(.62,.62,.62),1,True,True)
        s.circ(0,0,R+8,(0,0,0)); s.circ(0,0,R)
        if kind=='kid': s.line([(-10,-R),(-2,-R-24),(8,-R-4),(22,-R-22),(26,-R+4)],9)
        if kind=='mom':
            if back: s.circ(0,-2,R+10,(.62,.62,.62))
            else:
                c.new_path(); c.arc(0,0,R+2,math.pi*1.08,math.pi*1.92); c.close_path(); c.set_source_rgb(.62,.62,.62); c.fill()
        if kind=='dad': 
            c.new_path(); c.arc(0,0,R+3,math.pi*1.14,math.pi*1.86); c.close_path(); c.set_source_rgb(.45,.45,.45); c.fill()
        if not back:
            o=look*20; blk=(0,0,0); bl=(T*1.0+x*.013)%3.7<.13
            ey=2
            for q in(-1,1):
                ex=o+q*25
                if mood=='closed' or mood=='happy' and False: s.line([(ex-11,ey),(ex,ey+7),(ex+11,ey)],6,blk)
                elif mood=='joy': s.line([(ex-11,ey+5),(ex,ey-6),(ex+11,ey+5)],6,blk)
                elif bl: s.line([(ex-9,ey),(ex+9,ey)],6,blk)
                else: s.circ(ex,ey,8.5,blk)
                if mood in('sad','closed'): s.line([(ex-q*13,ey-27),(ex+q*13,ey-17)],6,blk)
                if mood=='angry': s.line([(ex-q*13,ey-16),(ex+q*13,ey-28)],7,blk)
            c.set_line_width(6); c.set_source_rgb(0,0,0); c.new_path()
            if mood in('sad','closed'): c.arc(o,50,14,math.pi*1.15,math.pi*1.85); c.stroke()
            elif mood in('happy','joy'): c.arc(o,34 if kind=='dad' else 26,18,math.pi*.1,math.pi*.9); c.stroke()
            elif mood=='angry': s.line([(o-13,42),(o+13,38)],6,blk)
            else: s.line([(o-10,38),(o+10,38)],6,blk)
            if kind=='dad': s.line([(o-20,29),(o,22),(o+20,29)],9,(.35,.35,.35))
            if tear:
                p=(T*.6)%1; s.circ(o+27,14+p*42,7.5,(.35,.66,1),tear*(1-p*.5),sy=1.3)
        c.restore(); c.restore(); c.pop_group_to_source(); c.paint_with_alpha(a)
        P=lambda p:(x+d*k*p[0],y+k*p[1])
        return dict(h=[P(q[2]) for q in arms],head=P(hd),sh=P(sh),hip=P(hp))
def walk(t,v=5.2,amp=46):
    q=t*v; return dict(feet=((math.sin(q)*amp,max(0,math.cos(q))*22),(-math.sin(q)*amp,max(0,-math.cos(q))*22)),hands=((-math.sin(q)*48,118),(math.sin(q)*48,118)))
SIT=dict(hip=92,feet=((92,0),(74,0)))
def chair(s,x,d=1,k=1,a=.75):
    s.line([(x-d*42*k,G-215*k),(x-d*42*k,G)],8,a=a); s.line([(x-d*42*k,G-82*k),(x+d*44*k,G-82*k),(x+d*44*k,G)],8,a=a)
def house(s,k=1,col=WH,a=1):
    P=[(150,G+8),(150,690),(90,690),(540,350),(990,690),(930,690),(930,G+8),(150,G+8)]
    L=[math.dist(P[i],P[i+1]) for i in range(7)]; tot=sum(L)*k; out=[P[0]]
    for i,l in enumerate(L):
        if tot<=0: break
        f=min(1,tot/l); out.append((lp(P[i][0],P[i+1][0],f),lp(P[i][1],P[i+1][1],f))); tot-=l
    if len(out)>1: s.line(out,11,col,a)
    if k>=1: pass
def lamp(s,x,y0,y1,b):
    s.line([(x,y0),(x,y1)],5,a=.6); s.line([(x-46,y1+34),(x-20,y1),(x+20,y1),(x+46,y1+34)],8,close=True,fill=True)
    if b>0:
        s.circ(x,y1+42,16,YEL,b); s.glow(x,y1+60,430,a=.38*b)
def crowd(s,t,fn): pass
# ---------- cenas ----------
def c1(s,t):
    c=s.c; z=lp(1,1.10,ez(t,1,5.2)); c.translate(540,800); c.scale(z,z); c.translate(-540,-800)
    house(s,ez(t,-.3,1.5)); a=ez(t,.7,1.5)
    c.push_group()
    s.line([(520,700),(520,G)],8,a=.55); lamp(s,725,535,640,1)
    s.fig(660,k=.92,kind='dad',d=1,back=True,hands=((30,120),(-34,118))); s.fig(830,k=.88,kind='mom',d=1,back=True)
    s.fig(300,k=.74,d=-1,mood='sad',look=.2,tilt=14,headdy=10,hands=((80,72),(66,84)),hip=22,feet=((78,0),(66,0)),tear=ez(t,2.2,2.8))
    c.pop_group_to_source(); c.paint_with_alpha(a)
def c2(s,t):
    s.ground(); u=ez(t,5.1,7.0); b=lp(1,.25,ez(t,9.1,10.0)); k=ez(t,8.85,9.1)
    x=lp(-60,400,u); w=walk(t) if u<1 else {}
    up=lp(-20,60,ez(t,9.2,10.1))
    h=dict(feet=w.get('feet',((30,0),(-30,0))),hands=((96,up),(70,up+14)))
    r=s.fig(x,k=.82,d=1,mood='happy' if t<9.15 else 'sad',tilt=0 if t<9.2 else 10,**h)
    s.star(r['h'][0][0]+12,r['h'][0][1]-44,34,b)
    wv=math.sin(t*11)*20*ez(t,8.8,9)*(1-ez(t,10,10.3))
    s.fig(800,k=1.18,kind='dad',d=-1,mood='angry' if t>8.3 else 'neutral',hands=((lp(30,108,ez(t,8.6,9)),lp(125,-8,ez(t,8.6,9))+wv),(-34,122)))
    s.bubble(560,440,640,190,['“Isso não','dá futuro.”'],(745,590),k,58)
def c3(s,t):
    s.ground(); b=lp(.8,.18,ez(t,12.9,13.8)); k=ez(t,12.8,13.05)
    s.glow(860,870,330,WH,.30*ez(t,12.7,13.1))
    a=ez(t,12.7,13.1)
    if a: 
        s.line([(780,G),(780,G-120),(940,G-120),(940,G)],9,a=a)
        r=s.fig(860,G-124,k=.66,d=-1,mood='joy',look=0,hands=((104,-62),(-50,110)),a=a)
        s.c.push_group(); s.trophy(r['h'][0][0],r['h'][0][1]-6,.8); s.c.pop_group_to_source(); s.c.paint_with_alpha(a)
    r=s.fig(lp(130,220,ez(t,10.5,11.4)),k=.80,d=1,mood='neutral' if t<12.9 else 'sad',tilt=10*ez(t,13,13.5),hands=((92,lp(-6,60,ez(t,13,13.7))),(66,30)))
    s.star(r['h'][0][0]+12,r['h'][0][1]-42,30,b)
    p=ez(t,12.5,12.9)
    s.fig(530,k=1.08,kind='mom',d=1 if t>12.6 else -1,mood='neutral',hands=((lp(30,125,p),lp(125,-30,p)),(-30,122)))
    s.bubble(450,460,690,190,['“Olha o filho','do fulano.”'],(560,630),k,58)
def c4(s,t):
    s.ground(); f=ez(t,14.5,15.0)
    sp=ez(t,15.3,15.8); s.glow(540,1000,420,WH,.22*sp)
    for i,(x,d,kd,k) in enumerate(((95,1,'dad',.86),(245,1,'mom',.80),(850,-1,'dad',.80),(995,-1,'mom',.86))):
        a=ez(t,15.35+i*.12,15.7+i*.12)
        s.fig(x-d*60*(1-a),k=k,kind=kd,d=d,mood='angry' if i%2 else 'neutral',hands=((118,40+6*math.sin(t*9+i)),(-30,120)),a=a)
    for i in range(6):
        x=130+i*164; a=ez(t,15.7+i*.05,16+i*.05)*.8; y=440+40*math.sin(i*2.3); bl=.1 if (t*1.3+i*.37)%2<.1 else .55
        s.circ(x,y,46,WH,a,7,sy=bl); s.circ(x+(540-x)*.03,y+5,13,WH,a)
    # caído
    q=s.c; q.save(); q.translate(355,G); q.rotate(f*1.42); q.translate(-355,-G)
    s.fig(355,G-22*f,k=.8,d=1,mood='sad',tear=sp,hands=((60,lp(120,-60,f)),(-20,lp(120,60,f)))); q.restore()
def c5(s,t):
    s.ground(); j=ez(t,17.1,17.5); m=ez(t,18.5,19.5)
    s.glow(540,860,420,a=.35*j*(1-m))
    hop=abs(math.sin((t-17.1)*6))*30*(1-ez(t,17.9,18.3))
    r=s.fig(540,G-hop,k=.86,d=1,look=0,mood='joy' if t<18.6 else 'sad',tilt=8*m,hands=((lp(112,58,m),lp(-62,100,m)),(lp(-104,-30,m),lp(-62,120,m))))
    s.trophy(r['h'][0][0],r['h'][0][1]-10+14*m,.9)
    s.fig(180,k=1.12,kind='dad',d=-1,back=True,hands=((60,60),(40,70))); s.fig(910,k=1.06,kind='mom',d=1,back=True,hands=((60,60),(40,70)))
    for x in(112,980): s.glow(x,890,150,(.6,.8,1),.45); s.line([(x-16,862),(x+16,862),(x+16,915),(x-16,915)],6,(.75,.88,1),1,True,True)
    a=ez(t,18.7,19.2); 
    if a: s.text('.  .  .',540,520,110,WH,.75*a)
def c6(s,t):
    c=s.c; z=lp(1.9,2.1,ez(t,20,22)); c.translate(540,850); c.scale(z,z); c.translate(-540,-905)
    s.fig(540,G,k=.95,look=0,mood='closed' if t>21.1 else 'sad',tilt=6,tear=1)
    g=C.LinearGradient(0,1010,0,1130); g.add_color_stop_rgba(0,0,0,0,0); g.add_color_stop_rgba(1,0,0,0,1); c.set_source(g); c.rectangle(0,1005,1080,900); c.fill()
def c7(s,t):
    s.ground(); b=ez(t,22.3,23.2); s.glow(540,850,520,a=.25*b)
    for i,(x,d,k) in enumerate(((130,1,.95),(300,1,1.0),(790,-1,1.0),(955,-1,.95))):
        cp=22*abs(math.sin(t*9+i)); hop=10*abs(math.sin(t*5+i))
        s.fig(x,G-hop,k=k,kind='guy',d=d,mood='joy',hands=((78,10+cp),(78,34-cp)))
    r=s.fig(540,k=.82,look=0,mood='happy',hands=((112,-56),(-34,112)))
    s.star(r['h'][0][0]+10,r['h'][0][1]-44,40,lp(.35,1,b))
def c8(s,t):
    s.ground(); u=ez(t,24.3,26.3); b=1-.85*ez(t,25.4,26)
    w=walk(t,5,34)
    s.fig(700+u*130,k=1.1,kind='dad',d=1,back=True,**w); s.fig(880+u*150,k=1.04,kind='mom',d=1,back=True,**walk(t+.5,5,34))
    r=s.fig(270,k=.82,d=1,mood='sad',tear=ez(t,25.3,25.7),hands=((lp(30,120,ez(t,24.4,25)),lp(120,24,ez(t,24.4,25))),(-40,60)))
    s.star(r['h'][1][0]-6,r['h'][1][1]-40,30,b)
def c9(s,t):
    # fui parando / contar / chamar / esperar
    s.ground()
    if t<28.75:
        k=ez(t,26.4,26.8); a=1-ez(t,27.9,28.5)
        s.bubble(620,560,430,230,['']*1,(500,760),k,60,a)
        if k>.6:
            n=3
            for i in range(n): s.circ(530+i*90,560+8*math.sin(t*5-i),22,(0,0,0),a)
        s.fig(440,k=.95,look=.6,mood='neutral' if t<27.8 else 'sad',tilt=8*ez(t,27.8,28.3))
    elif t<29.95:
        on=1-ez(t,29.25,29.5)
        r=s.fig(440,k=.95,look=.8,d=1,mood='sad',tilt=8,hands=((96,20),(-30,120)))
        x,y=r['h'][0]; s.glow(x+20,y-40,260,(.5,.75,1),.55*on)
        s.line([(x-24,y-90),(x+50,y-90),(x+50,y+34),(x-24,y+34)],8,WH,1,True); s.line([(x-16,y-80),(x+42,y-80),(x+42,y+24),(x-16,y+24)],2,(.55,.8,1),on,True,True)
        s.bubble(750,500,430,170,['Mãe, Pai…'],(x+36,y-130),1,56,on)
    else:
        g=ez(t,30.84,30.9)
        chair(s,430); lamp(s,470,300,520,1-g)
        s.fig(425,k=.88,d=1,mood='sad',look=.7,tilt=6,hands=((70,82),(60,88)),**SIT)
        s.circ(800,600,96,WH,1,10)
        q=t*2.2; s.line([(800,600),(800+66*math.sin(q),600-66*math.cos(q))],8); q/=6; s.line([(800,600),(800+42*math.sin(q),600-42*math.cos(q))],10)
def c10(s,t):
    s.ground(); p=1+.13*max(0,math.sin(t*6.2))**3
    r=s.fig(540,k=1.05,look=0,mood='closed',tilt=5,hands=((22,42),(-40,118)))
    x,y=r['sh']; s.glow(x+20,y+66,270*p,(1,.25,.3),.6); s.heart(x+20,y+66,38*p,(1,.27,.32))
def c11(s,t):
    u=ez(t,33.9,35.9); house(s,1,a=lp(.5,1,u))
    s.fig(300,k=lp(1,1.42,u),kind='dad',d=1,mood='angry',tilt=18,hands=((40,118),(-34,118)))
    s.fig(790,k=lp(.95,1.36,u),kind='mom',d=-1,mood='angry',tilt=18,hands=((-24,104),(30,110)))
    s.fig(545,k=lp(.82,.30,u),look=0,mood='sad',tear=1)
def c12(s,t):
    s.ground()
    m=ez(t,38.3,38.7)*(1-ez(t,39.9,40.3)); q=ez(t,40.2,40.8)*(1-ez(t,42.4,42.8))
    rd=random.Random(3)
    s.fig(700,k=1.14,kind='dad',d=-1,mood='neutral'); s.fig(905,k=1.08,kind='mom',d=-1,mood='neutral')
    talk=ez(t,36.8,37.2)
    s.fig(235,k=.84,d=1,mood='sad',tear=ez(t,42.6,43),hands=((lp(30,86,talk),lp(120,40,talk)+8*math.sin(t*4)),(-30,118)))
    if t<38.2:
        s.bubble(300,560,270,150,['Pai…'],(290,760),ez(t,36.85,37.1)*(1-ez(t,37.4,37.6)),62)
        s.bubble(300,560,270,150,['Mãe…'],(290,760),ez(t,37.6,37.8),62,1-ez(t,38,38.2))
    if m>0:
        for i in range(16):
            x=rd.uniform(110,970); y=rd.uniform(-900,500)+(t-38.3)*620; an=math.sin(t*3+i)*.5; c=s.c
            if y>G-40: continue
            c.save(); c.translate(x,y); c.rotate(an); s.line([(-52,-27),(52,-27),(52,27),(-52,27)],7,(.62,.62,.62),m,True); s.text('$',0,16,42,(.62,.62,.62),m); c.restore()
    if q>0:
        for hx in(690,895):
            pts=[]
            for i in range(int(90*ez(t,40.2,41.6))): 
                an=i*.62; rr=30+34*math.sin(i*.37+hx); pts.append((hx+rr*math.cos(an)*1.25,590+rr*math.sin(an*1.13)))
            if len(pts)>1: s.line(pts,5,(.75,.75,.75),q)
            s.text('?',hx,500,84,WH,q*ez(t,41.2,41.6))
def c13(s,t):
    # imaginado
    a=ez(t,44.35,44.7); s.glow(540,820,760,a=.42*a)
    s.ground()
    p=ez(t,44.35,44.9)
    s.fig(lp(790,712,p),k=1.18,kind='dad',d=-1,mood='happy',hands=((118,36),(-30,120)))
    s.fig(lp(290,350,p),k=1.1,kind='mom',d=1,mood='happy',hands=((112,58),(-30,120)))
    r=s.fig(530,k=.82,look=0,mood='joy',hands=((22,58),(-22,58))); s.star(530,r['h'][0][1]-8,34,1)
    s.bubble(560,420,620,200,['“Vai.','Eu tô aqui.”'],(690,570),ez(t,44.4,44.65),62)
def c14(s,t):
    s.ground(); u=ez(t,48.1,48.7)
    c=s.c; z=lp(1.2,1.32,ez(t,46,49)); c.translate(540,G); c.scale(z,z); c.translate(-540,-G)
    s.glow(540,1000,300,a=.3*u)
    s.fig(540,k=.95,look=0,tilt=10*(1-u),mood='closed' if t<48.15 else 'neutral',hands=((20,56),(-20,56))); s.star(540,G-250,28,lp(.12,.75,u))
def c15(s,t):
    # régua de valor quebra
    s.ground(); br=ez(t,50.4,51.2); u=ez(t,51.1,52.5)
    s.glow(480,850,lp(200,620,u),a=.45*u)
    r=s.fig(480,k=lp(.6,1.12,u),look=0,mood='sad' if t<51 else 'happy',hands=((lp(40,118,u),lp(120,-20,u)),(-34,118)))
    s.star(r['h'][0][0]+14,r['h'][0][1]-46,lp(22,42,u),lp(.3,1,u))
    rd=random.Random(5)
    for i in range(8):
        y=G-(i+1)*72; dx=br*rd.uniform(60,260); dy=br**2*rd.uniform(200,500); c=s.c
        c.save(); c.translate(790+dx,y+36+dy); c.rotate(br*rd.uniform(-1.5,1.5)); a=1-ez(t,50.8,51.7)
        s.line([(-34,-36),(34,-36),(34,36),(-34,36)],7,WH,a,True); s.line([(-34,0),(-6,0)],6,a=a); c.restore()
def c16(s,t):
    # subindo o morro
    c=s.c; t0=52.6; u=(t-t0)/3.4; sl=-.36
    c.save(); c.translate(0,0)
    yy=lambda x:G+60+(x-150)*sl
    s.line([(0,yy(0)),(1080,yy(1080))],9)
    for i in range(9):
        x=(i*150-(t-t0)*70)%1200-60; s.line([(x,yy(x)+36),(x+36,yy(x+36)+36)],5,a=.35)
    for i in range(7):
        x=1150-((t-t0)*900+i*260)%1500; y=400+i*85; s.line([(x,y),(x+130,y+6)],4,a=.35*(1-ez(t,54.7,55.2)))
    x=lp(230,640,cl(u)); w=walk(t,5.4,46)
    s.glow(x+80,yy(x)-300,640,a=.3)
    r=s.fig(x,yy(x)-4,k=.9,d=1,mood='neutral' if t<54.6 else 'happy',lean=20,feet=[(a,b-a*sl*.9+10*(a>0)) for a,b in w['feet']],hands=((104,-60),(-50,90)))
    s.star(r['h'][0][0]+14,r['h'][0][1]-46,40,lp(.6,1,u)); c.restore()
def c17(s,t):
    s.ground(); b=ez(t,58.7,59.4); s.glow(540,860,680,a=.45*b)
    pd=ez(t,56.0,56.5); pm=ez(t,57.2,57.7)
    xd=lp(lp(1150,860,pd),655,b); xm=lp(lp(-220,220,pm),425,b)
    s.fig(xd,k=1.16,kind='dad',d=-1,mood='closed' if b>.9 else 'neutral',lean=30*b,tilt=8*b,hands=((lp(30,128,b),lp(120,66,b)),(lp(-30,90,b),lp(120,100,b))),**(dict(feet=walk(t)['feet']) if pd<1 or 0<b<1 else {}))
    s.fig(xm,k=1.08,kind='mom',d=1,mood='closed' if b>.9 else 'neutral',lean=30*b,tilt=8*b,hands=((30,122),(-30,122)),**(dict(feet=walk(t)['feet']) if pm<1 or 0<b<1 else {}))
    r=s.fig(540,k=.80,look=0,mood='sad' if b<.5 else 'joy',hands=((20,56),(-20,56)))
    ab=cl((b-.86)/.14)
    if ab>0:
        for y0,x1,x2 in((-20,450,605),(26,632,478)): s.line([(x1,r['sh'][1]+y0+30),(x2,r['sh'][1]+y0+44)],31,(0,0,0),ab); s.line([(x1,r['sh'][1]+y0+30),(x2,r['sh'][1]+y0+44)],18,WH,ab)
    s.star(540,r['hip'][1]+(-10 if b>.3 else -50),32,lp(.4,1,b))
def c18(s,t):
    s.ground(); u=ez(t,61,62.8)
    s.line([(790,G),(790,690),(990,690),(990,G)],10); s.glow(890,930,260,WH,.12)
    s.fig(170,k=1.1,kind='dad',d=1,mood='sad',hands=((lp(30,112,ez(t,61.8,62.3)),lp(120,26,ez(t,61.8,62.3))),(-30,120)))
    s.fig(345,k=1.04,kind='mom',d=1,mood='sad',hands=((44,18),(20,28)))
    x=lp(540,890,u); r=s.fig(x,k=.86,d=1,mood='sad',back=t>61.9,a=1-ez(t,62.25,62.7),**walk(t,5,40))
    a=1-ez(t,62.25,62.7); bx,by=r['sh']; s.line([(bx-62,by+16),(bx-14,by+16),(bx-14,by+96),(bx-62,by+96)],16,(0,0,0),a,True); s.line([(bx-62,by+16),(bx-14,by+16),(bx-14,by+96),(bx-62,by+96)],9,WH,a,True,True)
def c19(s,t):
    c=s.c; z=lp(1.08,.94,ez(t,63.1,68)); c.translate(540,800); c.scale(z,z); c.translate(-540,-800)
    off=1 if t>66.0 else 0; dim=.32 if off else 1
    c.push_group(); house(s); lamp(s,540,400,560,0 if off else 1)
    s.line([(330,G-150),(750,G-150)],11); s.line([(370,G-150),(370,G)],9); s.line([(710,G-150),(710,G)],9)
    chair(s,250); chair(s,830,-1); chair(s,540,1,.0) if 0 else None
    for q in(468,612): s.line([(q,G-330),(q,G-158)],9)
    for q in(325,275,225): s.line([(468,G-q),(612,G-q)],8)
    s.fig(250,k=.86,kind='dad',d=1,mood='sad',tilt=12,headdy=6,hands=((60,86),(56,92)),**SIT); s.fig(830,k=.82,kind='mom',d=-1,mood='closed',tilt=12,headdy=6,tear=1,hands=((60,86),(56,92)),**SIT)
    c.pop_group_to_source(); c.paint_with_alpha(dim)
    if off: s.star(540,G-186,16,.28+.12*math.sin(t*2))
SC=[(0,c1),(5.0,c2),(10.4,c3),(14.25,c4),(16.85,c5),(20.0,c6),(21.9,c7),(24.05,c8),(26.25,c9),(31.2,c10),(33.55,c11),(36.7,c12),(44.3,c13),(46.0,c14),(49.05,c15),(52.65,c16),(55.95,c17),(60.95,c18),(63.2,c19),(DUR,None)]
CAP=[l.split('|') for l in """0|Sabe qual é o *silêncio*|que mais dói?
3.36|É o de dentro|de *casa*.
5.18|Um dia eu cheguei|com um *sonho* na mão
7.56|e ouvi:
8.92|“Isso não dá *futuro*.”
10.62|Eu tentei de novo
11.38|e ouvi:
12.84|“Olha o filho|do *fulano*.”
14.44|Eu errei,
14.98|e *todo mundo* viu.
17.08|Eu acertei…
17.95|e *ninguém* falou nada.
20.22|E o mais difícil|é isso:
22.0|gente de fora|*acreditou* em mim.
24.2|E quem me viu nascer…
25.55|*não*.
26.35|Aí eu fui parando.
27.7|Parei de *contar*,
28.85|parei de *chamar*,
30.0|parei de *esperar*.
31.32|Não é que eu|deixei de *amar*.
32.92|É que eu cansei
33.75|de me sentir *pequeno*
34.82|dentro da minha|própria casa.
36.9|Pai…
37.6|mãe…
38.36|eu não precisava|de dinheiro.
40.1|Eu não precisava que vocês|entendessem tudo.
42.64|Eu só precisava *ouvir*:
44.44|*“Vai. Eu tô aqui.”*
46.12|E se você também|nunca ouviu isso,
48.1|*escuta agora*:
49.14|a falta de apoio deles
50.42|não é a medida|do seu *valor*.
52.76|*Continua*,
53.52|mesmo com medo,
54.72|mesmo sem aplauso.
56.0|E se você é *pai*,
57.62|se você é *mãe*,
58.7|*abraça* o sonho|do seu filho hoje.
61.0|Porque um dia|ele para de contar…
62.9|e a casa fica|em *silêncio*.
67.2|""".split('\n')]
# ---------- partículas e reforços ----------
GR=(.7,.7,.7); RED=(1,.3,.35)
def burst(s,x,y,t0,n=22,v=520,col=(YEL,),g=900,life=1.0,size=9,seed=1,up=.35,kind='dot'):
    d=s.T-t0
    if not 0<=d<life: return
    q=random.Random(seed)
    for i in range(n):
        an=q.uniform(0,2*math.pi); sp=q.uniform(.35,1)*v; k=(1-math.exp(-3*d))/3
        px=x+math.cos(an)*sp*k; py=y+(math.sin(an)-up)*sp*k+g*d*d/2; a=(1-d/life)**.7; z=size*q.uniform(.5,1.2); c=q.choice(col)
        if kind=='dot': s.circ(px,py,z*(1-.5*d/life),c,a)
        elif kind=='conf':
            w=z*1.5*abs(math.cos(d*9+i))+2; s.line([(px-w,py-z*.7),(px+w,py+z*.7)],z,c,a)
        else: s.line([(px,py),(px-math.cos(an)*z*3,py-math.sin(an)*z*3)],5,c,a)
def embers(s,x,y,n=14,a=1,w=90,h=260,col=YEL,sp=.45,size=6,seed=2):
    q=random.Random(seed)
    for i in range(n):
        p=(s.T*sp*q.uniform(.7,1.3)+q.random())%1
        s.circ(x+q.uniform(-w,w)+18*math.sin(s.T*2+i),y-p*h,size*q.uniform(.5,1.1),col,a*math.sin(p*math.pi))
def hearts(s,x,y,a,n=7):
    q=random.Random(9)
    for i in range(n):
        p=(s.T*.35+q.random())%1; s.heart(x+q.uniform(-230,230)+16*math.sin(s.T*2+i),y-p*330,q.uniform(11,21),RED,a*math.sin(p*math.pi)*.9)
def marks(s,x,y,t0,t1,d=1):
    a=ez(s.T,t0,t0+.1)*(1-ez(s.T,t1-.15,t1)); z=1+.18*math.sin(s.T*26)
    if a>0:
        for an in(-1.25,-.7,-.15): s.line([(x+d*math.cos(an)*22*z,y+math.sin(an)*22*z),(x+d*math.cos(an)*66*z,y+math.sin(an)*66*z)],10,RED,a)
def excl(s,x,y,t0):
    k=cl((s.T-t0)/.16); k=k*(1+.5*(1-k))
    if k>0: s.text('!',x,y,92*k,YEL,min(1,k))
def ring(s,x,y,t0,col=WH,R=300,life=.6,w=10):
    d=(s.T-t0)/life
    if 0<=d<1: s.circ(x,y,20+R*(1-(1-d)**3),col,(1-d)*.8,w*(1-d)+1)
BEAT=[(math.pi/2+2*math.pi*m)/6.2 for m in(31,32)]
def extra(s,t):
    if t<5: 
        embers(s,725,1000,10,.35*ez(t,1.2,2),150,330,WH,.12,3)
    elif t<10.4:
        u=ez(t,5.1,7); b=1-ez(t,9.1,9.4); embers(s,lp(-60,400,u)+88,880,16,b,60,230)
        burst(s,488,868,9.2,30,620,kind='dot'); burst(s,488,868,9.2,12,760,kind='ray',g=300,life=.55); marks(s,880,560,8.95,10.2)
    elif t<14.25:
        embers(s,300,930,8,.7*(1-ez(t,12.9,13.1)),50,180); burst(s,305,935,13.25,22,480,seed=4)
        burst(s,860,560,12.95,34,720,(WH,GR,YEL),700,1.3,11,5,.6,'conf')
    elif t<16.85:
        burst(s,640,G-8,14.97,30,620,(GR,WH),500,.8,13,6,.5); ring(s,660,G-30,14.97,R=330)
        for i,x in enumerate((95,245,850,995)): excl(s,x,690+10*math.sin(t*8+i),15.75+i*.08)
    elif t<20:
        for k in range(3): burst(s,(700,360,560)[k],(620,560,470)[k],17.2+k*.16,26,680,(YEL,WH,GR),620,1.5,12,10+k,.7,'conf')
    elif t<21.9: pass
    elif t<24.05:
        embers(s,640,830,22,ez(t,22.4,22.9),240,420); burst(s,640,790,22.85,34,720,(YEL,WH),600,1.3,11,20,.6,'conf')
        for i,(x,y) in enumerate(((190,860),(365,850),(720,850),(890,860))):
            if math.sin(t*9+i)<-.2 or math.sin(t*9+i)>.9: pass
            else: s.line([(x-26,y-40),(x-34,y-62)],6,a=.7); s.line([(x+26,y-40),(x+34,y-62)],6,a=.7)
    elif t<26.25:
        burst(s,232,880,25.58,26,560,seed=8); ring(s,540,850,25.58,GR,700,.7,8)
    elif t<28.75:
        burst(s,620,560,28.02,26,640,(WH,GR),700,.7,12,12); ring(s,620,560,28.02,R=260,life=.4)
    elif t<29.95:
        if t<29.3:
            for k in range(3):
                p=((t-28.75)*1.8+k/3)%1; c=s.c; c.new_path(); c.arc(560,870,60+p*130,-.7,.7); c.set_source_rgba(.55,.8,1,(1-p)*.8); c.set_line_width(8); c.stroke()
        burst(s,560,870,29.32,14,380,((.55,.8,1),),500,.6,8,13)
    elif t<31.2:
        # janela: os dias passam
        p=(t-29.95)*1.5; x0,y0,x1,y1=690,820,920,1040; day=.5+.5*math.sin(p*2*math.pi); c=s.c
        c.save(); c.rectangle(x0,y0,x1-x0,y1-y0); c.set_source_rgb(.10+.35*day,.14+.42*day,.25+.45*day); c.fill_preserve(); c.clip()
        q=(p*2)%1; s.circ(x0-30+q*290,y1-60-math.sin(q*math.pi)*110,27,YEL if int(p*2)%2==0 else (.93,.93,1)); c.restore()
        s.line([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],10,close=True); s.line([((x0+x1)/2,y0),((x0+x1)/2,y1)],6); s.line([(x0,(y0+y1)/2),(x1,(y0+y1)/2)],6)
        if t>30.86: c.rectangle(0,0,W,H); c.set_source_rgba(0,0,0,.45); c.fill()
    elif t<33.55:
        for b in BEAT: ring(s,560,905,b,RED,420,.8,12)
    elif t<36.7: pass
    elif t<44.3: pass
    elif t<46: embers(s,540,1080,34,ez(t,44.4,44.8),380,560); hearts(s,540,760,ez(t,44.8,45.2)); burst(s,540,930,44.5,30,700,(YEL,WH),200,1,9,15)
    elif t<49.05: embers(s,540,950,20,ez(t,48.1,48.5),130,380); burst(s,540,855,48.2,20,460,seed=16)
    elif t<52.65:
        for k in range(4): burst(s,800,G-90-k*150,50.42+k*.05,14,560,(WH,GR),900,.9,11,30+k)
        burst(s,620,820,51.35,34,720,(YEL,WH),300,1.1,10,17); embers(s,600,900,20,ez(t,51.4,51.9),200,420)
    elif t<55.95:
        q=random.Random(21); w=1-.8*ez(t,54.7,55.3)
        for i in range(16):
            x=1250-((t*q.uniform(420,800)+q.uniform(0,1500))%1500); y=q.uniform(380,1120)+30*math.sin(t*4+i); an=t*6+i
            s.line([(x,y),(x+16*math.cos(an),y+16*math.sin(an))],8,GR,.75*w)
        for i in range(18):
            s.circ(q.uniform(60,1020),q.uniform(200,620),q.uniform(3,6),WH,ez(t,54.2+i*.05,54.6+i*.05)*(.55+.45*math.sin(t*5+i)))
    elif t<60.95:
        a=ez(t,59.2,59.7); hearts(s,540,760,a,10); embers(s,540,1080,26,a,330,560); burst(s,540,900,59.25,30,640,(YEL,RED,WH),250,1,9,18)
    elif t<63.2:
        o=ez(t,61.05,61.6)*(1-ez(t,62.72,62.98)); an=o*1.75; ex=990-196*math.cos(an); dy=34*math.sin(an)
        s.line([(990,690),(ex,690-dy),(ex,G+dy*.6),(990,G)],10,(0,0,0),1,True,True); s.line([(990,690),(ex,690-dy),(ex,G+dy*.6),(990,G)],10,close=True); s.circ(lp(990,ex,.84),935,9)
        burst(s,890,G,62.98,12,300,(GR,),300,.4,8,19)
    else: embers(s,540,1000,12,.35*(1-ez(t,65.9,66)),260,380,WH,.1,3)
SHAKE=[(8.95,9),(12.9,6),(14.97,20),(25.58,16),(28.02,6),(34.0,7),(34.6,10),(35.2,13),(50.42,16),(62.98,10)]
def shake(T):
    x=y=0
    for t0,a in SHAKE:
        d=T-t0
        if 0<=d<.7: k=a*math.exp(-6*d); x+=k*math.sin(d*61); y+=k*math.cos(d*53)
    return x,y
import json,os
WT=[w[0] for w in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'palavras.json')))]
CW=[]; _n=0
for _l in CAP:
    CW.append(_n); _n+=sum(len(x.replace('*','').split()) for x in _l[1:])
assert _n==len(WT),(_n,len(WT))
def caption(s,T):
    """legenda palavra por palavra"""
    i=max((i for i,l in enumerate(CAP) if float(l[0])<=T+.06),default=0); l=CAP[i]
    t1=float(CAP[i+1][0]) if i+1<len(CAP) else DUR
    out=1-ez(T,t1-.12,t1-.05); c=s.c; y=1405; n=CW[i]
    c.select_font_face("Montserrat",C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD)
    for ln in l[1:]:
        c.set_font_size(70); w=c.text_extents(ln.replace('*',''))[4]; sz=70*min(1,940/max(w,1)); c.set_font_size(sz)
        tot=c.text_extents(ln.replace('*',''))[4]; sp=c.text_extents(' ')[4]; x=540-tot/2; hi=False
        for wd in ln.split():
            if wd.startswith('*'): hi=True
            v=wd.replace('*',''); c.set_font_size(sz); adv=c.text_extents(v)[4]; d=T-WT[n]+.05
            if d>0:
                k=cl(d/.17); z=(.55+.45*k)*(1+(.22 if hi else .1)*math.sin(k*math.pi)); c.set_font_size(sz*z); e=c.text_extents(v)[4]
                c.move_to(x+adv/2-e/2,y+(1-k)*16); c.set_source_rgba(*(YEL if hi else WH),k*out); c.show_text(v)
            if '*' in wd[1:]: hi=False
            x+=adv+sp; n+=1
        y+=88
def draw(T):
    sf=C.ImageSurface(C.FORMAT_RGB24,W,H); c=C.Context(sf); c.set_source_rgb(0,0,0); c.paint(); s=S(c,T)
    i=max(i for i in range(len(SC)-1) if SC[i][0]<=T+1e-6); t0,fn=SC[i]; t1=SC[i+1][0]
    g=C.RadialGradient(540,860,0,540,860,900); g.add_color_stop_rgb(0,.055,.055,.07); g.add_color_stop_rgb(1,0,0,0); c.set_source(g); c.paint()
    c.push_group(); c.save(); dx,dy=shake(T); e=1-ez(T,t0,t0+.38) if t0 else 0
    z=1+.035*(T-t0)/(t1-t0)+.10*e; c.translate(540+dx+(70 if i%2 else -70)*e,850+dy); c.scale(z,z); c.translate(-540,-850)
    c.save(); fn(s,T); c.restore(); extra(s,T); c.restore(); c.pop_group_to_source()
    c.paint_with_alpha((ez(T,t0,t0+.2) if t0 else 1)*(1-ez(T,t1-.12,t1) if t1<DUR else 1-ez(T,67.6,69.2)))
    caption(s,T); return sf
if __name__=='__main__':
    if sys.argv[1]=='frame': draw(float(sys.argv[2])).write_to_png(sys.argv[3])
    else:
        a,b,o=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr0','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-threads','1','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
        for f in range(a,b):
            sf=draw(f/FPS); sf.flush(); p.stdin.write(bytes(sf.get_data()))
        p.stdin.close(); sys.exit(p.wait())
