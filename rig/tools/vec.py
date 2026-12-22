"""Vector helpers for bespoke creature cutouts. Everything is in rest-canvas logical units."""
import math
INK='#1b1324'
def cat(pts,closed=True):
    # Smooth spline. A third element marks a corner.
    n=len(pts);P=[p[:2] for p in pts];C=[len(p)>2 for p in pts]
    def tan(i,side):
        if C[i] or (not closed and i in (0,n-1)):
            j=(i+1)%n if side>0 else (i-1)%n
            if not closed and ((side>0 and i==n-1) or (side<0 and i==0)):return (0,0)
            return ((P[j][0]-P[i][0])*side*.9,(P[j][1]-P[i][1])*side*.9)
        a,b=P[(i-1)%n],P[(i+1)%n];return ((b[0]-a[0])*.5,(b[1]-a[1])*.5)
    d=f'M{P[0][0]:.2f} {P[0][1]:.2f}'
    for i in range(n if closed else n-1):
        j=(i+1)%n;t0=tan(i,1);t1=tan(j,-1)
        L=math.dist(P[i],P[j])
        def cap(t):
            m=math.hypot(*t);return t if m<=L*1.1 or m==0 else (t[0]*L*1.1/m,t[1]*L*1.1/m)
        t0,t1=cap(t0),cap(t1)
        d+=f'C{P[i][0]+t0[0]/3:.2f} {P[i][1]+t0[1]/3:.2f} {P[j][0]-t1[0]/3:.2f} {P[j][1]-t1[1]/3:.2f} {P[j][0]:.2f} {P[j][1]:.2f}'
    return d+('Z' if closed else '')
def poly(pts):return 'M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y,*_ in pts)+'Z'
def line(pts):return cat(pts,False)
def sample(pts,n=10):
    out=[];m=len(pts)
    for i in range(m-1):
        p0=pts[max(0,i-1)];p1=pts[i];p2=pts[i+1];p3=pts[min(m-1,i+2)]
        for k in range(n):
            t=k/n;out.append(tuple(.5*(2*p1[a]+(p2[a]-p0[a])*t+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*t*t+(3*p1[a]-p0[a]-3*p2[a]+p3[a])*t**3) for a in (0,1)))
    return out+[tuple(pts[-1][:2])]
def tube(pts,w,round_ends=True,n=10):
    # Outline of a spline with varying full width.
    c=sample(pts,n);m=len(c);L=[];R=[]
    for i,(x,y) in enumerate(c):
        a=c[max(0,i-1)];b=c[min(m-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1
        q=i/(m-1)*(len(w)-1);k=min(len(w)-2,int(q));r=(w[k]+(w[k+1]-w[k])*(q-k))/2
        L.append((x+dy/l*r,y-dx/l*r));R.append((x-dy/l*r,y+dx/l*r))
    def cap(i,j,r):
        # Half circle beyond an end.
        (x,y),(u,v)=c[i],c[j];a=math.atan2(y-v,x-u);return [(x+r*math.cos(a+t),y+r*math.sin(a+t)) for t in [math.pi/2*(k/4) for k in range(-3,4)]]
    e=cap(-1,-2,w[-1]/2) if round_ends and w[-1]>1 else []
    s=cap(0,1,w[0]/2) if round_ends and w[0]>1 else []
    return poly(L+e+R[::-1]+s)
class Frame:
    # Local axes along a bone. s runs from A to B, t is positive on the ventral side.
    def __init__(self,A,B):
        self.A=A;self.L=math.dist(A,B);self.u=((B[0]-A[0])/self.L,(B[1]-A[1])/self.L);self.v=(-self.u[1],self.u[0])
    def __call__(self,s,t,*c):return (self.A[0]+self.u[0]*s+self.v[0]*t,self.A[1]+self.u[1]*s+self.v[1]*t,*c)
class Part:
    n=0
    def __init__(self,name,pivot,parent=None):self.name=name;self.pivot=pivot;self.parent=parent;self.out=[]
    def uid(self):Part.n+=1;return f'i{Part.n}'
    def fill(self,d,c,extra=''):self.out.append(f'<path d="{d}" fill="{c}" {extra}/>');return self
    def ln(self,pts,c=INK,w=1.5,raw=False):
        if w<THIN and c!=INK:return self
        self.out.append(f'<path d="{pts if raw else line(pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>');return self
    def cel(self,d,pal,s=3,h=1.5,ink=3.5,inside=''):
        # Flat fill, one lower right shadow and one upper left highlight cut from the shape itself.
        shade,base,light=pal;i=self.uid();sx,sy=s if isinstance(s,tuple) else (s,s);hx,hy=h if isinstance(h,tuple) else (h,h)
        self.out.append(f'<clipPath id="{i}"><path d="{d}"/></clipPath><mask id="m{i}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="360" height="320"><rect x="-60" y="-60" width="360" height="320" fill="#fff"/><path d="{d}" fill="#000" transform="translate({-sx} {-sy})"/></mask>'
          f'<g clip-path="url(#{i})"><path d="{d}" fill="{light}"/><path d="{d}" fill="{base}" transform="translate({hx} {hy})"/><path d="{d}" fill="{shade}" mask="url(#m{i})"/>{inside}</g>')
        if ink:self.out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{ink}" stroke-linejoin="round"/>')
        return self
def F(d,c):return f'<path d="{d}" fill="{c}"/>'
THIN=1.25
def S(pts,c=INK,w=1.5):
    if w<THIN and c!=INK:return ''
    return f'<path d="{line(pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def circle(x,y,r):return f'M{x-r:.2f} {y:.2f}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z'
def ell(x,y,a,b,rot=0):
    p=[];t=math.radians(rot)
    for k in range(24):
        q=k*math.tau/24;X,Y=a*math.cos(q),b*math.sin(q);p.append((x+X*math.cos(t)-Y*math.sin(t),y+X*math.sin(t)+Y*math.cos(t)))
    return poly(p)

# ---------- hollow reed helpers ----------
def culm(p,pts,w,pal,nodes=(),cut=None,ink=2.6,bore="#141a2a"):
    """Hollow stalk with node collars. cut opens the tip to show the bore."""
    p.cel(tube(pts,w,False),pal,s=(1.6,.6),h=(1.1,.3),ink=ink)
    c=sample(pts,12);m=len(c)
    for q in nodes:
        i=int(q*(m-1));x,y=c[i];a=c[max(0,i-1)];b=c[min(m-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);k=min(len(w)-2,int(q*(len(w)-1)));r=w[k]/2+1.1
        nx,ny=-dy/l,dx/l
        p.ln([(x-nx*r,y-ny*r),(x+dx/l*1,y+dy/l*1),(x+nx*r,y+ny*r)],INK,3.6);p.ln([(x-nx*(r-.6),y-ny*(r-.6)),(x+dx/l*1,y+dy/l*1),(x+nx*(r-.8),y+ny*(r-.8))],pal[2],1.3)
    if cut:
        (x,y),(u,v)=c[-1],c[-3];a=math.degrees(math.atan2(y-v,x-u))+90;r=w[-1]/2
        p.fill(ell(x,y,r+.9,r*.55+.7,a),INK);p.fill(ell(x,y,r-.2,r*.42,a),pal[2]);p.fill(ell(x+.3,y+.3,r-1.4,r*.26,a),bore)
def leaf(p,pts,w,pal,ink=2.6,notch=None,mid=False):
    c=sample(pts,8);d=tube(pts,[w*.45,w,w*.8,.3],False)
    p.cel(d,pal,s=(1.5,1.2),h=(.9,.6),ink=ink,inside=S(c[2:-6],INK if mid else pal[0],1.5 if mid else 2.3))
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

def smoothseg(f,a,b,L,e0,e1):
    return cat([f(-e0,0),f(-e0*.7,a*.36),f(0,a/2),f(L*.5,(a+b)/4),f(L,b/2),f(L+e1*.7,b*.36),f(L+e1,0),f(L+e1*.7,-b*.36),f(L,-b/2),f(L*.5,-(a+b)/4),f(0,-a/2),f(-e0*.7,-a*.36)])
def culm_plate(p,f,L,a,b,s0,s1,pal,t1=.12,chip=None,ink=3,band="#1b4f7c",hi=2.6):
    r=lambda s:(a+(b-a)*max(0,min(L,s))/L)/2
    edge=[f(s0,-r(s0)*1.0,1),f(s0-1.6,-r(s0)*.45),f(s0+.4,r(s0)*t1,1)]
    side=[f((s0+s1)/2,r((s0+s1)/2)*(t1+.16)),f(s1,r(s1)*t1,1)]
    if chip:side=[f(s0+(s1-s0)*.42,r(s0)*(t1+.12),1),f(s0+(s1-s0)*.52,r(s0)*(t1-.22),1),f(s0+(s1-s0)*.64,r(s0)*(t1+.14),1)]+side[1:]
    d=cat(edge+side+[f(s1+2.2,-r(s1)*.5),f(s1-.6,-r(s1)*1.12,1),f((s0+s1)/2,-r((s0+s1)/2)*1.2)])
    fib=''
    for t in (-.78,-.46,-.14):fib+=S([f(s0+2.6+abs(t)*2,r(s0)*t),f((s0+s1)/2,r((s0+s1)/2)*(t-.03)),f(s1-2.4-abs(t+.4)*4,r(s1)*t)],pal[0],1)
    fib+=F(cat([f(s0-3,-r(s0)*.34,1),f((s0+s1)/2,-r(s0)*.40),f(s1+3,-r(s1)*.32,1),f(s1+3,r(s1)*.4,1),f(s0-3,r(s0)*.4,1)]),band)+S([f(s0-3,-r(s0)*.34),f((s0+s1)/2,-r(s0)*.40),f(s1+3,-r(s1)*.32)],INK,1.6)
    p.cel(d,pal,(2,1.4),(hi,1.2),ink,fib)
def node_ring(p,f,s,a,pal,k=1.0):
    d=cat([f(s-2.4,-a*.60*k,1),f(s-3.4,-a*.2*k),f(s-2.2,a*.2*k,1),f(s+1.4,a*.24*k,1),f(s+.8,-a*.2*k),f(s+2,-a*.62*k,1)])
    p.cel(d,pal,(1.5,.9),(1,.7),2.4)
def sheath(p,f,pts,pal,ink=2.8):
    d=cat([f(*q) for q in pts]);p.cel(d,pal,(1.8,1.6),(1.1,.9),ink)

def spine(p,f,s,t,h,pal,w=9):
    """Raised vertebral spur seated in a socket."""
    p.fill(ell(*f(s,t+1.5),w*.62,3.6,math.degrees(math.atan2(f.u[1],f.u[0]))),INK)
    p.cel(cat([f(s-w*.45,t+2,1),f(s-w*.2,t-h*.5),f(s+w*.35,t-h,1),f(s+w*.42,t-h*.4),f(s+w*.5,t+2,1)]),pal,(1.6,1.4),(.9,.7),2.6,S([f(s+w*.1,t-h*.6),f(s+w*.2,t)],pal[0],1.1))

# ---------- writing a finished creature ----------
def publish(root,parts,order,close=(),fine=None,scale=20):
    """Raster every part, then write its bones, parents and layers into rig.json. Parts named in close are drawn again at
    scale pixels per unit after fine(part) has added its close marks. Motion and stage keys are left for the caller."""
    import io,json,os
    from PIL import Image
    from playwright.sync_api import sync_playwright
    rig=json.loads((root/'rig.json').read_text())
    rig.update(parts={},bones={},parents={},draw_order=list(order),motion={},prepare={},close={})
    for folder in ('parts','close'):
        (root/folder).mkdir(exist_ok=True)
        for old in (root/folder).glob('*.png'):old.unlink()
    with sync_playwright() as driver:
        browser=driver.chromium.launch(executable_path=os.getenv('CHROMIUM'));page=browser.new_page()
        def shot(p,w,h,box):
            page.set_viewport_size(dict(width=w,height=h))
            page.set_content(f'<style>body{{margin:0}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{box}">'+''.join(p.out)+'</svg>')
            return page.screenshot(omit_background=True)
        for p in parts:
            im=Image.open(io.BytesIO(shot(p,1040,880,'-20 -20 260 220')));l,t,r,b=im.getbbox()
            l,t,r,b=l//4,t//4,(r+3)//4,(b+3)//4;name=p.name;bone=getattr(p,'slot',name)
            im.crop((4*l,4*t,4*r,4*b)).save(root/'parts'/(name+'.png'),optimize=True)
            rig['parts'][name]=dict(bone=bone,size=[r-l,b-t],anchor=[p.pivot[0]+20-l,p.pivot[1]+20-t],rotation=0)
            if bone==name:
                rig['bones'][name]=list(p.pivot);rig['motion'][name]=[0,0,0]
                if p.parent:rig['parents'][name]=p.parent
            if name in close:
                if fine:fine(p)
                (root/'close'/(name+'.png')).write_bytes(shot(p,(r-l)*scale,(b-t)*scale,f'{l-20} {t-20} {r-l} {b-t}'))
                rig['close'][name]=dict(scale=scale)
        browser.close()
    return rig
