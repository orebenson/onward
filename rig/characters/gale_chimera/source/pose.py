"""Poses for Gale Chimera. The four paws are the roots and never turn. The trunk is placed over them and every leg is solved
from its sole up, so the body sinks back, springs and settles while the soles stay flat on the ground."""
import math

# Keys sit close together near contact because the engine smooths each joint by itself, and a leg needs them to add up.
AT = [0, .1, .2, .3, .4, .5, .6, .7, .78, .85, .9, .94, .97, 1, 1.03, 1.07, 1.12, 1.18, 1.24, 1.3, 1.4, 1.5, 1.6, 1.75, 1.88, 2]
# The wings beat once, then haul up while the body sinks over its hams and the neck coils back. The wings slam down, the neck
# whips out and the skull hooks both tusks up through the hero. A shorter toss follows as the wings recover.
GALE = {
    'x': {0: 0, .3: -4, .5: -4, .85: -9, 1: 11, 1.12: 11, 1.24: 6, 1.4: 9, 1.6: 4, 2: 0},
    'y': {0: 0, .3: 3, .5: 2, .85: 8, 1: 3, 1.12: 5, 1.24: 6, 1.4: 3, 1.6: 3, 2: 0},
    'lean': {0: 0, .3: -1, .85: 3, 1: 1, 1.12: 2, 1.4: 0, 2: 0},
    'neck': {0: 0, .3: -7, .5: -5, .85: -20, .9: -19, 1: 17, 1.07: 19, 1.24: 2, 1.4: 13, 1.6: 2, 2: 0},
    'head': {0: 0, .3: 6, .5: 3, .85: 24, .9: 25, 1: -27, 1.07: -38, 1.24: 7, 1.4: -30, 1.6: 2, 2: 0},
    'jaw': {0: 0, .2: 3, .5: 1, .7: 8, .85: 12, .94: 12, 1: -1, 1.12: 0, 1.24: 11, 1.4: -1, 1.6: 6, 2: 0},
    'crest': {0: 0, .3: 6, .85: -12, 1: 14, 1.07: 20, 1.24: -8, 1.4: 12, 1.6: -4, 2: 0},
    'wing': {0: 0, .2: 13, .4: -9, .85: 27, .9: 26, 1: -20, 1.07: -27, 1.24: 7, 1.4: -11, 1.6: 6, 2: 0},
    'hand': {0: 0, .2: 5, .4: -10, .7: 6, .85: 13, .94: 20, 1: 2, 1.12: -21, 1.3: 9, 1.5: -8, 1.75: 4, 2: 0},
    'wing_far': {0: 0, .2: -7, .4: 7, .85: -18, .9: -17, 1: 15, 1.07: 22, 1.24: -5, 1.4: 10, 1.6: -4, 2: 0},
    'tail': {0: 0, .3: 8, .5: -5, .85: 16, 1: -6, 1.12: -8, 1.3: 10, 1.6: -4, 2: 0},
    'plume': {0: 0, .3: -8, .6: 12, .85: 20, 1: -8, 1.12: -14, 1.4: 14, 1.75: -5, 2: 0},
}
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'x': {0: 0, .12: -9, .25: -7, .45: 1, 1: 0}, 'y': {0: 0, .12: 6, .45: 2, 1: 0}, 'lean': {0: 0, .12: -3, .45: 0, 1: 0},
          'neck': {0: 0, .12: -17, .25: -12, .45: 5, 1: 0}, 'head': {0: 0, .12: -12, .45: 5, 1: 0}, 'jaw': {0: 0, .12: 15, .45: 3, 1: 0},
          'crest': {0: 0, .12: 16, .45: -6, 1: 0}, 'wing': {0: 0, .12: 22, .45: -11, .7: 4, 1: 0}, 'hand': {0: 0, .18: 16, .45: -10, 1: 0},
          'wing_far': {0: 0, .12: -13, .45: 8, 1: 0}, 'tail': {0: 0, .12: 14, .45: -6, 1: 0}, 'plume': {0: 0, .18: 20, .58: -8, 1: 0}}
# The legs fold under the body, the wings sag open and the skull comes to rest above the forepaws.
FALL = [0, .07, .15, .22, .3, .37, .45, .52, .6, .7, .8, .9, 1]
DEFEAT = {'x': {0: 0, .15: -8, .45: -1, .7: 2, 1: 2}, 'y': {0: 0, .15: 5, .45: 12, .7: 17, 1: 17}, 'lean': {0: 0, .15: -3, .45: 2, .7: 2, 1: 2},
          'neck': {0: 0, .15: -18, .37: -5, .7: 25, 1: 23}, 'head': {0: 0, .15: -12, .45: 2, .8: 4, 1: 3}, 'jaw': {0: 0, .15: 15, .6: 3, .8: 8, 1: 7},
          'crest': {0: 0, .15: 16, .6: -8, 1: -6}, 'wing': {0: 0, .15: 24, .45: -10, .7: -20, 1: -18}, 'hand': {0: 0, .22: 16, .52: -12, .8: -20, 1: -18},
          'wing_far': {0: 0, .15: -14, .45: 12, .7: 24, 1: 22}, 'tail': {0: 0, .15: 14, .45: -6, .7: -12, 1: -10}, 'plume': {0: 0, .22: 18, .6: -4, 1: 0}}
# One sway standing and moving. Everything that carries weight keeps one beat, so the legs stay joined.
IDLE = {'y': 1, 'x': .5}
WALK = {'x': 3, 'y': .8, 'lean': 1}
LOOSE = {'neck': (1.8, 3, .4), 'head': (-1.6, -3, .8), 'jaw': (2, 3, 1.1), 'crest': (4, 7, 1.2), 'wing': (4, 7, .3), 'hand': (5, 8, 1),
         'wing_far': (-3.5, -6, .5), 'tail': (5, 9, .7), 'plume': (8, 12, 1.4), 'ruff': (1.5, 3, .9)}


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u*u if b == 1 and k[-1] == 2 else u*u*(3-2*u))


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
    for name in LOOSE:
        out[name] = g(name)
    out.update(ruff=g('neck')*.35, tusk=0)
    return out


def track(rig, legs, channels, at):
    rows = [joints(rig, legs, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs):
    gale = track(rig, legs, GALE, AT)
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in rig['bones']:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, gale[k][AT.index(1)]]
        rig['prepare'][k] = gale[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'neck': .3}},
        'gale': {'rests': 'head', 'track': {}, 'at': AT, 'turn': gale, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, FALL), 'swell': {}},
    }
    # The tusks carry the blow. The stance moves out with them, so the hero keeps the old overlap. The bar clears the wings.
    rig['points'] = {'body': [3, 2, 219, 189.8], 'bar': [112, -12], 'hit': [219, 66], 'core': [116, 108],
                     'low': [186, 158], 'look': [176, 52]}
