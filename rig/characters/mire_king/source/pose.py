"""Poses for Mire King. The four webbed feet are the roots and never turn. The trunk is placed over them and every leg is solved
from its sole up, so the hind legs fold and spring open while the flat soles stay on the ground."""
import math

AT = [0, .15, .3, .45, .6, .75, .85, .92, .97, 1, 1.05, 1.12, 1.2, 1.3, 1.4, 1.55, 1.75, 2]
# Trunk shift and lean, then degrees for what it carries and the size of the throat sac. The toad sinks back onto its folded
# hind legs while the sac fills in three gulps, then the legs spring open, the sac empties and the jaws shut on the hero.
LUNGE = {
    'x': {0: 0, .3: -5, .45: -5, .6: -9, .85: -13, 1: 17, 1.12: 17, 1.2: 9, 1.3: 12, 1.55: 5, 2: 0},
    'y': {0: 0, .15: 3, .45: 5, .85: 10, 1: -9, 1.12: -7, 1.2: 3, 1.3: 1, 1.55: 3, 2: 0},
    'lean': {0: 0, .45: -2, .85: -4, 1: 3, 1.12: 4, 1.2: 1, 1.3: 2, 1.55: 0, 2: 0},
    'head': {0: 0, .15: 3, .45: -5, .6: -4, .85: -9, .92: -10, 1: 5, 1.05: 7, 1.12: 5, 1.2: -4, 1.3: 4, 1.55: -2, 2: 0},
    'jaw': {0: 0, .15: -4, .3: -2, .45: -5, .6: -3, .85: -5, .92: 15, 1: -5, 1.05: -6, 1.12: -3, 1.2: 9, 1.3: -4, 1.4: 3, 1.55: 5, 2: 0},
    'sac': {0: 1, .15: 1.14, .3: 1.08, .45: 1.22, .6: 1.15, .75: 1.32, .85: 1.36, 1: .74, 1.12: .7, 1.3: .82, 1.55: 1.08, 1.75: .97, 2: 1},
}
HURT = [0, .12, .25, .45, .7, 1]
FLINCH = {'x': [0, -9, -7, -2, 1, 0], 'y': [0, 5, 5, 2, 1, 0], 'lean': [0, -4, -3, 0, 0, 0], 'head': [0, -13, -9, 3, 1, 0],
          'jaw': [0, 15, 10, 1, -1, 0], 'sac': [1, .72, .8, 1.12, .97, 1]}
# The legs fold right up until the belly settles and the emptied sac hangs slack under the chin.
FALL = [0, .15, .3, .45, .6, .8, 1]
DEFEAT = {'x': [0, -7, -5, -1, 1, 1, 1], 'y': [0, 4, 9, 15, 19, 18, 19], 'lean': [0, -4, -3, 1, 1, 1, 1], 'head': [0, -15, -9, 1, 5, 4, 5],
          'jaw': [0, 15, 12, 8, 4, 6, 5], 'sac': [1, 1.3, 1.1, .8, .62, .66, .62]}
# One sway standing and moving. Everything that carries weight keeps one beat, so the legs stay joined.
IDLE = {'y': 1.2, 'x': .5}
WALK = {'x': 3, 'y': 1.4, 'lean': 1.2}
LOOSE = {'head': (1.4, 2.6, .5), 'jaw': (1.6, 2.4, .9), 'sac': (1.5, 3.5, 1.2)}


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u*u if b == 1 else u*u*(3-2*u))


def heading(a, b):
    return math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))


def bend(a, mid, b, a2, b2):
    """How far both lengths of a limb turn when its ends move to a2 and b2, keeping the drawn bend."""
    p, q = math.dist(a, mid), math.dist(mid, b)
    d = math.dist(a2, b2)
    if not abs(p-q) < d < p+q:
        raise ValueError(f'limb cannot span {d:.1f} with {p:.1f} and {q:.1f}')
    side = 1 if (mid[0]-a[0])*(b[1]-a[1])-(mid[1]-a[1])*(b[0]-a[0]) > 0 else -1
    first = heading(a2, b2)-side*math.degrees(math.acos((p*p+d*d-q*q)/(2*p*d)))
    knee = (a2[0]+p*math.cos(math.radians(first)), a2[1]+p*math.sin(math.radians(first)))
    wrap = lambda n: (n+180) % 360-180
    return wrap(first-heading(a, mid)), wrap(heading(knee, b2)-heading(mid, b))


def joints(rig, legs, v):
    """Degrees per joint for one set of channel values."""
    g = lambda k: v.get(k, 0)
    B, out, lean = rig['bones'], {}, math.radians(g('lean'))
    hub = B['trunk']

    def carried(p):
        x, y = p[0]-hub[0], p[1]-hub[1]
        return hub[0]+g('x')+x*math.cos(lean)-y*math.sin(lean), hub[1]+g('y')+x*math.sin(lean)+y*math.cos(lean)

    for k, (hip, knee, ankle) in legs.items():
        shin, thigh = bend(ankle, knee, hip, ankle, carried(hip))
        out['foot_'+k], out['shin_'+k], out['thigh_'+k] = 0, shin, thigh-shin
        if k == 'fore':
            out['trunk'] = g('lean')-thigh
    out.update(head=g('head'), jaw=g('jaw'), sac=-.5*g('jaw'), crown=0)
    return out


def track(rig, legs, channels, n):
    rows = [joints(rig, legs, {k: v[i] for k, v in channels.items()}) for i in range(n)]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs):
    lunge = track(rig, legs, {k: [ease(v, t) for t in AT] for k, v in LUNGE.items()}, len(AT))
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in rig['bones']:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, lunge[k][AT.index(1)]]
        rig['prepare'][k] = lunge[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {'sac': .07}, 'track': {'head': .3}},
        'lunge': {'rests': 'head', 'track': {}, 'at': AT, 'turn': lunge, 'swell': {'sac': [round(ease(LUNGE['sac'], t), 3) for t in AT]}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, len(HURT)), 'swell': {'sac': FLINCH['sac']}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, len(FALL)), 'swell': {'sac': DEFEAT['sac']}},
    }
    # The snout carries the blow. The bar clears the crown.
    rig['points'] = {'body': [12, 2, 215, 189.8], 'bar': [112, 0], 'hit': [215, 102], 'core': [112, 108],
                     'low': [180, 158], 'look': [164, 72]}
