import math,random,os
O=lambda k,d:os.environ.get(k,d)
from vec import *
# palettes: shade, base, light
TEAL=('#103c60','#23898c','#6fd9b4');DEEP=('#0b1a33','#25609a','#5fb4d0');STRAW=('#9a5a2a','#dfa845','#ffeaa0');SEED=('#5b2a3c','#96485a','#d98a78')
OLIVE=('#2c5a3c','#5f9a3a','#c2e660');MOSS=('#122a24','#43824a','#96cc5c');BARK=('#5c3329','#9a6238','#dca55f');BELLY=('#8d6a3a','#cfae5c','#f6e6a2')
BONE=('#c39a72','#ffeec4','#fffdf2');ROOT=('#46262a','#985f3c','#d99f60');DARK='#141a2a';PITH='#232f3c'
REED=('#3f7a42','#84b23e','#dcf07c');DRY=('#8c6130','#cba250','#f8e09a');SACF=('#1b7f95','#3fd0c4','#c2fff0');SACN=('#b24432','#ee8644','#ffd27e')
GLOW='#8dffe0';EYE='#ffae2c'
J=dict(reed_far=(64,150),far1=(50,122),far2=(47,93),far3=(58,66),far4=(80,46),skull_far=(106,37),
       reed_near=(99,158),near1=(100,133),near2=(114,112),skull_near=(138,104))
parts=[]
def new(name,pivot=None,parent=None):
    p=Part(name,pivot or J[name],parent);parts.append(p);return p

# ---------- hollow reed helpers ----------
def culm(p,pts,w,pal,nodes=(),cut=None,ink=2.6):
    """Hollow stalk with node collars. cut opens the tip to show the bore."""
    p.cel(tube(pts,w,False),pal,s=(1.6,.6),h=(1.1,.3),ink=ink)
    c=sample(pts,12);m=len(c)
    for q in nodes:
        i=int(q*(m-1));x,y=c[i];a=c[max(0,i-1)];b=c[min(m-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);k=min(len(w)-2,int(q*(len(w)-1)));r=w[k]/2+1.1
        nx,ny=-dy/l,dx/l
        p.ln([(x-nx*r,y-ny*r),(x+dx/l*1,y+dy/l*1),(x+nx*r,y+ny*r)],INK,3.6);p.ln([(x-nx*(r-.6),y-ny*(r-.6)),(x+dx/l*1,y+dy/l*1),(x+nx*(r-.8),y+ny*(r-.8))],pal[2],1.3)
    if cut:
        (x,y),(u,v)=c[-1],c[-3];a=math.degrees(math.atan2(y-v,x-u))+90;r=w[-1]/2
        p.fill(ell(x,y,r+.9,r*.55+.7,a),INK);p.fill(ell(x,y,r-.2,r*.42,a),pal[2]);p.fill(ell(x+.3,y+.3,r-1.4,r*.26,a),DARK)
def leaf(p,pts,w,pal,ink=2.6,notch=None):
    c=sample(pts,8);d=tube(pts,[w*.45,w,w*.8,.3],False)
    p.cel(d,pal,s=(1.5,1.2),h=(.9,.6),ink=ink,inside=S(c[2:-6],INK if O('mid','0')=='1' else pal[0],1.5 if O('mid','0')=='1' else 2.3))
    if notch:p.fill(poly(notch),INK)
def braid(p,pts,w,pal,strands=3,turns=3,ink=2.6):
    """Twisted fibre rope. The strands really cross instead of sitting side by side."""
    p.cel(tube(pts,[w,w],True),pal,s=(1.4,1.1),h=(.9,.6),ink=ink)
    c=sample(pts,14);m=len(c)
    step=1.45*m/(turns*strands)
    k=step/2
    while k<m-2:
        i=int(k);x,y=c[i];a=c[max(0,i-2)];b=c[min(m-1,i+2)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;ux,uy=dx/l,dy/l;r=w/2-.4
        p.ln([(x+uy*r-ux*1.9,y-ux*r-uy*1.9),(x+ux*.4,y+uy*.4),(x-uy*r+ux*1.9,y+ux*r+uy*1.9)],INK,1.4);k+=step

# ================= BED, BACK: standing hollow reeds =================
p=new('stalks',(34,168),'roots')
leaf(p,[(16,166),(2,140),(-6,124),(-18,120)],8,OLIVE)
leaf(p,[(10,150),(4,126),(4,104),(-5,90)],7.5,REED)
culm(p,[(24,178),(21,146),(14,104)],[8.6,8.4,7.6],REED,(.3,.74),1)
culm(p,[(35,178),(33,140),(27,98),(24,74)],[9,8.8,8.4,7.6],DRY,(.42,.8),1)
culm(p,[(148,176),(154,152),(163,136)],[8.6,8,7.4],DRY,(.4,),1)
leaf(p,[(148,168),(164,150),(178,146),(188,152)],7.5,MOSS)
# a snapped reed folds over its own splinters
culm(p,[(9,178),(4,158),(-1,142)],[7.4,7,6.6],REED,(.5,))
p.cel(poly([(-4.6,143),(-3.4,136),(-1.6,140),(.4,133),(2.2,141)]),DRY,1,.6,2)

# ================= FAR HYDRA: tall neck of culm vertebrae =================
def far_seg(name,A,B,w,i,parent):
    f=Frame(A,B);L=f.L;p=new(name,A,parent);a,b=w
    # flexible membrane core that stays covered as plates slide
    core=smoothseg(f,a*.80,b*.80,L,6,5)
    p.cel(core,DEEP,(3,1),(1,.5))
    # ventral scutes, each lapping the one above
    n=[4,4,3,3,3][i]
    for k in range(n):
        s0=-3+k*(L+3)/n;s1=s0+(L+3)/n+2.4
        r0=a+(b-a)*max(0,s0)/L;r1=a+(b-a)*min(L,s1)/L
        p.cel(cat([f(s0,r0*.04,1),f(s0-1.4,r0*.3),f(s0+.6,r0*.52,1),f(s1-.8,r1*.50,1),f(s1-3,r1*.26),f(s1-1.6,r1*.04,1)]),BELLY if k%2==0 else ('#7c7a4a','#b6b765','#e9efab'),(1.4,1.2),(.8,.5),1.7)
    # dorsal leaf sheath behind the culm plate
    return p,f,L,a,b
def smoothseg(f,a,b,L,e0,e1):
    return cat([f(-e0,0),f(-e0*.7,a*.36),f(0,a/2),f(L*.5,(a+b)/4),f(L,b/2),f(L+e1*.7,b*.36),f(L+e1,0),f(L+e1*.7,-b*.36),f(L,-b/2),f(L*.5,-(a+b)/4),f(0,-a/2),f(-e0*.7,-a*.36)])
def culm_plate(p,f,L,a,b,s0,s1,pal,t1=.12,chip=None,ink=3):
    r=lambda s:(a+(b-a)*max(0,min(L,s))/L)/2
    edge=[f(s0,-r(s0)*1.0,1),f(s0-1.6,-r(s0)*.45),f(s0+.4,r(s0)*t1,1)]
    side=[f((s0+s1)/2,r((s0+s1)/2)*(t1+.16)),f(s1,r(s1)*t1,1)]
    if chip:side=[f(s0+(s1-s0)*.42,r(s0)*(t1+.12),1),f(s0+(s1-s0)*.52,r(s0)*(t1-.22),1),f(s0+(s1-s0)*.64,r(s0)*(t1+.14),1)]+side[1:]
    d=cat(edge+side+[f(s1+2.2,-r(s1)*.5),f(s1-.6,-r(s1)*1.12,1),f((s0+s1)/2,-r((s0+s1)/2)*1.2)])
    fib=''
    for t in (-.78,-.46,-.14):fib+=S([f(s0+2.6+abs(t)*2,r(s0)*t),f((s0+s1)/2,r((s0+s1)/2)*(t-.03)),f(s1-2.4-abs(t+.4)*4,r(s1)*t)],pal[0],1)
    fib+=F(cat([f(s0-3,-r(s0)*.34,1),f((s0+s1)/2,-r(s0)*.40),f(s1+3,-r(s1)*.32,1),f(s1+3,r(s1)*.4,1),f(s0-3,r(s0)*.4,1)]),O('band','#1b4f7c'))+S([f(s0-3,-r(s0)*.34),f((s0+s1)/2,-r(s0)*.40),f(s1+3,-r(s1)*.32)],INK,1.6)
    p.cel(d,pal,(2,1.4),(float(O('hi','2.6')),1.2),ink,fib)
def node_ring(p,f,s,a,pal,k=1.0):
    d=cat([f(s-2.4,-a*.60*k,1),f(s-3.4,-a*.2*k),f(s-2.2,a*.2*k,1),f(s+1.4,a*.24*k,1),f(s+.8,-a*.2*k),f(s+2,-a*.62*k,1)])
    p.cel(d,pal,(1.5,.9),(1,.7),2.4)
def sheath(p,f,pts,pal,ink=2.8):
    d=cat([f(*q) for q in pts]);p.cel(d,pal,(1.8,1.6),(1.1,.9),ink)

FJ=[J['reed_far'],J['far1'],J['far2'],J['far3'],J['far4'],J['skull_far']]
FW=[(31,27),(27,25),(25,23),(23,21),(21,19)];FN=['reed_far','far1','far2','far3','far4']
for i in range(5):
    name=FN[i];parent='roots' if i==0 else FN[i-1]
    f=Frame(FJ[i],FJ[i+1]);L=f.L;a,b=FW[i]
    # blades first so they root under the plate
    tmp=len(parts)
    p=new(name,FJ[i],parent)
    if i==0:
        pass
    if i==1:
        leaf(p,[f(12,-8),f(20,-18),f(33,-22),f(44,-19)],8,REED)
    if i==2:
        leaf(p,[f(8,-8),f(13,-20),f(23,-28),f(27,-40)],8.5,TEAL)
    if i==3:
        leaf(p,[f(4,-7),f(5,-20),f(12,-31),f(11,-42)],8,REED);leaf(p,[f(15,-7),f(19,-18),f(28,-24),f(34,-33)],6.5,MOSS)
    if i==4:
        leaf(p,[f(6,-7),f(6,-18),f(13,-26),f(12,-36)],7,TEAL)
    p.cel(smoothseg(f,a*.86,b*.86,L,6,6),DEEP,(3,1),(1,.5))
    n=[3,3,3,3,2][i]
    for k in range(n):
        s0=-3+k*(L+4)/n;s1=s0+(L+4)/n+2.6;r=lambda s:(a+(b-a)*max(0,min(L,s))/L)
        p.cel(cat([f(s0,r(s0)*.0,1),f(s0-1.2,r(s0)*.28),f(s0+.8,r(s0)*.5,1),f(s1-.6,r(s1)*.48,1),f(s1-2.8,r(s1)*.25),f(s1-1.8,0,1)]),[BELLY,('#6f7446','#a9b05f','#e2ec9f')][k%2],(1.5,1.1),(.8,.5),1.7)
        p.ln([f(s0+2.6,r(s0)*.17),f(s0+3.2,r(s0)*.38)],BELLY[0],.9)
    if i==0:culm_plate(p,f,L,a,b,2,L*.52,TEAL,.12);culm_plate(p,f,L,a,b,L*.5,L+1,TEAL,.06,1)
    if i==1:culm_plate(p,f,L,a,b,3,L+1,TEAL,.1)
    if i==2:
        culm_plate(p,f,L,a,b,3,L+1,TEAL,.14)
        # split culm: the hollow bore and its pith strings show through
        d=cat([f(7,-9,1),f(11,-3),f(17,-1.6),f(23,-5,1),f(18,-8.6),f(12,-9.6)])
        p.cel(d,(DARK,PITH,PITH),0,0,1.8,S([f(9,-7),f(15,-4.6),f(21,-5)],GLOW,1.3)+S([f(10,-9),f(15,-7.2),f(20,-6.6)],SACF[0],1.1))
        p.ln([f(12,-9.4),f(12.8,-2.6)],DRY[2],1.3);p.ln([f(18,-8.4),f(17.4,-1.8)],DRY[2],1.3)
    if i==3:
        culm_plate(p,f,L,a,b,2,L*.55,TEAL,.1,1);culm_plate(p,f,L,a,b,L*.52,L+1,TEAL,.14)
    if i==4:culm_plate(p,f,L,a,b,3,L+1,TEAL,.16)
    if i!=1 or O('ring','1')=='1':node_ring(p,f,1,a,STRAW if i%2==0 else DRY)
    if i==1 and O('lash','1')=='1':
        p.cel(cat([f(13,-14.4,1),f(15,-4),f(17.6,2.6,1),f(22,1.6,1),f(19.6,-5),f(18,-14.4,1)]),ROOT,(1.2,1),(1,.6),2.2)

# throat pouch: gular membrane strung on hyoid struts
p=new('sac_far',(112,52),'skull_far')
d=cat([(104,49,1),(118,50),(137,55,1),(132,64),(123,74),(112,84),(103,83),(99,72),(100,58)])
rib=''
for q in ([(133,55),(127,63),(112,80)],[(126,53),(119,63),(106,80)],[(118,51),(110,62),(102,74)]):rib+=S(q,SACF[0],3)
rib+=F(ell(113,66,4.5,7,25),SACF[2])+F(ell(119,61,2.4,4,30),'#ffffff')
p.cel(d,SACF,(3.5,3),(1.6,1.2),3,rib)
braid(p,[(101,50),(97,62),(98,76),(104,86)],5,ROOT,3,3,2.2)

# lower bill
p=new('jaw_far',(112,49),'skull_far')
p.cel(cat([(106,45,1),(122,51),(146,56),(160,58,1),(150,62),(128,63),(112,60),(104,54)]),('#4a1630','#7d2440','#a83a4e'),2,1,2.6,S([(118,54),(134,58),(152,59)],'#e4697a',2.4))
for x,y,h in ((124,56,5.5),(131,58,6.5),(138,59.4,5),(145,60.5,6),(152,61,4.6)):p.cel(poly([(x-1.8,y+1.5),(x+.8,y-h),(x+2.4,y+1.5)]),BONE,.7,.5,1.4)
p.cel(cat([(106,50,1),(120,58),(140,61.5),(158,60,1),(168,57,1),(163,65),(146,69.5),(124,68.5),(110,63),(103,55,1)]),TEAL,(2.4,2.6),(1.4,1.2),3.3,S([(118,64),(134,66.4),(152,65.4)],TEAL[0],1.2)+F(cat([(110,58,1),(122,63),(140,65.6,1),(140,72),(116,70)]),STRAW[1])+S([(111,58.5),(122,63),(140,65.4)],INK,1.1)+S([(120,63),(121,69)],STRAW[0],1.1)+S([(129,65),(130,70)],STRAW[0],1.1))

# split reed crown: two fans leaning apart around an open cleft
def tassel(p,base,tip,w,n=4,flip=1):
    f=Frame(base,tip);L=f.L
    p.ln([f(-L*.55,0),f(L*.9,0)],INK,4.2);p.ln([f(-L*.55,0),f(L*.9,0)],DRY[1],1.8)
    d=cat([f(-2,0,1),f(2,-w*.42),f(L*.22,-w*.34,1),f(L*.26,-w*.56),f(L*.52,-w*.36,1),f(L*.56,-w*.46),f(L*.8,-w*.2,1),f(L*1.05,0,1),f(L*.86,w*.2,1),f(L*.66,w*.48),f(L*.6,w*.32,1),f(L*.36,w*.58),f(L*.3,w*.34,1),f(L*.06,w*.44)])
    ins=''.join(S([f(L*(.1+.21*k),0),f(L*(.2+.21*k),w*.3*(-1)**k)],SEED[0],1.2) for k in range(4))+S([f(0,0),f(L*.95,0)],SEED[0],1.2)
    p.cel(d,SEED,(1.4,1.2),(.9,.7),2.4,ins)
p=new('crest_back',(97,30),'skull_far')
leaf(p,[(98,33),(80,30),(63,35),(48,31)],9,TEAL)
tassel(p,(80,19),(57,8),11)
culm(p,[(99,33),(86,20),(75,8)],[7.4,7,6.4],STRAW,(.42,),1,2.4)
leaf(p,[(98,31),(88,20),(86,6),(79,-3)],8,STRAW)
p=new('crest_front',(108,25),'skull_far')
tassel(p,(119,9),(131,-3),9)
leaf(p,[(106,29),(103,16),(108,5),(104,-4)],8.5,STRAW)
culm(p,[(110,29),(115,17),(121,8)],[7.2,6.6,6],STRAW,(.45,),1,2.4)
leaf(p,[(112,28),(124,21),(134,13),(147,10)],7.5,TEAL)

# bittern skull: long level bill, sunken eye, fitted sheath plates
p=new('skull_far',None,'far4')
top=cat([(94,38),(97,28),(108,22),(120,23,1),(130,29),(146,35),(164,39),(178,44,1),(176,52,1),(171,49.5),(160,51),(146,52),(130,52,1),(122,56),(112,59),(101,55),(95,47)])
p.cel(top,TEAL,(3,3.2),(2,1.7),3.5,
  F(cat([(128,45,1),(146,46.5),(166,45,1),(178,48),(170,54),(130,54)]),TEAL[0])+
  F(cat([(118,24,1),(131,30),(150,37),(166,41,1),(150,41),(134,37),(124,31)]),TEAL[2])+
  S([(136,41),(148,43.6),(162,43.8)],TEAL[0],1.2)+S([(134,49.5),(148,49.6),(166,47.4)],DEEP[0],1.4))
# hooked bill tip sheath
p.cel(cat([(163,38.4,1),(172,40),(180,45,1),(178.5,55,1),(172.5,50.5),(163,51,1),(166,45)]),STRAW,(2,2),(1.2,1),2.4)
p.fill(cat([(155,41.6,1),(160,40.6),(162.4,43,1),(158,44)]),INK)
# cheek sheath leaves, lapped like a reed node
for (x0,y0),(x1,y1),pal in (((92,53),(121,56),DEEP),((88,44.5),(126,51.5),TEAL),((90,35.5),(117,43),DEEP)):
    f=Frame((x0,y0),(x1,y1));L=f.L
    p.cel(cat([f(0,-1,1),f(8,-4),f(L*.6,-4.4),f(L,-1.6,1),f(L-5,3.6,1),f(L*.5,4),f(9,2.8)]),pal,(1.2,2.2),(.9,1.3),2.4)
for x,h in ((134,5.6),(141,7.4),(148,5),(155,6.4)):p.cel(poly([(x-2,51),(x+.6,51+h),(x+2.4,51)]),BONE,.7,.5,1.4)
# eye: brow plate over a dark socket
p.fill(cat([(110,33,1),(122,32),(136,41,1),(128,46.5),(116,44.5)]),INK)
p.fill(cat([(114,36.6,1),(123,36),(132,41.4,1),(126,44),(118,42.6)]),EYE);p.fill(cat([(114,36.6,1),(122,36),(127,38.4,1),(119,39.4)]),'#fff0a0')
p.fill(ell(123.6,40,1.5,3.6,-12),INK);p.fill(ell(121.4,38.2,1.1,1.1),'#fff')
p.cel(cat([(105,31,1),(116,28.4),(128,32),(139,41,1),(127,37.4),(114,36.4)]),STRAW,(1.6,1.6),(1.1,.9),2.4)
p.cel(circle(111,50,3.6),BONE,1.2,.8,1.8);p.fill(circle(111,50,1.2),INK)

# ================= WOVEN BASE =================
p=new('roots',(88,168))
# toes grip the ground on both sides
for pts,w in (([(24,170),(10,176),(2,184),(-8,186)],[9,8.6,7,2.6]),([(30,178),(20,184),(8,187)],[8,7,3]),([(150,180),(168,180),(178,185),(192,187)],[9,8.6,7,2.6])):
    c=sample(pts,10);p.cel(tube(pts,w,False),ROOT,(1.8,1.8),(1.1,.9),3,S(c[3:-6],ROOT[0],1.1))

AMB=('#5a3a26','#a8743f','#eab968')
# a floating raft: hollow culms laid in courses, bowed under the weight of the necks
p.fill(cat([(14,190,1),(10,170),(26,156),(60,150),(100,152),(140,154),(158,168),(162,190,1)]),INK)
def laid(y0,y1,x0,x1,w,pal,end,nodes):
    mx=(x0+x1)/2;pts=[(x0,y0),(mx,y1),(x1,y0)];c=sample(pts,14);m=len(c)
    p.cel(tube(pts,[w,w+.6,w],False),pal,(.6,2.8),(.3,1.7),2.6)
    for q in nodes:
        x,y=c[int(q*(m-1))];p.ln([(x-.4,y-w/2-.6),(x+1.2,y),(x-.4,y+w/2+.6)],INK,3.4);p.ln([(x-.4,y-w/2),(x+1.2,y),(x-.4,y+w/2-.6)],pal[2],1.3)
    for x,k in ((x0,-1),(x1,1)):
        if k not in end:continue
        p.fill(ell(x,y0,w*.42+1.2,w/2+1.4),INK);p.fill(ell(x,y0,w*.42-.2,w/2),pal[2]);p.fill(ell(x+.3,y0+.2,w*.42-1.8,w/2-1.8),DARK)
laid(160,157.4,30,150,8.4,AMB,(1,),(.2,.86))
laid(168,166.4,16,164,9,DRY,(1,-1),(.14,.42,.8))
laid(176.4,175.6,24,156,9,REED,(1,),(.3,.62))
laid(184.6,184.6,12,168,8.6,DRY,(1,-1),(.2,.5,.74))
for x in ((58,100) if O('raft','1')=='1' else ()):
    for dx in (0,):p.ln([(x+dx,155),(x+dx+1.4,170),(x+dx,187.6)],INK,5.6)
    for dx in (0,):p.ln([(x+dx,155),(x+dx+1.4,170),(x+dx,187.6)],ROOT[2],2.6)
def rt(pts,w,pal=ROOT,ink=3):
    c=sample(pts,10);p.cel(tube(pts,w,True),pal,(2.4,2),(1.6,1.2),ink)
# root straps lash the courses and run on into the throat skirts
# skirts: root fibres run up out of the bed and splay across each throat membrane
def skirt(p,top,bot,mem,n,seed):
    """top and bot are left to right edges. Fibres stitch the bed to the neck."""
    T=sample(top,8);B=sample(bot,8)
    d=cat([(*top[0],1)]+[tuple(q) for q in top[1:-1]]+[(*top[-1],1),(*bot[-1],1)]+[tuple(q) for q in bot[-2:0:-1]]+[(*bot[0],1)])
    at=lambda c,q:c[min(len(c)-1,max(0,int(q*(len(c)-1))))]
    mid=lambda q,k:(at(T,q)[0]*(1-k)+at(B,q)[0]*k,at(T,q)[1]*(1-k)+at(B,q)[1]*k)
    band=lambda k:[mid(q/6,k+(.05 if q%2 else -.03)) for q in range(7)]
    # rolled gill folds run around the neck, darker towards the bed
    ins=F(cat([(*q,) for q in band(.62)]+[(x,y+9) for x,y in B[::-8]]),mem[0])+S(band(.3),INK,1.7)+S([(x+.4,y+1.7) for x,y in band(.3)],mem[2],1.5)
    p.cel(d,mem,(3,2.4),(1.6,1.2),3,ins)
    # long root fibres climb diagonally and grip the neck itself
    for q0,q1,h,w in n:
        x0,y0=mid(q0,1.05);x1,y1=mid(q1,.4);x2,y2=mid(q1+(q1-q0)*.35,h)
        p.cel(tube([(x0,y0),(x1,y1),(x2,y2)],[w,w*.9,1.8],False),ROOT,(1.3,1),(1,.6),2.2)
skirt(p,[(47,136),(60,140),(74,143),(84,139)],[(32,150),(50,157),(70,160),(92,154)],SACF,[(.3,.12,-.9,6)],2)
# ================= NEAR HYDRA: stout neck of bark vertebrae =================
NJ=[J['reed_near'],J['near1'],J['near2'],J['skull_near']];NN=['reed_near','near1','near2'];NW=[(40,37),(37,34),(34,31)]
def spine(p,f,s,t,h,w=9):
    """Raised vertebral spur seated in a socket."""
    p.fill(ell(*f(s,t+1.5),w*.62,3.6,math.degrees(math.atan2(f.u[1],f.u[0]))),INK)
    p.cel(cat([f(s-w*.45,t+2,1),f(s-w*.2,t-h*.5),f(s+w*.35,t-h,1),f(s+w*.42,t-h*.4),f(s+w*.5,t+2,1)]),BONE,(1.6,1.4),(.9,.7),2.6,S([f(s+w*.1,t-h*.6),f(s+w*.2,t)],BONE[0],1.1))
for i in range(3):
    f=Frame(NJ[i],NJ[i+1]);L=f.L;a,b=NW[i];r=lambda s:(a+(b-a)*max(0,min(L,s))/L)/2
    p=new(NN[i],NJ[i],'roots' if i==0 else NN[i-1])
    for s,h in [[(4,11),(17,14)],[(3,13),(17,16)],[(4,14),(18,11)]][i]:spine(p,f,s,-r(s)+1,h,10)
    p.cel(smoothseg(f,a*.94,b*.94,L,9,8),MOSS,(3.5,2),(1.6,1))
    # two lapped bark plates, the lower one chipped to show pale heartwood
    for k,(s0,s1) in enumerate([(-6,L*.45),(L*.3,L+5)]):
        t1=.18-.1*k
        lip=[f(s0+1,r(s0)*t1,1),f(s0+(s1-s0)*.4,r(s0)*(t1+.12),1),f(s0+(s1-s0)*.5,r(s0)*(t1-.12),1),f(s0+(s1-s0)*.72,r(s1)*(t1+.16)),f(s1,r(s1)*t1,1)] if (i+k)%2 else [f(s0+1,r(s0)*t1,1),f((s0+s1)/2,r(s0)*(t1+.2)),f(s1,r(s1)*t1,1)]
        d=cat([f(s0+3,-r(s0)*1.04,1),f(s0-1,-r(s0)*.4)]+lip+[f(s1+2,-r(s1)*.45),f(s1-3,-r(s1)*1.12,1)])
        ins=F(cat([f(s0,-r(s0)*.35,1),f((s0+s1)/2,-r(s0)*.45),f(s1+3,-r(s1)*.35,1),f(s1+3,r(s1),1),f(s0,r(s0),1)]),OLIVE[0]) if k else ''
        if (i+k)%2:ins+=F(cat([f(s0+(s1-s0)*.4,r(s0)*(t1+.14),1),f(s0+(s1-s0)*.42,r(s0)*(t1-.18)),f(s0+(s1-s0)*.52,r(s0)*(t1-.36)),f(s0+(s1-s0)*.7,r(s1)*(t1+.0)),f(s0+(s1-s0)*.72,r(s1)*(t1+.2),1)]),BARK[2])
        p.cel(d,OLIVE,(3,2.2),(1.8,1.3),2.8,ins)
    # ventral tendons: braided root fibre that tightens before the lunge
    T=[f(-6,r(0)*.62),f(L*.5,r(L/2)*.76),f(L+5,r(L)*.62)];w=r(L/2)*.8
    p.cel(tube(T,[w,w],True),ROOT,(2,1.6),(1.4,1),2.6,''.join(S([f(-6,r(0)*.62+q*w),f(L*.5,r(L/2)*.76+q*w),f(L+5,r(L)*.62+q*w)],INK,1.6) for q in (0.02,)))
    # moss tuft
    if i!=1:
        x,y=f(L*.62,-r(L)*.5);p.cel(cat([(x-5,y,1),(x-4,y-4,1),(x-1.5,y-1.6,1),(x,y-6,1),(x+2,y-1.6,1),(x+5,y-4,1),(x+5,y+1,1)]),REED,.9,.7,1.6)

# deep gular pouch slung under the shovel
p=new('sac_near',(149,122),'jaw_near')
d=cat([(140,118,1),(160,126),(186,136),(203,140,1),(196,150),(180,160),(162,163),(147,155),(139,138)])
ins=F(ell(160,146,8,10,20),SACN[2])+F(ell(156,140,2.8,4.4,20),'#fff6d8')
for q in ([(146,121),(150,138),(156,160)],[(160,127),(165,144),(170,162)],[(174,132),(178,146),(182,158)],[(188,137),(189,146),(190,153)]):ins+=S(q,SACN[0],3.4)
for q in ([(150,138),(157,142),(165,144)],[(165,144),(172,143),(178,146)],[(153,150),(160,154),(168,154)]):ins+=S(q,SACN[0],1.3)
p.cel(d,SACN,(4,3.4),(1.8,1.3),3,ins)
# fibres climb from the bed into the membrane
for q in ([(139,136),(146,150),(160,163),(178,162)],):
    braid(p,q,5,ROOT,3,5,2.2)

# shovel jaw: long scoop with four cutting tusks across the lip
p=new('jaw_near',(147,117),'skull_near')
p.cel(cat([(146,110,1),(164,118),(188,124),(208,123,1),(206,132),(180,134),(156,128)]),('#4a1630','#7d2440','#a83a4e'),2,1,2.4,''.join(S([(x,y),(x-3,y+7)],'#c24f5e',1.5) for x,y in ((160,117),(167,120),(174,122),(181,123.4),(188,124.5)))+S([(158,121),(178,127),(196,128)],'#ef7f86',2.6))
for x,y,h in ((165,125,6),(173,128,7),(181,130,6)):p.cel(poly([(x-2.4,y+2),(x+.4,y-h),(x+2.8,y+2)]),BONE,.8,.6,1.5)
# cutting tusks
for x,y,w in ((203,127,6),(208.6,126,6.4),(214.4,124.4,6)):p.cel(cat([(x-w/2,y+5,1),(x-w/2+.4,y-9,1),(x+w/2-.2,y-10.6,1),(x+w/2+.4,y+4,1)]),BONE,(1.6,1),(1,.8),2,S([(x,y-6),(x+.3,y+2)],BONE[0],1))
p.cel(cat([(140,113,1),(152,122),(170,130),(190,134),(206,131,1),(220,125,1),(219,135),(210,143),(190,146),(166,142),(148,133),(138,122)]),BARK,(3,3.2),(1.8,1.6),3.5,
  S([(154,129),(172,136),(192,139.4),(204,138)],INK,1.6)+F(cat([(154,133,1),(172,139),(192,142),(206,140,1),(204,150),(160,146)]),BARK[0])+S([(158,135),(176,141),(192,142.6)],BARK[0],1.2)+S([(196,135),(200,144)],BARK[0],1.3))
# lashed iron-dark lip binds the tusks to the bone
p.cel(cat([(197,132.4,1),(208,130),(221,123.6,1),(222,131),(213,138),(199,140,1)]),STRAW,(1.8,2),(1.1,1),2.4)
for x,y in ((203,135),(209,133.4),(215,130.4)):p.fill(circle(x,y,1.25),INK)
# hinge leaf
p.cel(cat([(138,110,1),(150,113),(160,122,1),(155,131),(144,129),(137,120)]),OLIVE,(2.2,2.2),(1.4,1.2),2.6,S([(143,117),(150,121),(154,127)],OLIVE[0],1.2))

# broad skull: buttressed brow, short blunt snout, sheathed cheek
p=new('skull_near',None,'near2')
# root knuckles down the nape
for x,y,r in ((122,92,7.5),(131,85,8)):p.cel(cat([(x-r,y+4,1),(x-r*.9,y-r*.7),(x-r*.1,y-r),(x+r*.8,y-r*.4),(x+r,y+5,1)]),BARK,(2,2),(1.3,1),2.8,S([(x-r*.4,y-r*.4),(x,y+2)],BARK[0],1.2))
p.cel(cat([(119,104),(121,92),(133,84),(148,83,1),(160,88),(176,93),(191,99,1),(200,107,1),(198,117,1),(190,114),(178,116),(163,115,1),(155,121),(142,124),(127,119)]),OLIVE,(3.4,3.4),(2,1.7),3.5,
  F(cat([(160,108,1),(178,109.5),(200,109,1),(200,119),(160,119)]),OLIVE[0])+F(cat([(150,85,1),(166,91),(184,98,1),(172,98),(158,95)]),OLIVE[2])+S([(168,104),(180,105.6),(192,106)],OLIVE[0],1.3))
# nose shield
p.cel(cat([(180,94.6,1),(192,98),(202,106.6,1),(200.6,121,1),(193.6,115.4),(184,116,1),(187,106)]),BARK,(2.2,2.2),(1.4,1.2),2.6,S([(188,100),(193,106),(192,113)],BARK[0],1.2))
p.fill(cat([(191,103,1),(196,103.4),(197.6,107,1),(193,107)]),INK)
for x,h in ((168,6.4),(175.6,8.6)):p.cel(poly([(x-2.6,114.6),(x+.8,114.6+h),(x+3,114.6)]),BONE,.8,.6,1.6)
# jowl: long bark leaves lapped back over the neck, parallel to the jaw
for (x0,y0),(x1,y1),pal in (((118,119),(152,126),MOSS),((112,109.5),(159,120),OLIVE),((113,99),(162,112.4),MOSS)):
    f=Frame((x0,y0),(x1,y1));L=f.L
    p.cel(cat([f(0,-1,1),f(9,-5),f(L*.6,-5.4),f(L,-3,1),f(L-1,3.4),f(L-7,4.8,1),f(L*.55,4.6),f(10,3.4)]),pal,(1.4,2.6),(1,1.5),2.6)
# eye under a heavy split brow
p.fill(cat([(142,95,1),(156,94),(173,103.4,1),(163,109),(149,106.4)]),INK)
p.fill(cat([(147,99,1),(158,98.6),(168.6,103.6,1),(161,106.6),(152,104.6)]),EYE);p.fill(cat([(147,99,1),(157,98.6),(162,101,1),(152,102)]),'#fff0a0')
p.fill(ell(159,102.8,1.7,3.8,-10),INK);p.fill(ell(156.4,100.8,1.2,1.2),'#fff')
p.cel(cat([(134,90,1),(147,88.6),(160,92),(177,103.4,1),(163,99.6),(150,98.4),(137,97.6,1)]),BARK,(2,2),(1.4,1.1),2.8,S([(141,93.4),(150,93.4),(160,96.4)],BARK[0],1.2))
p.cel(poly([(148,90),(153,83),(156.6,91.6)]),BONE,1.2,.8,2)
p.cel(circle(146,116.6,4.4),BONE,1.4,1,2);p.fill(circle(146,116.6,1.5),INK)

p=new('collar',(100,160),'roots')
skirt(p,[(80,143),(92,149),(108,150),(121,144)],[(68,158),(86,167),(114,168),(134,157)],SACN,[(.06,.16,-.35,6.4),(.96,.84,-.4,6.4),(.44,.36,-.5,5)],1)
# ================= FRONT REEDS =================
p=new('reeds',(32,180),'roots')
leaf(p,[(26,185),(10,170),(-3,163),(-16,167)],8.5,REED)
leaf(p,[(32,186),(24,168),(16,150),(4,140)],9,OLIVE)
culm(p,[(38,187),(37,170),(34,154)],[10,9.6,9],DRY,(.5,),1)
p.cel(cat([(14,189,1),(18,182),(30,180),(42,182),(48,189,1)]),MOSS,1.6,1.2,2.4)
p=new('reeds_near',(139,184),'roots')
leaf(p,[(136,187),(124,179),(112,177),(100,182)],8,OLIVE)
p.cel(cat([(124,189,1),(129,183),(139,181.6),(148,183),(153,189,1)]),MOSS,1.6,1.2,2.4)

ORDER=['stalks','reed_far','far1','far2','far3','far4','sac_far','jaw_far','crest_back','skull_far','crest_front','roots','reed_near','near1','near2','collar','sac_near','jaw_near','skull_near','reeds','reeds_near']
