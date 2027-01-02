#!/usr/bin/env python3
"""Gera a fonte do jogo (Brasa). Uso: pip install fonttools shapely brotli && python3 gerar.py

Cada letra é um esqueleto de linhas retas. A espessura do traço define o peso.
Todo canto é cortado: o de cima à esquerda e o de baixo à direita levam o corte maior,
como uma chapa de metal. Para mudar uma letra, edite o esqueleto dela em desenhar().
"""
import os,math,sys
from shapely.geometry import LineString,Polygon,box,MultiPolygon
from shapely.ops import unary_union
from shapely.affinity import translate,scale
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
CAP,XH,ASC,DESC=700,520,740,-175
AQUI=os.path.dirname(os.path.abspath(__file__))

def desenhar(w):
    """Devolve {caractere: (forma, largura)} para a espessura w."""
    h=w/2;G={};gordo=(w-92)/40  # 0 no normal, 1 no forte
    A,a=150,84                  # corte grande e pequeno
    def traco(*ps,fecha=False):
        ps=list(ps)
        if fecha:
            return Polygon(ps).buffer(h,join_style=2,mitre_limit=3).difference(Polygon(ps).buffer(-h,join_style=2,mitre_limit=3))
        return LineString(ps).buffer(h,cap_style=2,join_style=2,mitre_limit=3)
    def junta(*s):return unary_union(s)
    def corta(s,x0,y0,x1,y1):return s.intersection(box(x0,y0,x1,y1))
    def por(c,s,larg,sb=(46,46)):
        e,d=sb;e+=7-4*gordo;d+=7-4*gordo
        G[c]=(translate(s,e,0),round(larg+e+d))
    def octo(W,b,t,tl=A,tr=a,br=A,bl=a):
        L,R,B,T=h,W-h,b+h,t-h
        return [(L+bl,B),(R-br,B),(R,B+br),(R,T-tr),(R-tr,T),(L+tl,T),(L,T-tl),(L,B+bl)]
    k=14*gordo;M=CAP*.52
    # ---------------- maiúsculas
    W=520+k;L,R,B,T=h,W-h,h,CAP-h
    por('A',junta(traco((L,0),(L,T-A),(L+A,T),(R-a,T),(R,T-a),(R,0)),traco((L,250),(R,250))),W)
    por('B',junta(traco((L,B),(L,T),(R-a-20,T),(R-20,T-a),(R-20,M+62),(R-82,M),(L,M),fecha=True),traco((L,B),(L,M),(R-70,M),(R,M-70),(R,B+A*.8),(R-A*.8,B),fecha=True)),W)
    C=[(R,T-a-95),(R,T-a),(R-a,T),(L+A,T),(L,T-A),(L,B+a),(L+a,B),(R-A,B),(R,B+A),(R,B+A+38)]
    por('C',traco(*C),W,(44,34))
    por('D',traco((L,B),(L,T),(R-a-20,T),(R,T-a-20),(R,B+A),(R-A,B),fecha=True),W)
    W2=440+k;r=W2-h
    por('E',junta(traco((W2,T),(L,T),(L,B),(W2,B)),traco((L,M),(W2-50,M))),W2,(46,30))
    por('F',junta(traco((W2,T),(L,T),(L,0)),traco((L,M-20),(W2-50,M-20))),W2,(46,22))
    por('G',traco((R,T-a-75),(R,T-a),(R-a,T),(L+A,T),(L,T-A),(L,B+a),(L+a,B),(R-A,B),(R,B+A),(R,M-25),(W*.52,M-25)),W,(44,44))
    por('H',junta(traco((L,0),(L,CAP)),traco((R,0),(R,CAP)),traco((L,M),(R,M))),W)
    por('I',traco((h,0),(h,CAP)),w,(52,52))
    J=420+k;por('J',traco((J-h,CAP),(J-h,B+A),(J-h-A,B),(L+a,B),(L,B+a),(L,B+a+70)),J,(24,46))
    por('K',junta(traco((L,0),(L,CAP)),corta(traco((L,M-10),(L+70,M-10),(R+70,CAP+118)),0,0,W+6,CAP),corta(traco((L+120,M+20),(R+40,-60)),0,0,W+10,CAP)),W,(46,18))
    por('L',traco((L,CAP),(L,B),(W2-10,B)),W2-10,(46,20))
    Wm=650+k*2;r=Wm-h
    por('M',junta(traco((L,0),(L,CAP)),traco((r,0),(r,CAP)),corta(traco((L-50,CAP+62),(Wm/2,265),(r+50,CAP+62)),0,0,Wm,CAP)),Wm)
    por('N',junta(traco((L,0),(L,CAP)),traco((R,0),(R,CAP)),corta(traco((L-50,CAP+78),(R+50,-78)),0,0,W,CAP)),W)
    O=octo(W,0,CAP);por('O',traco(*O,fecha=True),W,(44,44))
    por('P',traco((L,0),(L,T),(R-a-10,T),(R,T-a-10),(R,M-20+A*.7),(R-A*.7,M-50),(L,M-50)),W,(46,26))
    por('Q',junta(traco(*O,fecha=True),corta(traco((W*.56,210),(W+40,-54)),0,-70,W+24,CAP)),W,(44,40))
    por('R',junta(traco((L,0),(L,T),(R-a-10,T),(R,T-a-10),(R,M-20+A*.6),(R-A*.6,M-40),(L,M-40)),corta(traco((W*.42,M),(R+14,-64)),0,0,W+14,CAP)),W,(46,24))
    def S(W,t,g):
        L,R,B,T=h,W-h,h,t-h;m=t*.515;c=min(A*.8,(m-B)/2-4);d=min(a,(T-m)/2)
        return traco((R,T-d-g),(R,T-d),(R-d,T),(L+c,T),(L,T-c),(L,m+d*.7),(L+d*.7,m),(R-c,m),(R,m-c),(R,B+c),(R-c,B),(L+d,B),(L,B+d),(L,B+d+g))
    por('S',S(W-10,CAP,48),W-10,(38,38))
    Wt=500+k;por('T',junta(traco((0,T),(Wt,T)),traco((Wt/2,0),(Wt/2,T))),Wt,(18,18))
    por('U',traco((L,CAP),(L,B+a),(L+a,B),(R-A,B),(R,B+A),(R,CAP)),W,(44,44))
    Wv=540+k;dv=(Wv/2-h*.9)
    por('V',corta(traco((h*.9-dv*.12,CAP*1.12),(Wv/2,h*.35),(Wv-h*.9+dv*.12,CAP*1.12)),-10,0,Wv+10,CAP),Wv,(12,12))
    Ww=760+k*3
    por('W',corta(traco((h*.9-18,CAP+75),(Ww*.285,h*.2),(Ww/2,CAP*.72),(Ww*.715,h*.2),(Ww-h*.9+18,CAP+75)),-10,0,Ww+10,CAP),Ww,(14,14))
    por('X',corta(junta(traco((h-50,CAP+74),(W-h+50,-74)),traco((h-50,-74),(W-h+50,CAP+74))),-8,0,W+8,CAP),W,(18,18))
    por('Y',junta(corta(traco((h-44,CAP+76),(Wv/2,270),(Wv-h+44,CAP+76)),-8,0,Wv+8,CAP),traco((Wv/2,0),(Wv/2,300))),Wv,(10,10))
    por('Z',junta(traco((8,T),(W-30,T)),traco((8,B),(W-20,B)),corta(traco((h-50,-4),(W-30-h+34,CAP+4)),8,B-h,W-30,CAP)),W-20,(28,28))
    # ---------------- minúsculas
    W=446+k;L,R,B,T=h,W-h,h,XH-h;c,d=min(112,(T-B)/2-6),62;m=XH*.5
    por('a',junta(traco((L+18,T),(R-d,T),(R,T-d),(R,0)),traco((R,m+14),(L+c*.8,m+14),(L,m+14-c*.8),(L,B+d),(L+d,B),(R-40,B),(R,B+40))),W,(36,44))
    bojo=octo(W,0,XH,c,d,c,d)
    por('b',junta(traco((L,0),(L,ASC)),traco((L,B),(R-c,B),(R,B+c),(R,T-d),(R-d,T),(L,T))),W,(44,36))
    por('c',traco((R-4,T-d-34),(R-4,T-d),(R-d-4,T),(L+c,T),(L,T-c),(L,B+d),(L+d,B),(R-c,B),(R-4,B+c-4),(R-4,B+c+14)),W-4,(36,22))
    por('d',junta(traco((R,0),(R,ASC)),traco((R,T),(L+c,T),(L,T-c),(L,B+d),(L+d,B),(R,B))),W,(36,44))
    por('e',traco((L,m-14),(R,m-14),(R,T-d),(R-d,T),(L+c,T),(L,T-c),(L,B+d),(L+d,B),(R-14,B)),W,(36,32))
    Wf=300+k;s=Wf*.42;por('f',junta(traco((Wf,ASC-h),(s+d,ASC-h),(s,ASC-h-d),(s,0)),traco((0,T),(Wf-12,T))),Wf,(12,4))
    por('g',junta(traco((R,T),(L+c,T),(L,T-c),(L,B+d+10),(L+d,B+10),(R,B+10)),traco((R,XH),(R,DESC+h+c*.8),(R-c*.8,DESC+h),(L+14,DESC+h))),W,(36,44))
    por('h',junta(traco((L,0),(L,ASC)),traco((L,T),(R-d-14,T),(R,T-d-14),(R,0))),W,(44,42))
    ponto=lambda x,y:Polygon([(x-h*1.12,y-h*1.12+18),(x-h*1.12,y+h*1.12),(x+h*1.12-18,y+h*1.12),(x+h*1.12,y+h*1.12-18),(x+h*1.12,y-h*1.12),(x-h*1.12+18,y-h*1.12)])
    haste=traco((h,0),(h,XH));por('ı',haste,w,(46,46));por('i',junta(haste,ponto(h,XH+74+h*.9)),w,(46,46))
    jj=junta(traco((h+46,XH),(h+46,DESC+h+56),(h-10,DESC+h),(-40,DESC+h)),ponto(h+46,XH+74+h*.9));por('j',jj,w+46,(20,46))
    por('k',junta(traco((L,0),(L,ASC)),corta(traco((L,m-26),(L+54,m-26),(R+60,XH+70)),0,0,W+4,XH),corta(traco((L+92,m),(R+40,-62)),0,0,W+8,XH)),W,(44,12))
    por('l',traco((h,ASC),(h,B+d),(h+d,B),(h+d+58,B)),w+d+14,(46,16))
    Wl=690+k*2;r=Wl-h;q=Wl/2
    por('m',junta(traco((L,0),(L,XH)),traco((L,T),(q-d,T),(q,T-d),(q,0)),traco((q-d*.4,T),(r-d-10,T),(r,T-d-10),(r,0))),Wl,(44,42))
    por('n',junta(traco((L,0),(L,XH)),traco((L,T),(R-d-14,T),(R,T-d-14),(R,0))),W,(44,42))
    por('o',traco(*bojo,fecha=True),W,(36,36))
    por('p',junta(traco((L,DESC),(L,XH)),traco((L,B),(R-c,B),(R,B+c),(R,T-d),(R-d,T),(L,T))),W,(44,36))
    por('q',junta(traco((R,DESC),(R,XH)),traco((R,T),(L+c,T),(L,T-c),(L,B+d),(L+d,B),(R,B))),W,(36,44))
    Wr=310+k;por('r',junta(traco((L,0),(L,XH)),traco((L,T-46),(L+46,T),(Wr,T))),Wr,(44,8))
    por('s',S(W-26,XH,12),W-26,(30,30))
    por('t',junta(traco((s,ASC-70),(s,B+d),(s+d,B),(Wf,B)),traco((0,T),(Wf-6,T))),Wf,(12,16))
    por('u',junta(traco((R,0),(R,XH)),traco((L,XH),(L,B+c*.7),(L+c*.7,B),(R,B))),W,(42,44))
    Wy=450+k
    def ve(t,b):return corta(traco((h*.9-28,t*1.13),(Wy/2,b),(Wy-h*.9+28,t*1.13)),-8,0,Wy+8,t)
    por('v',ve(XH,h*.35),Wy,(10,10))
    Ww=640+k*3;por('w',corta(traco((h*.9-20,XH+70),(Ww*.285,h*.2),(Ww/2,XH*.78),(Ww*.715,h*.2),(Ww-h*.9+20,XH+70)),-8,0,Ww+8,XH),Ww,(12,12))
    por('x',corta(junta(traco((h-50,XH+64),(W-h+50,-64)),traco((h-50,-64),(W-h+50,XH+64))),-6,0,W+6,XH),W,(14,14))
    por('y',junta(traco((L,XH),(L,B+c*.7+10),(L+c*.7,B+10),(R,B+10)),traco((R,XH),(R,DESC+h+c*.8),(R-c*.8,DESC+h),(L+14,DESC+h))),W,(42,44))
    por('z',junta(traco((6,T),(W-26,T)),traco((6,B),(W-16,B)),corta(traco((h-46,0),(W-26-h+34,XH)),6,0,W-26,XH)),W-16,(24,24))
    # ---------------- números, todos com a mesma largura
    N=474+k;L,R,B,T=h,N-h,h,CAP-h;nb=(38,38);c=128
    por('0',traco(*octo(N,0,CAP,c,a,c,a),fecha=True),N,nb)
    por('1',junta(traco((N*.56,0),(N*.56,CAP)),corta(traco((N*.56+30,T+18),(40,T-158)),30,0,N*.56,CAP),traco((N*.56-150,B),(N*.56+150,B))),N,nb)
    por('2',junta(traco((L,T-a-60),(L,T-a),(L+a,T),(R-a,T),(R,T-a),(R,M+6),(L+8,B+84),(L+8,B)),traco((L+8-h,B),(N,B))),N,nb)
    por('3',junta(traco((L,T-a-48),(L,T-a),(L+a,T),(R-a-6,T),(R-6,T-a),(R-6,M+66),(R-72,M),(N*.34,M)),traco((R-72,M),(R,M-72),(R,B+c),(R-c,B),(L+a,B),(L,B+a),(L,B+a+48))),N,nb)
    por('4',junta(traco((R-58,0),(R-58,CAP)),corta(traco((R-58,T+40),(L-20,212)),0,160,N,CAP),traco((6,190),(N+2,190))),N,nb)
    por('5',traco((R-4,T),(L+6,T),(L+6,M+26),(R-a-10,M+26),(R,M+16-a),(R,B+c),(R-c,B),(L+a,B),(L,B+a),(L,B+a+26)),N,nb)
    por('6',junta(traco((R-10,T-a+20),(R-a,T),(L+c,T),(L,T-c),(L,B+a),(L+a,B),(R-c,B),(R,B+c),(R,M-36),(R-a,M+34),(L,M+34))),N,nb)
    por('7',corta(traco((4,T),(R-6,T),(R-6,T-90),(N*.36,120),(N*.36,-20)),0,0,N,CAP),N,nb)
    por('8',junta(translate(traco(*octo(N-20,M-h,CAP,96,66,62,62),fecha=True),10,0),traco(*octo(N,0,M+h,62,62,c*.9,70),fecha=True)),N,nb)
    por('9',junta(traco((L+10,B+a-20),(L+a,B),(R-c,B),(R,B+c),(R,T-a),(R-a,T),(L+c,T),(L,T-c),(L,M+10),(L+a,M-60),(R,M-60))),N,nb)
    # ---------------- pontuação e sinais
    pt=lambda x,y:Polygon([(x-h*1.15,y-h*1.15),(x-h*1.15,y+h*1.15-20),(x-h*1.15+20,y+h*1.15),(x+h*1.15,y+h*1.15),(x+h*1.15,y-h*1.15+20),(x+h*1.15-20,y-h*1.15)])
    P=w*1.15;b=P/2
    virg=lambda x,y:junta(pt(x,y),Polygon([(x-h*.35,y-b+4),(x+b,y-b+4),(x+b,y-b-12),(x-h*.2,y-b-96),(x-h*1.05,y-b-96)]))
    por('.',pt(b,b),P,(42,42));por(',',virg(b,b),P,(42,42));por(':',junta(pt(b,b),pt(b,XH-b)),P,(50,50));por(';',junta(virg(b,b),pt(b,XH-b)),P,(50,50))
    por('…',junta(*[pt(b+i*(P+62),b) for i in range(3)]),3*P+124,(42,42));por('·',pt(b,300),P,(50,50))
    por('!',junta(pt(b,b),Polygon([(b-h*1.05,CAP),(b+h*1.05,CAP),(b+h*.72,214),(b-h*.72,214)])),P,(52,52))
    I=420+k;por('?',junta(pt(I*.47,b),traco((h,T-a-46),(h,T-a),(h+a,T),(I-h-a,T),(I-h,T-a),(I-h,M+40),(I*.47,M-84),(I*.47,206))),I,(26,26))
    asp=lambda x:Polygon([(x,CAP+30),(x+w*.95,CAP+30),(x+w*.72,CAP-190),(x+w*.23,CAP-190)])
    por("'",asp(0),w*.95,(40,40));por('"',junta(asp(0),asp(w*.95+52)),w*1.9+52,(40,40))
    fech=lambda x:Polygon([(x+w*.25,CAP+30),(x+w*1.15,CAP+30),(x+w*1.15,CAP-60),(x+w*.55,CAP-190),(x,CAP-190),(x+w*.25,CAP-80)])
    abre=lambda x:scale(fech(x),-1,-1,origin=(x+w*.575,CAP-80))
    u=w*1.15
    por('’',fech(0),u,(34,34));por('‘',abre(0),u,(34,34));por('”',junta(fech(0),fech(u+36)),u*2+36,(34,34));por('“',junta(abre(0),abre(u+36)),u*2+36,(34,34))
    por('-',traco((0,278),(250,278)),250,(44,44));por('–',traco((0,278),(400,278)),400,(44,44));por('—',traco((0,278),(700,278)),700,(44,44));por('_',traco((0,-90),(460,-90)),460,(10,10))
    sinal=(N-360)/2+38
    por('−',traco((0,330),(360,330)),360,(sinal,sinal));por('+',junta(traco((0,330),(360,330)),traco((180,150),(180,510))),360,(sinal,sinal));por('=',junta(traco((0,330-w*.85),(360,330-w*.85)),traco((0,330+w*.85),(360,330+w*.85))),360,(sinal,sinal))
    por('×',junta(traco((20,170),(340,490)),traco((20,490),(340,170))),360,(sinal,sinal))
    por('/',corta(traco((10,-120),(350,CAP+90)),-10,-60,370,CAP+30),360,(20,20));por('\\',corta(traco((350,-120),(10,CAP+90)),-10,-60,370,CAP+30),360,(20,20))
    por('|',traco((h,-120),(h,CAP+60)),w,(60,60))
    pr=230+k;por('(',traco((pr,CAP+40-h),(h+110,CAP+40-h),(h,CAP-70-h),(h,-20+h),(h+110,-120+h),(pr,-120+h)),pr,(44,22));por(')',scale(traco((pr,CAP+40-h),(h+110,CAP+40-h),(h,CAP-70-h),(h,-20+h),(h+110,-120+h),(pr,-120+h)),-1,1,origin=(pr/2,0)),pr,(22,44))
    por('[',traco((pr,CAP+40-h),(h,CAP+40-h),(h,-120+h),(pr,-120+h)),pr,(48,24));por(']',traco((0,CAP+40-h),(pr-h,CAP+40-h),(pr-h,-120+h),(0,-120+h)),pr,(24,48))
    por('<',traco((340,90),(50,330),(340,570)),350,(20,36));por('>',traco((10,90),(300,330),(10,570)),350,(36,20))
    por('‹',traco((220,90),(50,270),(220,450)),230,(16,36));por('›',traco((10,90),(180,270),(10,450)),230,(36,16))
    z=min(w,104)/2;anel=lambda x,y:(lambda q:Polygon(q).difference(Polygon(q).buffer(-z*1.5,join_style=2)))([(x+40,y),(x+230,y),(x+230,y+250),(x+190,y+290),(x,y+290),(x,y+40)])
    por('%',junta(anel(0,CAP-290),anel(430,0),corta(LineString([(90,-90),(570,CAP+90)]).buffer(z,cap_style=2),0,0,660,CAP)),660,(34,34))
    por('#',junta(traco((150,0),(190,CAP)),traco((370,0),(410,CAP)),traco((20,220),(530,220)),traco((30,480),(540,480))),560,(24,24))
    por('&',junta(corta(traco((560,-60),(150,T-120),(150,T-60),(210,T),(330,T),(385,T-60),(385,T-130),(h,250),(h,B+a),(h+a,B),(330,B),(520,300)),0,0,580,CAP)),580,(36,14))
    por('*',junta(*[LineString([(180+165*math.cos(t),530+165*math.sin(t)),(180-165*math.cos(t),530-165*math.sin(t))]).buffer(h*.7,cap_style=2) for t in (math.pi/2,math.pi/6,-math.pi/6)]),360,(20,20))
    por('@',junta(traco((560,B+40),(520,B-10),(h+110,B-10),(h,B+100),(h,T-130),(h+130,T),(640-h,T),(700-h,T-60),(700-h,230),(540,230),(540,500)),traco(*[(x+250,y+190) for x,y in octo(300,0,330,60,40,60,40)],fecha=True)),700,(40,40))
    por('$',junta(S(500,CAP,48),traco((250,-80),(250,40)),traco((250,CAP-40),(250,CAP+80))),500,(38,38))
    gr=lambda x,y,s:(lambda q:Polygon(q).difference(Polygon(q).buffer(-min(w,92)*.62,join_style=2)))([(x+50,y),(x+s,y),(x+s,y+s-30),(x+s-30,y+s),(x,y+s),(x,y+50)])
    por('°',gr(0,450,260),260,(30,30));por('º',junta(gr(0,440,280),box(10,340,270,340+w*.6)),280,(26,26));por('ª',junta(gr(0,440,280),box(210,440,280,720),box(10,340,270,340+w*.6)),280,(26,26))
    # ---------------- símbolos da interface
    por('◆',Polygon([(290,20),(560,330),(290,640),(20,330)]),580,(20,20));por('▶',Polygon([(30,60),(540,330),(30,600)]),560,(20,20));por('◀',Polygon([(530,60),(20,330),(530,600)]),560,(20,20))
    por('→',junta(traco((0,330),(540,330)),traco((330,90),(560,330),(330,570))),600,(30,40));por('←',junta(traco((60,330),(600,330)),traco((270,90),(40,330),(270,570))),600,(40,30))
    por('✓',traco((30,330),(220,120),(590,590)),620,(20,20))
    por('♥',Polygon([(300,0),(610,330),(610,520),(510,640),(390,640),(300,545),(210,640),(90,640),(-10,520),(-10,330)]),600,(36,36))
    por('✚',Polygon([(190,40),(410,40),(410,230),(600,230),(600,450),(410,450),(410,640),(190,640),(190,450),(0,450),(0,230),(190,230)]),600,(30,30))
    G['＋']=G['+']
    por('▣',junta(traco(*octo(620,0,620,80,40,80,40),fecha=True),box(200,200,420,420)),620,(30,30))
    # ---------------- acentos
    q=min(w,112)*.86/2;li=lambda *p:LineString(p).buffer(q,cap_style=2,join_style=2)
    ac={'agudo':corta(li((-70,-40),(90,190)),-90,0,110,150),'grave':corta(li((70,-40),(-90,190)),-110,0,90,150),'circ':corta(li((-170,-50),(0,118),(170,-50)),-150,0,150,175),
        'til':junta(li((-150,22),(-150,78),(-112,112),(-50,112),(40,48),(108,48),(150,86),(150,140))),'trema':junta(translate(pt(0,0),-98,b),translate(pt(0,0),98,b))}
    for base,lista in {'a':'áàâãä','e':'éèê ë','i':'íìî ï','o':'óòôõö','u':'úùû ü','n':'   ñ ','A':'ÁÀÂÃÄ','E':'ÉÈÊ Ë','I':'ÍÌÎ Ï','O':'ÓÒÔÕÖ','U':'ÚÙÛ Ü','N':'   Ñ '}.items():
        s,larg=G['ı' if base=='i' else base];topo=(CAP if base.isupper() else XH)+46
        x0,_,x1,_=s.bounds
        for nome,ch in zip(ac,lista):
            if ch!=' ':
                f=ac[nome]
                if base=='i' and nome in('circ','trema'):f=scale(f,.78,1,origin=(0,0))
                G[ch]=(junta(s,translate(f,(x0+x1)/2,topo)),larg)
    for base,ch in (('c','ç'),('C','Ç')):
        s,larg=G[base];x0,_,x1,_=s.bounds;m=(x0+x1)/2
        G[ch]=(junta(s,Polygon([(m-h*.6,20),(m+h*.6,20),(m+h*.6,-50),(m+h*1.3,-90),(m+h*1.3,-150),(m+h*.5,-205),(m-h*1.6,-205),(m-h*1.6,-140),(m,-140),(m,-112),(m-h*.6,-90)])),larg)
    G[' ']=(Polygon(),250);G['\u00a0']=(Polygon(),250)
    return G

def caneta(s):
    p=TTGlyphPen(None)
    for poly in (s.geoms if isinstance(s,MultiPolygon) or hasattr(s,'geoms') else [s]):
        if poly.is_empty or poly.geom_type!='Polygon' or poly.area<30:continue
        poly=poly.simplify(.6)
        for anel,horario in [(poly.exterior,True)]+[(i,False) for i in poly.interiors]:
            ps=[(round(x),round(y)) for x,y in list(anel.coords)[:-1]]
            if anel.is_ccw==horario:ps.reverse()
            p.moveTo(ps[0]);[p.lineTo(q) for q in ps[1:]];p.closePath()
    return p.glyph()

def gerar(nome,peso,w,arquivo):
    G=desenhar(w);gid=lambda c:'space' if c==' ' else 'u%04X'%ord(c)
    ordem=['.notdef']+[gid(c) for c in G];fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(ordem)
    fb.setupCharacterMap({ord(c):gid(c) for c in G})
    fb.setupGlyf({'.notdef':caneta(box(60,0,440,700).difference(box(130,70,370,630))),**{gid(c):caneta(s) for c,(s,_) in G.items()}})
    larg={'.notdef':500,**{gid(c):int(l) for c,(_,l) in G.items()}};glyf=fb.font['glyf']
    fb.setupHorizontalMetrics({g:(l,getattr(glyf[g],'xMin',0) or 0) for g,l in larg.items()})
    fb.setupHorizontalHeader(ascent=940,descent=-240)
    fb.setupNameTable({'familyName':'Brasa','styleName':nome,'uniqueFontIdentifier':'Brasa-'+nome,'fullName':'Brasa '+nome,'psName':'Brasa-'+nome,'version':'Version 1.0','description':'Fonte do jogo Brasa, Estrada das Ruínas.'})
    fb.setupOS2(sTypoAscender=940,sTypoDescender=-240,sTypoLineGap=0,usWinAscent=960,usWinDescent=260,sxHeight=XH,sCapHeight=CAP,usWeightClass=peso,fsSelection=0x20 if peso>=700 else 0x40,achVendID='BRSA')
    fb.setupPost();fb.font['head'].macStyle=1 if peso>=700 else 0;fb.font['OS/2'].version=4
    t=lambda s:'['+' '.join(gid(c) for c in s)+']'
    addOpenTypeFeaturesFromString(fb.font,f"""feature kern {{
 pos {t('TYVW')} {t('aáâãàceéêgoóôõqsuúç')} -52; pos {t('LÁAÀÂÃ')} {t('TVYW')} -58; pos {t('TVYWPF')} {t('AÁÀÂÃ')} -54; pos {t('TVYWPFrvwy')} {t('.,…')} -64;
 pos {t('kKxX')} {t('oóôõeéêcçOCGQ')} -20; pos {t('r')} {t('aáâãdgoóôõqceéêç')} -14; pos {t('L')} {t('’”')} -70; pos {t('f')} {t('oeaéêáã')} -12;
}} kern;""")
    fb.save(arquivo+'.ttf');fb.font.flavor='woff2';fb.font.save(arquivo+'.woff2')
    os.remove(arquivo+'.ttf') if '--ttf' not in sys.argv else None
    print(nome,len(G),'caracteres',os.path.getsize(arquivo+'.woff2'),'bytes')
if __name__=='__main__':
    gerar('Regular',500,93,os.path.join(AQUI,'brasa-regular'));gerar('Bold',800,132,os.path.join(AQUI,'brasa-forte'))
