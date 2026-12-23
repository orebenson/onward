"""Poses for Frost Harrow. The four feet are the roots and never turn. The trunk is placed over them and every leg is solved
from its sole up, so the body sinks back, springs and settles while the soles stay flat on the ground."""
import math

# Keys sit close together near contact because the engine smooths each joint by itself, and a leg needs them to add up.
AT = [0, .1, .2, .3, .4, .5, .6, .7, .78, .85, .9, .94, .97, 1, 1.03, 1.07, 1.12, 1.18, 1.24, 1.3, 1.4, 1.5, 1.6, 1.75, 1.88, 2]
# The body sinks onto its high knees while the near rake is hauled up and back and the plates bristle. The arm then swings over
# and the rake opens out, so its teeth come down on the hero. It drags them home, and the far rake follows with a shorter pull.
CHOP = {
    'x': {0: 0, .3: -4, .5: -4, .85: -9, 1: 10, 1.12: 7, 1.24: 3, 1.4: 8, 1.6: 3, 2: 0},
    'y': {0: 0, .3: 3, .5: 2, .85: 6, 1: 8, 1.12: 8, 1.24: 5, 1.4: 7, 1.6: 3, 2: 0},
    'lean': {0: 0, .3: -1, .85: -4, 1: 5, 1.12: 4, 1.4: 3, 2: 0},
    'arm': {0: 0, .3: -10, .5: -7, .85: -24, .94: -20, 1: 22, 1.07: 20, 1.18: 4, 1.4: -4, 1.6: -5, 2: 0},
    'elbow': {0: 0, .3: -6, .5: -2, .85: -16, .94: -12, 1: 34, 1.07: 44, 1.18: 38, 1.4: 8, 1.6: 2, 2: 0},
    'rake': {0: 0, .3: 6, .5: -4, .7: 8, .85: -14, .94: -34, 1: -70, 1.07: -52, 1.18: -14, 1.4: 0, 1.6: 4, 2: 0},
    'arm_far': {0: 0, .4: -4, .85: 3, 1: -8, 1.12: -16, 1.24: -24, 1.4: -4, 1.6: -1, 2: 0},
    'elbow_far': {0: 0, .4: -6, .85: 4, 1: -14, 1.24: -34, 1.4: -4, 1.6: 4, 2: 0},
    'rake_far': {0: 0, .4: 6, .85: -10, 1: 6, 1.24: -20, 1.4: -34, 1.5: -8, 2: 0},
    'head': {0: 0, .3: -4, .85: -9, 1: 9, 1.12: 5, 1.24: -2, 1.4: 6, 2: 0},
    'jaw': {0: 0, .2: 3, .5: 1, .7: 8, .85: 13, .94: 13, 1: -2, 1.12: 0, 1.24: 9, 1.4: -2, 1.6: 5, 2: 0},
    'plate_1': {0: 0, .3: 4, .85: 9, 1: -4, 1.12: 3, 1.4: -2, 2: 0},
    'plate_2': {0: 0, .3: 5, .85: 11, 1: -5, 1.12: 4, 1.4: -3, 2: 0},
    'plate_3': {0: 0, .3: 6, .85: 13, 1: -6, 1.12: 5, 1.4: -3, 2: 0},
    'mane': {0: 0, .3: 4, .85: 8, 1: -9, 1.12: 7, 1.4: -5, 2: 0},
    'skirt': {0: 0, .3: 3, .85: 6, 1: 10, 1.12: -6, 1.4: 5, 2: 0},
    'beard': {0: 0, .3: 5, .85: 8, 1: 14, 1.12: -8, 1.4: 8, 2: 0},
}
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'x': {0: 0, .12: -9, .25: -7, .45: 1, 1: 0}, 'y': {0: 0, .12: 6, .45: 2, 1: 0}, 'lean': {0: 0, .12: -3, .45: 0, 1: 0},
          'arm': {0: 0, .12: -15, .45: 6, 1: 0}, 'elbow': {0: 0, .12: -12, .45: 7, 1: 0}, 'rake': {0: 0, .18: 16, .45: -8, 1: 0},
          'arm_far': {0: 0, .12: -9, .45: 3, 1: 0}, 'elbow_far': {0: 0, .12: -10, .45: 2, 1: 0}, 'rake_far': {0: 0, .18: -10, .45: 3, 1: 0},
          'head': {0: 0, .12: -13, .45: 4, 1: 0}, 'jaw': {0: 0, .12: 15, .45: 3, 1: 0}, 'plate_1': {0: 0, .12: 9, .45: -3, 1: 0},
          'plate_2': {0: 0, .12: 11, .45: -4, 1: 0}, 'plate_3': {0: 0, .18: 13, .45: -5, 1: 0}, 'mane': {0: 0, .18: 10, .45: -5, 1: 0},
          'beard': {0: 0, .18: 14, .45: -6, 1: 0}, 'skirt': {0: 0, .18: 8, .45: -4, 1: 0}}
# The legs fold, the raised rake falls forward onto the snow and the head sinks between the arms.
FALL = [0, .07, .15, .22, .3, .37, .45, .52, .6, .7, .8, .9, 1]
DEFEAT = {'x': {0: 0, .15: -8, .45: -1, .7: 2, 1: 2}, 'y': {0: 0, .15: 5, .45: 10, .7: 14, 1: 14}, 'lean': {0: 0, .15: -3, .45: 2, .7: 2, 1: 2},
          'arm': {0: 0, .15: -16, .37: -4, .7: 29, 1: 29}, 'elbow': {0: 0, .15: -12, .37: 8, .7: 57, 1: 56}, 'rake': {0: 0, .22: 14, .52: -80, .7: -128, .8: -130, 1: -126},
          'arm_far': {0: 0, .15: -10, .45: -12, .7: -14, 1: -14}, 'elbow_far': {0: 0, .15: -10, .7: -8, 1: -8}, 'rake_far': {0: 0, .22: -10, .7: -12, 1: -12},
          'head': {0: 0, .15: -13, .45: 4, .8: 13, 1: 12}, 'jaw': {0: 0, .15: 15, .6: 3, .8: 9, 1: 8}, 'plate_1': {0: 0, .15: 9, .7: -3, 1: -3},
          'plate_2': {0: 0, .15: 11, .7: -5, 1: -5}, 'plate_3': {0: 0, .15: 13, .7: -7, 1: -7}, 'mane': {0: 0, .22: 9, .7: -6, 1: -5},
          'beard': {0: 0, .22: 12, .7: -14, 1: -12}, 'skirt': {0: 0, .22: 7, .7: -4, 1: -3}}
# One sway standing and moving. Everything that carries weight keeps one beat, so the legs stay joined.
IDLE = {'y': 1, 'x': .5}
WALK = {'x': 3, 'y': .8, 'lean': 1}
LOOSE = {'arm': (2.5, 4, .3), 'elbow': (3, 5, .7), 'rake': (-4, -7, 1.1), 'arm_far': (-1.5, -2.5, .5), 'elbow_far': (-1.5, -2.5, .9),
         'rake_far': (2, 3, 1.3), 'head': (1.6, 3, .8), 'jaw': (2, 3, 1.1), 'beard': (3, 5, 1.5), 'mane': (2, 3.5, .9), 'skirt': (2, 4, .8),
         'plate_1': (1.2, 2, .4), 'plate_2': (1.5, 2.5, .7), 'plate_3': (2, 3, 1)}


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
    return out


def track(rig, legs, channels, at):
    rows = [joints(rig, legs, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs):
    chop = track(rig, legs, CHOP, AT)
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in rig['bones']:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, chop[k][AT.index(1)]]
        rig['prepare'][k] = chop[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'head': .3}},
        'chop': {'rests': 'rake', 'track': {}, 'at': AT, 'turn': chop, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, FALL), 'swell': {}},
    }
    # The rakes hang past the jaw, so the hero stands clear of the far one and under the raised teeth.
    rig['points'] = {'body': [2, 1, 240, 189.8], 'bar': [112, -12], 'hit': [238, 112], 'core': [110, 108],
                     'low': [214, 146], 'look': [178, 104]}
