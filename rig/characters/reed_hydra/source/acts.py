import math,numpy as np
FAR=['reed_far','far1','far2','far3','far4','skull_far'];NEAR=['reed_near','near1','near2','skull_near']
from art import J
def solve(chain,target,head,bias=None,lim=48):
    """Joint turns that put the skull pivot on target with the head at an absolute angle."""
    P=np.array([J[k] for k in chain],float);seg=P[1:]-P[:-1];n=len(seg)
    pref=np.array(bias if bias else [0]*n,float);x=pref.copy()
    # stiffer near the root, so the bend travels up the neck
    w=np.linspace(.9,.5,n)
    def f(x):
        a=np.radians(np.cumsum(x));p=P[0].copy()
        for (dx,dy),t in zip(seg,a):p=p+[dx*math.cos(t)-dy*math.sin(t),dx*math.sin(t)+dy*math.cos(t)]
        over=np.maximum(np.abs(x)-lim,0)
        return np.concatenate([(p-target)*6,(x-pref)*w*.25,np.diff(x)*.12,over*3])
    for _ in range(200):
        r=f(x);Jm=np.stack([(f(x+np.eye(n)[i]*1e-3)-r)/1e-3 for i in range(n)],1)
        x=x-np.linalg.solve(Jm.T@Jm+np.eye(n)*1e-3,Jm.T@r)*.7
    out=[round(float(v)) for v in x]
    return out+[round(head-sum(out))],np.linalg.norm(f(x)[:2])/6
KEYS=[0,.3,.7,.86,1,1.14,1.5,2]
def table(chain,poses):
    rows={k:[] for k in chain}
    for p in poses:
        v=[0]*len(chain) if p is None else solve(chain,*p)[0]
        if p is not None:
            e=solve(chain,*p)[1]
            if e>1.5:print('miss',chain[0],p,round(e,1),v)
        for k,a in zip(chain,v):rows[k].append(a)
    return rows
def apply(rig):
    rig['combat']=dict(rig['combat'])
    o=rig['draw_order']
    far_hit=((148,118),45);near_hit=((138,116),26)
    F=[None,((94,42),-9),((82,38),-24),((132,60),26),((149,119),45),((148,121),49),((94,28),-9),None]
    Nr=[None,((134,108),2),((128,112),3),((114,102),-16),((112,104),-14),((113,103),-14),((126,102),-5),None]
    N=[None,((126,108),6),((104,92),-24),((136,98),4),near_hit,((137,117),18),((124,98),-12),None]
    Fr=[None,((102,35),5),((94,30),-3),((90,34),8),((88,38),14),((88,37),13),((98,35),6),None]
    strike_far={**table(FAR,F),**table(NEAR,Nr),
        'jaw_far':[0,4,26,36,12,-5,3,0],'sac_far':[0,-4,-12,10,22,16,-8,0],'crest_back':[0,-6,-20,12,26,20,-12,0],'crest_front':[0,5,17,-16,-30,-24,8,0],
        'jaw_near':[0,-5,-9,-10,-9,-9,-3,0],'sac_near':[0,2,4,6,5,4,1,0],
        'stalks':[0,-2,-5,4,7,5,-3,0],'reeds':[0,-1,-4,3,6,4,-2,0],'reeds_near':[0,1,3,-4,-8,-5,2,0]}
    strike_near={**table(NEAR,N),**table(FAR,Fr),
        'jaw_near':[0,5,24,26,7,-7,2,0],'sac_near':[0,-3,-9,8,13,8,-4,0],
        'jaw_far':[0,2,8,10,9,7,2,0],'sac_far':[0,1,4,-5,-8,-5,2,0],'crest_back':[0,-4,-12,-14,-10,-8,-3,0],'crest_front':[0,4,12,14,10,8,2,0],
        'stalks':[0,-1,-3,3,5,3,-2,0],'reeds':[0,-1,-3,3,5,3,-1,0],'reeds_near':[0,2,5,-6,-10,-7,3,0]}
    keep=lambda t:{k:v for k,v in t.items() if any(v)}
    lift=['far2','far3','far4','sac_far','jaw_far','crest_back','skull_far','crest_front']
    rig['acts']={
     'reed_far':{'rests':'reed_near','at':KEYS,'turn':keep(strike_far),'swell':{'sac_far':[1,1.12,1.34,1.1,.78,.8,1.06,1],'sac_near':[1,1,.95,.93,.93,.95,1,1],'collar':[1,1,1.03,1,.97,.98,1,1]},'over':{'slots':lift,'before':'reeds','from':.74,'until':1.44}},
     'reed_near':{'rests':'reed_far','at':KEYS,'turn':keep(strike_near),'swell':{'sac_near':[1,1.08,1.24,1.08,.82,1.12,1.04,1],'sac_far':[1,1.02,1.08,1.04,.96,.98,1,1],'collar':[1,1.03,1.07,1,.94,.97,1.01,1]}},
     'stagger':{'at':[0,.12,.34,.62,1],'turn':{'reed_far':[0,-5,-3,1,0],'far1':[0,-7,-5,2,0],'far2':[0,-9,-7,2,0],'far3':[0,-8,-9,3,0],'far4':[0,-6,-8,3,0],'skull_far':[0,16,22,-6,0],'jaw_far':[0,22,16,2,0],'crest_back':[0,18,-16,6,0],'crest_front':[0,-16,18,-6,0],'sac_far':[0,14,-12,5,0],
        'reed_near':[0,-6,-4,1,0],'near1':[0,-8,-7,2,0],'near2':[0,-7,-8,3,0],'skull_near':[0,14,15,-4,0],'jaw_near':[0,16,12,1,0],'sac_near':[0,10,-9,4,0],'stalks':[0,-6,4,-2,0],'reeds':[0,-5,4,-2,0],'reeds_near':[0,6,-4,2,0]},'swell':{'sac_far':[1,.8,.9,1.05,1],'sac_near':[1,.82,.9,1.05,1],'collar':[1,1.06,.97,1.02,1]}},
     'defeat':{'at':[0,.18,.55,.8,1],'turn':{},'swell':{'sac_far':[1,1.25,.7,.55,.5],'sac_near':[1,1.2,.66,.46,.42],'collar':[1,1.05,.95,.9,.88]}}}
    up=table(FAR,[None,((92,26),-24),((130,72),14),((132,84),20),((132,81),16)]);dn=table(NEAR,[None,((124,96),-20),((132,124),10),((134,124),2),((134,122),4)])
    rig['acts']['defeat']['turn']=keep({**up,**dn,'jaw_far':[0,30,16,8,10],'jaw_near':[0,22,4,8,7],'crest_back':[0,-22,20,34,32],'crest_front':[0,18,-14,24,26],'sac_far':[0,-10,14,6,8],'sac_near':[0,-6,6,-10,-9],'stalks':[0,-6,-1,-4,-3],'reeds':[0,-6,5,10,9],'reeds_near':[0,6,-6,-10,-9]})
    # idle, walk, strike. The strike column is only a fallback, acts drive it.
    m={'stalks':(2,3),'reed_far':(1.2,2),'far1':(1.6,2.6),'far2':(2,3),'far3':(2.2,3.2),'far4':(2,3),'sac_far':(3,5),'jaw_far':(2.4,4),'crest_back':(4,6),'skull_far':(-6,-9),'crest_front':(-3.5,-5),
       'roots':(0,0),'reed_near':(1.2,2.2),'near1':(1.8,2.8),'near2':(2,3),'collar':(0,0),'sac_near':(2,4),'jaw_near':(2.2,4),'skull_near':(-3.6,-6),'reeds':(1.6,3),'reeds_near':(-1.6,-3)}
    hit=lambda k:strike_near.get(k,[0]*8)[4]
    rig['motion']={k:[*m[k],hit(k)] for k in o}
    lag={'reed_far':0,'far1':.45,'far2':.9,'far3':1.35,'far4':1.8,'skull_far':2.1,'jaw_far':2.7,'sac_far':2.9,'crest_back':2.6,'crest_front':2.6,'stalks':.8,'reed_near':1.9,'near1':2.3,'near2':2.7,'skull_near':3,'jaw_near':3.6,'sac_near':3.8,'reeds':.4,'reeds_near':1.2}
    breath={'sac_far':.05,'sac_near':.06,'collar':.018}
    track={'far4':.35,'skull_far':.65,'near2':.3,'skull_near':.7}
    rig['acts']['idle']=dict(lag=lag,breath=breath,track=track)
    rig['acts']['reed_far']['track']={'near2':.4,'skull_near':.8};rig['acts']['reed_near']['track']={'far4':.4,'skull_far':.8}
    rig.pop('prepare',None)
    rig['points']={'body':[4.2,-4.5,216.0,188.8],'bar':[110.1,-4.5],'hit':[155,178],'strike':[190,184],'look':[160,66],'core':[110.1,92.2]}
