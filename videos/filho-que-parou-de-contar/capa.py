"""Capa 1080x1920. Tudo importante entre y=240 e y=1680 (corte 3:4 do perfil)."""
import video as v, cairocffi as C
sf=C.ImageSurface(C.FORMAT_RGB24,v.W,v.H); c=C.Context(sf); c.set_source_rgb(0,0,0); c.paint(); s=v.S(c,1.0)
X="Montserrat ExtraBold"; B=1600
def fit(t,y,w,col):
    c.select_font_face(X); c.set_font_size(100); z=100*w/c.text_extents(t)[2]; c.set_font_size(z); e=c.text_extents(t)
    c.move_to(540-e[2]/2-e[0],y); c.set_source_rgb(*col); c.show_text(t)
fit("O FILHO QUE",410,800,v.WH); fit("PAROU",640,860,v.YEL); fit("DE CONTAR",800,860,v.WH)
s.glow(540,1330,620,a=.42)
c.save(); c.translate(0,B-v.G)
s.line([(70,v.G+8),(1010,v.G+8)],6,a=.45)
s.fig(205,k=1.24,kind='dad',d=-1,back=True,a=.62,hands=((30,120),(-34,118)))
s.fig(880,k=1.18,kind='mom',d=1,back=True,a=.62)
r=s.fig(540,k=1.16,look=0,mood='sad',tilt=8,hands=((26,62),(-26,62)),tear=0)
hx,hy=r['head']; s.circ(hx+34,hy+44,12,(.35,.66,1),sy=1.35)
s.star(540,r['h'][0][1]-6,50,.95)
c.restore(); sf.write_to_png('capa.png')
