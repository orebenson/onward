"""Poses for Storm Roc. It hovers, so the trunk is the root. Each leg is solved from the hip to a chosen ankle and the foot
turns back by the same amount, so both soles stay level at one height while the legs reach and the toes close."""
import math

# Keys sit close together because the engine smooths each joint by itself, and a level sole needs them to add up in between.
AT = [0, .08, .16, .24, .32, .4, .48, .56, .64, .72, .8, .85, .89, .93, .97, 1, 1.03, 1.07, 1.12, 1.18, 1.24, 1.3, 1.37, 1.45, 1.55, 1.65, 1.76, 1.88, 2]
# The roc hauls its wings up in two strokes, draws its neck back and spreads its talons. Then the wings beat down, the beak
# shuts on the hero and the talons swing forward and grip. A second, shorter peck follows.
STOOP = {
    'lean': {0: 0, .4: -4, .56: -3, .85: -9, 1: 9, 1.12: 8, 1.3: 3, 1.45: 5, 1.76: 1, 2: 0},
    'x': {0: 0, .4: -4, .85: -9, 1: 13, 1.12: 12, 1.3: 7, 1.45: 9, 1.76: 2, 2: 0},
    'y': {0: 0, .4: -2, .85: -5, 1: -5, 1.12: -5, 1.45: -4, 2: 0},
    'arm': {0: 0, .24: 12, .4: -8, .85: 26, .93: 20, 1: -24, 1.12: -30, 1.3: 4, 1.45: -10, 1.65: 6, 2: 0},
    'elbow': {0: 0, .24: 6, .4: -8, .8: 14, .93: 15, 1: -8, 1.12: -15, 1.3: 6, 1.45: -8, 1.65: 4, 2: 0},
    'hand': {0: 0, .24: 2, .4: -10, .8: 10, .93: 18, 1: 2, 1.12: -15, 1.3: 6, 1.45: -6, 1.65: 5, 2: 0},
    'wing_far': {0: 0, .24: -7, .4: 5, .85: -15, .93: -11, 1: 20, 1.12: 24, 1.3: -3, 1.45: 8, 1.65: -3, 2: 0},
    'hand_far': {0: 0, .24: -3, .4: 7, .85: -9, .93: -12, 1: 4, 1.12: 14, 1.3: -4, 1.45: 6, 1.65: -3, 2: 0},
    'neck': {0: 0, .24: -4, .4: -7, .85: -20, .93: -18, 1: 15, 1.07: 17, 1.24: -9, 1.3: -9, 1.45: 11, 1.55: 8, 2: 0},
    'head': {0: 0, .4: 7, .85: 19, .93: 12, 1: -6, 1.07: -4, 1.24: 9, 1.45: -4, 1.76: 2, 2: 0},
    'jaw': {0: 0, .24: -6, .4: -2, .72: -5, .93: 15, 1: -10, 1.07: -11, 1.24: 13, 1.37: 12, 1.45: -10, 1.55: -8, 2: 0},
    'crest': {0: 0, .4: 4, .85: 15, .93: 16, 1: -7, 1.12: -9, 1.3: 8, 1.45: -4, 2: 0},
    'tail': {0: 0, .4: 3, .85: -3, 1: 14, 1.12: 11, 1.3: 4, 1.45: 8, 2: 0},
    'toes': {0: 0, .4: -10, .85: -30, .93: -32, 1: -3, 1.03: 0, 1.12: 0, 1.24: -12, 1.45: 0, 2: 0},
}
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'lean': {0: 0, .12: -9, .25: -7, .45: 2, 1: 0}, 'x': {0: 0, .12: 5, .45: -2, 1: 0}, 'y': {0: 0, .12: -4, .45: 0, 1: 0},
          'arm': {0: 0, .12: 22, .45: -14, .7: 5, 1: 0}, 'elbow': {0: 0, .18: 14, .45: -9, 1: 0}, 'hand': {0: 0, .25: 14, .58: -8, 1: 0},
          'wing_far': {0: 0, .12: -14, .45: 10, 1: 0}, 'hand_far': {0: 0, .18: -10, .58: 6, 1: 0},
          'neck': {0: 0, .12: -17, .25: -12, .45: 4, 1: 0}, 'head': {0: 0, .12: -8, .45: 5, 1: 0}, 'jaw': {0: 0, .12: 14, .35: 8, .58: -4, 1: 0},
          'crest': {0: 0, .12: 16, .45: -5, 1: 0}, 'tail': {0: 0, .12: 8, 1: 0}, 'toes': {0: 0, .12: -28, .45: -6, 1: 0}}
# Wings fail one joint after another, the neck drops last and the talons fall open.
FALL = [0, .07, .15, .22, .3, .37, .45, .52, .6, .7, .8, .9, 1]
DEFEAT = {'lean': {0: 0, .15: -10, .45: 5, .7: 9, 1: 8}, 'x': {0: 0, .15: 4, .45: -6, 1: -7}, 'y': {0: 0, .15: -3, .45: -7, .7: -9, 1: -9},
          'arm': {0: 0, .15: 26, .45: -18, .7: -30, 1: -28}, 'elbow': {0: 0, .22: 14, .52: -10, .8: -16, 1: -15}, 'hand': {0: 0, .3: 14, .6: -12, .9: -16, 1: -15},
          'wing_far': {0: 0, .15: -15, .45: 14, .7: 26, 1: 25}, 'hand_far': {0: 0, .22: -10, .6: 14, 1: 16},
          'neck': {0: 0, .15: -20, .37: -4, .7: 24, 1: 22}, 'head': {0: 0, .15: -10, .45: 6, .8: 16, 1: 15}, 'jaw': {0: 0, .15: 15, .6: 4, .8: 10, 1: 9},
          'crest': {0: 0, .15: 16, .6: -8, 1: -10}, 'tail': {0: 0, .15: 9, .6: 3, 1: 4}, 'toes': {0: 0, .15: -30, .6: -14, 1: -16}}
# One beat standing and moving. The legs share the trunk's, so the soles stay level. Outer wing joints trail.
IDLE = {'lean': 1.2, 'y': .6}
WALK = {'lean': 1.8, 'x': 2, 'y': .6}
LOOSE = {'arm': (9, 13, 0), 'elbow': (6, 9, .5), 'hand': (6, 9, 1), 'wing_far': (-6, -9, .1), 'hand_far': (-5, -8, .7),
         'neck': (1.4, 2, .4), 'head': (-1.6, -2.4, .7), 'jaw': (1.8, 2.4, 1.1), 'crest': (2.5, 4, 1.2), 'tail': (2, 3, .8)}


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
    """Degrees per joint for one set of channel values. x and y move both ankles together."""
    g = lambda k: v.get(k, 0)
    lean, (cx, cy) = g('lean'), rig['bones']['trunk']
    c, s = math.cos(math.radians(lean)), math.sin(math.radians(lean))
    out = {'trunk': lean}
    for k, (hip, knee, ankle) in legs.items():
        x, y = hip[0]-cx, hip[1]-cy
        thigh, shin = bend(hip, knee, ankle, (cx+x*c-y*s, cy+x*s+y*c), (ankle[0]+g('x'), ankle[1]+g('y')))
        out.update({'thigh_'+k: thigh-lean, 'shin_'+k: shin-thigh, 'foot_'+k: -shin, 'toes_'+k: g('toes')})
    for k in LOOSE:
        out[k] = g(k)
    return out


def track(rig, legs, channels, at):
    rows = [joints(rig, legs, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs):
    stoop = track(rig, legs, STOOP, AT)
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in rig['bones']:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, stoop[k][AT.index(1)]]
        rig['prepare'][k] = stoop[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'neck': .3}},
        'stoop': {'rests': 'head', 'track': {}, 'at': AT, 'turn': stoop, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, FALL), 'swell': {}},
    }
    # The hooked beak carries the blow. The stance moves out with it, so the hero keeps the old overlap. The bar clears the raised wings.
    rig['points'] = {'body': [2, 0, 212, 189.8], 'bar': [110, -14], 'hit': [212, 78], 'core': [112, 104],
                     'low': [178, 158], 'look': [168, 62]}
