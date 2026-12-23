"""Poses for Reef Tyrant. The four feet are the roots and never turn. The shell is placed over them and every leg is
solved from its sole up, so the weight shifts and crouches while the flat soles stay planted."""
import math

AT = [0, .15, .3, .45, .6, .75, .85, .92, .97, 1, 1.05, 1.12, 1.2, 1.3, 1.4, 1.55, 1.75, 2]
# Shell shift and lean, each wrist's shift and claw turn on the canvas, finger opening, mouth, coral and eyes.
# The near claw rears open over the shell, chops, reopens and snaps a second time for the double blow.
CHOP = {
    'x': {0: 0, .45: -5, .85: -8, 1: 8, 1.12: 7, 1.2: 4, 1.3: 9, 1.55: 5, 2: 0},
    'y': {0: 0, .45: 3, .85: 5, 1: 9, 1.12: 9, 1.2: 6, 1.3: 9, 1.55: 6, 2: 0},
    'lean': {0: 0, .45: -2, .85: -4, 1: 4, 1.12: 4, 1.2: 2, 1.3: 4, 1.55: 2, 2: 0},
    'wx': {0: 0, .45: -4, .85: -10, 1: -32, 1.12: -33, 1.2: -36, 1.3: -36, 1.4: -39, 1.55: -36, 1.75: -21, 2: 0},
    'wy': {0: 0, .45: -14, .85: -20, 1: -13, 1.12: -12, 1.2: -18, 1.3: -13, 1.55: -16, 1.75: -10, 2: 0},
    'claw': {0: 0, .45: -14, .85: -24, 1: 128, 1.12: 131, 1.2: 108, 1.3: 128, 1.55: 62, 1.75: 22, 2: 0},
    'finger': {0: 0, .45: -14, .85: -24, .97: -14, 1: 18, 1.12: 22, 1.2: -12, 1.3: 20, 1.4: 14, 1.55: 0, 2: 0},
    'wx_1': {0: 0, .45: 2, .85: 4, 1: 2, 1.3: 2, 2: 0},
    'wy_1': {0: 0, .45: -4, .85: -7, 1: 7, 1.3: 7, 2: 0},
    'claw_1': {0: 0, .45: 5, .85: 9, 1: -14, 1.2: -9, 1.3: -14, 2: 0},
    'finger_1': {0: 0, .45: 8, .85: 15, 1: -5, 1.2: 6, 1.3: -5, 2: 0},
    'mouth': {0: 0, .15: 4, .3: -2, .45: 7, .6: 3, .85: 15, 1: -3, 1.2: 8, 1.3: -3, 1.55: 6, 1.75: 0, 2: 0},
    'coral': {0: 0, .45: 2, .85: 4, 1: -5, 1.12: 5, 1.3: -4, 1.55: 3, 2: 0},
    'eyes': {0: 0, .85: -5, 1: 6, 1.3: 6, 2: 0},
}
HURT = [0, .12, .25, .45, .7, 1]
FLINCH = {'x': [0, -7, -6, -2, 1, 0], 'y': [0, 4, 5, 2, 0, 0], 'lean': [0, -5, -4, -1, 0, 0],
          'wx': [0, -5, -4, 0, 0, 0], 'wy': [0, -6, -4, 0, 0, 0], 'claw': [0, -16, -12, -2, 2, 0], 'finger': [0, -14, -8, 2, 0, 0],
          'wx_1': [0, -3, -2, 0, 0, 0], 'wy_1': [0, 4, 3, 0, 0, 0], 'claw_1': [0, -12, -9, 0, 1, 0], 'finger_1': [0, 12, 7, -2, 0, 0],
          'mouth': [0, 14, 10, 3, 0, 0], 'coral': [0, 8, -4, 3, -1, 0], 'eyes': [0, -10, -7, 0, 0, 0]}
# The legs fold until the belly rests between the soles, and the claws drop open.
FALL = [0, .15, .3, .45, .6, .8, 1]
DEFEAT = {'x': [0, -5, -3, 0, 2, 2, 2], 'y': [0, 2, 9, 18, 25, 24, 25], 'lean': [0, -5, -2, 2, 4, 3, 3],
          'wx': [0, -6, 0, 4, 5, 5, 5], 'wy': [0, -14, -12, -4, -1, -2, -1], 'claw': [0, -20, 10, 60, 98, 94, 96], 'finger': [0, -20, -16, -12, -10, -14, -14],
          'wx_1': [0, 0, 2, 6, 9, 9, 9], 'wy_1': [0, -4, 4, 14, 22, 21, 22], 'claw_1': [0, 8, -8, -34, -56, -53, -54], 'finger_1': [0, 14, 12, 10, 8, 12, 12],
          'mouth': [0, 14, 12, 8, 14, 12, 12], 'coral': [0, 6, 3, -4, 6, -3, 0], 'eyes': [0, -9, 0, 8, 14, 13, 13]}
# One direction of sway standing and moving. Everything that carries weight keeps one beat, so the legs stay joined.
IDLE = {'y': 1.3, 'x': .3, 'wy': 2, 'wy_1': 2, 'claw': 1.5, 'claw_1': -1.5}
WALK = {'x': 3, 'y': 1, 'lean': 1.4, 'wx': 1, 'wy': 3, 'wy_1': -3, 'claw': 3, 'claw_1': 3}
LOOSE = {'finger': (4, 6, .8), 'finger_1': (-4, -6, 1.3), 'jaw': (3, 5, .5), 'jaw_1': (-3, -5, .5), 'coral': (1.6, 3, .9), 'eye': (2, 3, .6), 'eye_far': (2, 3, 1)}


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
    hub = B['carapace']

    def carried(p):
        x, y = p[0]-hub[0], p[1]-hub[1]
        return hub[0]+g('x')+x*math.cos(lean)-y*math.sin(lean), hub[1]+g('y')+x*math.sin(lean)+y*math.cos(lean)

    for k, (hip, knee, ankle) in legs.items():
        shin, thigh = bend(ankle, knee, hip, ankle, carried(hip))
        out['foot_'+k], out['shin_'+k], out['thigh_'+k] = 0, shin, thigh-shin
        if k == 'c':
            out['carapace'] = g('lean')-thigh
    for n in ('', '_1'):
        s, e, w = B['arm'+n], B['wrist'+n], B['claw'+n]
        upper, fore = bend(s, e, w, carried(s), (w[0]+g('x')+g('wx'+n), w[1]+g('y')+g('wy'+n)))
        out['arm'+n], out['wrist'+n], out['claw'+n] = upper-g('lean'), fore-upper, g('claw'+n)-fore
        out['finger'+n] = g('finger'+n)
    out.update(jaw=g('mouth'), jaw_1=-g('mouth'), coral=g('coral'), eye=g('eyes'), eye_far=g('eyes'))
    return out


def track(rig, legs, channels, n):
    rows = [joints(rig, legs, {k: v[i] for k, v in channels.items()}) for i in range(n)]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs):
    chop = track(rig, legs, {k: [ease(v, t) for t in AT] for k, v in CHOP.items()}, len(AT))
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in rig['bones']:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, chop[k][AT.index(1)]]
        rig['prepare'][k] = chop[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'eye': .3, 'eye_far': .3}},
        'chop': {'rests': 'claw', 'track': {}, 'at': AT, 'turn': chop, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, len(HURT)), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, len(FALL)), 'swell': {}},
    }
    # Reach, hurtbox and hit centre keep the values the fight was tuned with. The bar clears the raised claw.
    rig['points'] = {'body': [10.2, 44.2, 216.8, 189.8], 'bar': [113.5, 20], 'hit': [216.8, 115.5], 'core': [113.5, 115.5],
                     'low': [180.5, 185], 'look': [116, 107]}
