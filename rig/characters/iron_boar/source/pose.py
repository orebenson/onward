"""Poses for Iron Boar. The four hooves are the roots and never turn. The trunk is placed over them and every leg is solved
from its sole up, so the weight loads back, drives forward and sinks while the split soles stay flat on the ground."""
import math

AT = [0, .15, .3, .45, .6, .75, .85, .92, .97, 1, 1.05, 1.12, 1.2, 1.3, 1.4, 1.55, 1.75, 2]
# Trunk shift and lean, then degrees for the joints it carries. The snout drops while the weight loads back over the hams,
# then the head hooks both tusks up through the hero and tosses once more.
HOOK = {
    'x': {0: 0, .3: -5, .45: -6, .6: -9, .85: -11, 1: 11, 1.12: 11, 1.2: 7, 1.3: 10, 1.55: 5, 2: 0},
    'y': {0: 0, .45: 4, .85: 7, 1: 5, 1.12: 5, 1.2: 6, 1.3: 5, 1.55: 3, 2: 0},
    'lean': {0: 0, .45: 2, .85: 4, 1: -3, 1.12: -3, 1.2: 0, 1.3: -2, 1.55: 0, 2: 0},
    'head': {0: 0, .15: -4, .45: 10, .6: 8, .85: 12, .92: 12, 1: -21, 1.05: -25, 1.12: -22, 1.2: -5, 1.3: -19, 1.4: -14, 1.55: 3, 2: 0},
    'jaw': {0: 0, .15: 3, .3: 9, .45: 2, .6: 9, .85: 4, 1: -2, 1.12: 11, 1.2: 5, 1.3: -2, 1.4: 9, 1.55: 4, 1.75: -1, 2: 0},
    'ear': {0: 0, .45: -10, .85: -18, 1: -6, 1.05: 8, 1.12: 12, 1.2: -6, 1.3: 9, 1.55: -4, 2: 0},
    'mane': {0: 0, .45: 6, .85: 13, 1: -5, 1.05: -9, 1.12: 3, 1.3: -5, 1.55: 3, 2: 0},
    'tail': {0: 0, .15: 8, .45: -12, .6: 6, .85: -14, 1: 18, 1.12: 24, 1.3: 4, 1.55: -8, 2: 0},
}
HURT = [0, .12, .25, .45, .7, 1]
FLINCH = {'x': [0, -9, -7, -2, 1, 0], 'y': [0, 5, 5, 2, 1, 0], 'lean': [0, -4, -3, 0, 0, 0], 'head': [0, -17, -12, 4, 1, 0],
          'jaw': [0, 14, 9, 2, 0, 0], 'ear': [0, -20, -8, 6, -2, 0], 'mane': [0, 12, 6, -4, 1, 0], 'tail': [0, 20, -10, 6, -2, 0]}
# The knees fold until the belly tufts reach the ground and the chin settles between the hooves.
FALL = [0, .15, .3, .45, .6, .8, 1]
DEFEAT = {'x': [0, -7, -4, 0, 2, 2, 2], 'y': [0, 4, 8, 12, 15, 14, 15], 'lean': [0, -4, -1, 3, 3, 2, 2], 'head': [0, -18, -10, -5, -5, -6, -5],
          'jaw': [0, 14, 10, 5, 2, 5, 4], 'ear': [0, -18, -6, 12, 20, 16, 18], 'mane': [0, 12, 4, -10, -18, -14, -16], 'tail': [0, 22, 6, -14, -20, -16, -18]}
# One sway standing and moving. Everything that carries weight keeps one beat, so the legs stay joined.
IDLE = {'y': 1, 'x': .5}
WALK = {'x': 3, 'y': .8, 'lean': 1.2}
LOOSE = {'head': (1.6, 4, .5), 'jaw': (2, 3, .9), 'ear': (5, 8, 1.1), 'ear_far': (4, 7, 1.4), 'tail': (8, 13, .9),
         'mane': (1.4, 3, .5), 'mane_far': (1.2, 2.5, .8), 'mane_back': (1.8, 3.5, 1), 'flank': (1.2, 2.5, .7)}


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
    mane = g('mane')
    out.update(head=g('head'), jaw=g('jaw'), ear=g('ear'), ear_far=g('ear')*.8, tail=g('tail'),
               mane=mane, mane_far=mane*.8, mane_back=mane*1.1, flank=mane*.6, tusk=0, tusk_far=0)
    return out


def track(rig, legs, channels, n):
    rows = [joints(rig, legs, {k: v[i] for k, v in channels.items()}) for i in range(n)]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs):
    hook = track(rig, legs, {k: [ease(v, t) for t in AT] for k, v in HOOK.items()}, len(AT))
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in rig['bones']:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, hook[k][AT.index(1)]]
        rig['prepare'][k] = hook[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'head': .3}},
        'hook': {'rests': 'head', 'track': {}, 'at': AT, 'turn': hook, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, len(HURT)), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, len(FALL)), 'swell': {}},
    }
    # The stance moves out with the longer snout, so the hero keeps the old overlap. The bar clears the taller bristles.
    rig['points'] = {'body': [14.2, 34.2, 214, 189.8], 'bar': [109, 22], 'hit': [214, 112], 'core': [109, 112],
                     'low': [174, 158.8], 'look': [166, 104]}
