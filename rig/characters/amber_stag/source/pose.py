"""Poses for Amber Stag. The six feet are the roots and never turn. The trunk is placed over them and every leg is solved
from its sole up, so the weight loads back, drives forward and sinks while the level soles stay on the ground."""
import math

AT = [0, .15, .3, .45, .6, .75, .85, .92, .97, 1, 1.05, 1.12, 1.2, 1.3, 1.4, 1.55, 1.75, 2]
# Trunk shift and lean, then degrees for what it carries. A positive jaw opens the pair, a negative one shuts it. The wing
# cases flare off the hind wings while the jaws gape, then clap down as the jaws shut on the hero and bite once more.
CLAMP = {
    'x': {0: 0, .3: -4, .45: -5, .6: -8, .85: -10, 1: 11, 1.12: 11, 1.2: 6, 1.3: 10, 1.55: 5, 2: 0},
    'y': {0: 0, .45: 5, .85: 8, 1: 4, 1.12: 5, 1.2: 6, 1.3: 4, 1.55: 3, 2: 0},
    'lean': {0: 0, .45: 1, .85: 3, 1: -2, 1.12: -2, 1.2: 1, 1.3: -2, 1.55: 0, 2: 0},
    'neck': {0: 0, .45: 2, .85: 4, 1: -3, 1.12: -2, 1.2: 1, 1.3: -3, 1.55: 0, 2: 0},
    'head': {0: 0, .15: 3, .45: -7, .6: -5, .85: -9, .92: -9, 1: 6, 1.05: 7, 1.12: 5, 1.2: -4, 1.3: 5, 1.4: 3, 1.55: -2, 2: 0},
    'jaw': {0: 0, .15: -5, .3: 7, .45: 12, .6: 10, .85: 18, .92: 19, 1: -11, 1.05: -12, 1.12: -8, 1.2: 11, 1.3: -12, 1.4: -9, 1.55: 4, 2: 0},
    'case': {0: 0, .15: -1, .3: 10, .45: 18, .6: 17, .85: 34, .92: 35, 1: 5, 1.05: 0, 1.12: 3, 1.2: 11, 1.3: 1, 1.55: 4, 1.75: 0, 2: 0},
    'antenna': {0: 0, .3: -10, .6: -16, .85: -22, 1: 6, 1.05: 16, 1.12: 10, 1.2: -8, 1.3: 12, 1.55: -5, 2: 0},
}
HURT = [0, .12, .25, .45, .7, 1]
FLINCH = {'x': [0, -9, -7, -2, 1, 0], 'y': [0, 5, 5, 2, 1, 0], 'lean': [0, -3, -2, 0, 0, 0], 'neck': [0, -4, -3, 1, 0, 0], 'head': [0, -13, -9, 3, 1, 0],
          'jaw': [0, 14, 9, -3, 1, 0], 'case': [0, 17, 11, 2, 1, 0], 'antenna': [0, -24, -10, 8, -3, 0]}
# The legs fold until the belly settles, the jaws rest just off the ground and the cases sag half open.
FALL = [0, .15, .3, .45, .6, .8, 1]
DEFEAT = {'x': [0, -7, -5, -1, 1, 1, 1], 'y': [0, 4, 10, 18, 24, 23, 24], 'lean': [0, -3, -2, 1, 1, 1, 1], 'neck': [0, -4, -2, 1, 2, 2, 2],
          'head': [0, -14, -8, 0, 3, 2, 3], 'jaw': [0, 14, 10, 6, 3, 5, 4], 'case': [0, 20, 26, 14, 9, 12, 11], 'antenna': [0, -22, -6, 14, 26, 21, 23]}
# One sway standing and moving. Everything that carries weight keeps one beat, so the legs stay joined.
IDLE = {'y': 1, 'x': .5}
WALK = {'x': 3, 'y': .8, 'lean': 1}
LOOSE = {'head': (1.4, 2.5, .5), 'jaw_near': (3, 4.5, .9), 'jaw_far': (-2.6, -4, .9), 'antenna': (5, 8, 1.1), 'antenna_far': (4, 7, 1.4),
         'case_near': (1.2, 2, .4), 'case_far': (1.5, 2.6, .5)}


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
        if k == 'mid':
            out['trunk'] = g('lean')-thigh
    out.update(pronotum=g('neck'), head=g('head'), jaw_near=g('jaw'), jaw_far=-.9*g('jaw'), antenna=g('antenna'), antenna_far=.8*g('antenna'),
               case_near=g('case'), case_far=1.2*g('case'), wing=-.15*g('case'))
    return out


def track(rig, legs, channels, n):
    rows = [joints(rig, legs, {k: v[i] for k, v in channels.items()}) for i in range(n)]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs):
    clamp = track(rig, legs, {k: [ease(v, t) for t in AT] for k, v in CLAMP.items()}, len(AT))
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in rig['bones']:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, clamp[k][AT.index(1)]]
        rig['prepare'][k] = clamp[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'head': .3}},
        'clamp': {'rests': 'head', 'track': {}, 'at': AT, 'turn': clamp, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, len(HURT)), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, len(FALL)), 'swell': {}},
    }
    # The stance moves out with the longer jaws, so the hero keeps the old overlap. The bar clears the raised cases.
    rig['points'] = {'body': [11, 23, 232, 188.8], 'bar': [112.4, 6], 'hit': [232, 105.9], 'core': [112.4, 105.9],
                     'low': [177.7, 157.2], 'look': [161, 102]}
