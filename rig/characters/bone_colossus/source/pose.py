"""Poses for Bone Colossus. The near foot is the root and carries the pelvis, and the spine bends upward from there one
length at a time. Both arms are solved from their shoulders to hands that stay level on the ground, except while the near
gauntlet is the hammer."""
import math

# Keys sit close together because the engine smooths each joint by itself, and a limb needs them to add up.
AT = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .66, .72, .78, .84, .88, .9, .92, .94, .955, .97, .985, 1,
      1.03, 1.06, 1.1, 1.14, 1.18, 1.22, 1.26, 1.3, 1.35, 1.4, 1.48, 1.56, 1.64, 1.72, 1.8, 1.9, 2]
# The far hand digs in. The spine rears back from the pelvis up while the gauntlet climbs over the skull and clenches. It
# opens as it falls, lands flat on the beat, and the jolt runs out through its fingers and back up the ribs to the jaw.
SLAM = {
    'x': {0: 0, .2: 1, .6: -1, .84: -1, 1: 7, 1.2: 6, 1.6: 1, 2: 0},
    'y': {0: 0, .2: 3, .6: 0, .84: 0, 1: 7, 1.14: 4, 1.3: 5, 1.6: 1, 2: 0},
    'lean': {0: 0, .2: 1, .6: -1.5, .84: -1.5, 1: 3, 1.18: 1, 1.4: 2, 2: 0},
    'lumbar': {0: 0, .2: 1, .66: -2.5, .84: -2.5, 1: 3, 1.14: 0, 1.35: 1, 2: 0},
    'ribcage': {0: 0, .25: 2, .72: -3, .88: -3.5, 1: 5, 1.18: 0, 1.4: 2, 2: 0},
    'neck': {0: 0, .25: 3, .78: -7, .88: -7, 1: 5, 1.14: -4, 1.4: 2, 2: 0},
    'skull': {0: 0, .25: 4, .66: 4, .88: 2, 1: 3, 1.1: -8, 1.3: 3, 2: 0},
    'mandible': {0: 0, .3: 0, .66: 14, .92: 17, 1: 1, 1.06: 10, 1.14: 0, 1.22: 6, 1.3: 0, 2: 0},
    'rib_1': {0: 0, .66: -5, .88: -6, 1: 3, 1.18: -7, 1.35: 3, 1.56: 0, 2: 0},
    'rib_2': {0: 0, .66: -4, .88: -5, 1: 3, 1.14: -7, 1.3: 4, 1.56: 0, 2: 0},
    'rib_3': {0: 0, .66: -3, .88: -4, 1: 3, 1.1: -7, 1.26: 4, 1.48: 0, 2: 0},
    'rib_4': {0: 0, .66: -2, .88: -3, 1: 3, 1.06: -7, 1.22: 4, 1.4: 0, 2: 0},
    'pauldron': {0: 0, .25: 3, .6: -18, .88: -20, 1: 9, 1.14: -4, 1.35: 2, 2: 0},
    'near_x': {0: 0, .15: 0, .3: 10, .45: 6, .6: -30, .72: -62, .84: -68, .88: -66, .92: -24, .955: 22, 1: 17, 1.56: 17, 1.72: 0, 2: 0},
    'near_y': {0: 0, .15: 0, .3: -36, .45: -86, .6: -126, .72: -134, .84: -136, .88: -136, .92: -128, .955: -72, 1: 0, 1.56: 0, 1.64: -6, 1.72: 0, 2: 0},
    'free': {0: 0, .15: 0, .4: 1, .92: 1, 1: 0, 2: 0},
}
for i, (lift, beat) in enumerate(((24, 1.14), (24, 1.2), (24, 1.26))):
    SLAM[f'finger{i}_near'] = {0: 0, .25: 0, .5: 10, .72: 38, .88: 38, .955: (14, 0, -14)[i], 1: 0, beat-.08: 0, beat: lift, beat+.1: 0, 2: 0}
    SLAM[f'tip{i}_near'] = {0: 0, .25: 0, .5: 10, .72: 62, .88: 62, .955: 0, 1: 0, beat-.08: 0, beat: lift, beat+.1: 0, 2: 0}
    SLAM[f'finger{i}_far'] = {0: 0, i*.05: 0, .1+i*.05: 20, .2+i*.05: 0, 2: 0}
HURT = [0, .03, .06, .09, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'x': {0: 0, .12: -3, .45: 1, 1: 0}, 'y': {0: 0, .12: 3, .45: 1, 1: 0}, 'lean': {0: 0, .12: -1, .45: 1, 1: 0},
          'lumbar': {0: 0, .12: -2, .45: 1, 1: 0}, 'ribcage': {0: 0, .12: -3, .45: 1, 1: 0}, 'neck': {0: 0, .12: -8, .45: 3, 1: 0},
          'skull': {0: 0, .18: -10, .45: 4, 1: 0}, 'mandible': {0: 0, .12: 15, .25: 0, .35: 8, .45: 0, .58: 4, 1: 0},
          **{f'rib_{i}': {0: 0, .06+.03*i: -9, .25+.05*i: 6, .7: -2, 1: 0} for i in range(1, 5)}}
# The knees fold, the spine drops one length after another, and the skull nods down onto the gauntlet.
FALL = [0, .035, .07, .11, .15, .185, .22, .26, .3, .335, .37, .41, .45, .485, .52, .56, .6, .7, .8, .9, 1]
DEFEAT = {'x': {0: 0, .15: -1, .45: 2, 1: 3}, 'y': {0: 0, .15: -1, .45: 13, .6: 18, 1: 18}, 'lean': {0: 0, .15: -1, .45: 4, .6: 3, 1: 3},
          'lumbar': {0: 0, .15: -2, .52: 6, .7: 5, 1: 5}, 'ribcage': {0: 0, .15: -3, .6: 9, .8: 7, 1: 7}, 'neck': {0: 0, .15: -8, .6: 16, .8: 13, 1: 13},
          'skull': {0: 0, .15: -10, .6: 6, .7: 1, .8: 4, 1: 4}, 'mandible': {0: 0, .15: 16, .37: 2, .6: 0, .7: 9, .8: 5, 1: 5},
          **{f'rib_{i}': {0: 0, .15: -8, .45+.05*i: 9, .8: 6, 1: 6} for i in range(1, 5)}}
# Everything that carries weight keeps one beat, so the limbs stay joined.
IDLE = {'y': 1, 'ribcage': .6}
WALK = {'x': 1.5, 'y': 1, 'lean': .6, 'ribcage': 1, 'near_x': 2, 'far_x': -2}
LOOSE = {'pauldron': (1, 2, .5), 'neck': (1, 2, .4), 'skull': (-1.4, -2.6, .8), 'mandible': (1.6, 3.5, 1.2), 'rib_1': (1.6, 2.6, .3), 'rib_2': (1.6, 2.6, .6), 'rib_3': (1.6, 2.6, .9),
         'rib_4': (1.6, 2.6, 1.2)}


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u*u if b == 1 and k[-1] == 2 else u*u*(3-2*u))


def heading(a, b):
    return math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))


def bend(a, mid, b, a2, b2, top=180, free=False):
    """How far both lengths of a limb turn when its ends move to a2 and b2, keeping the drawn bend. Turns end below top.
    A free limb that is asked to overreach straightens toward b2 instead."""
    p, q = math.dist(a, mid), math.dist(mid, b)
    d = math.dist(a2, b2)
    if free:
        k = min(d, p+q-.6)/d
        b2, d = (a2[0]+(b2[0]-a2[0])*k, a2[1]+(b2[1]-a2[1])*k), d*k
    if not abs(p-q) < d < p+q:
        raise ValueError(f'limb cannot span {d:.1f} with {p:.1f} and {q:.1f}')
    side = 1 if (mid[0]-a[0])*(b[1]-a[1])-(mid[1]-a[1])*(b[0]-a[0]) > 0 else -1
    first = heading(a2, b2)-side*math.degrees(math.acos((p*p+d*d-q*q)/(2*p*d)))
    knee = (a2[0]+p*math.cos(math.radians(first)), a2[1]+p*math.sin(math.radians(first)))
    wrap = lambda n: (n-top) % 360-360+top
    return wrap(first-heading(a, mid)), wrap(heading(knee, b2)-heading(mid, b))


def turn(hub, degrees, to, p):
    """Where p goes when its part turns about hub and hub itself moves to `to`."""
    c, s = math.cos(math.radians(degrees)), math.sin(math.radians(degrees))
    x, y = p[0]-hub[0], p[1]-hub[1]
    return (to[0]+x*c-y*s, to[1]+x*s+y*c)


def joints(rig, legs, arms, v):
    """Degrees per joint for one set of channel values."""
    B, g = rig['bones'], lambda k: v.get(k, 0)
    out = {k: g(k) for k in B}
    lean, hub, to = g('lean'), B['pelvis'], (B['pelvis'][0]+g('x'), B['pelvis'][1]+g('y'))
    for k in ('near', 'far'):
        hip, knee, ankle = legs[k]
        shin, thigh = bend(ankle, knee, hip, ankle, turn(hub, lean, to, hip))
        out['shin_'+k], out['thigh_'+k] = shin, thigh-shin
        if k == 'near':
            out['pelvis'] = lean-thigh
    up = lean
    for name in ('lumbar', 'ribcage'):
        to = turn(hub, up, to, B[name])
        hub, up = B[name], up+g(name)
    for k in ('near', 'far'):
        shoulder, elbow, wrist = arms[k]
        free = g('free') if k == 'near' else 0
        upper, fore = bend(shoulder, elbow, wrist, turn(hub, up, to, shoulder), (wrist[0]+g(k+'_x'), wrist[1]+g(k+'_y')), 90 if k == 'near' else 180, free > 0)
        out['upper_'+k], out['lower_'+k] = upper-up, fore-upper
        out['gauntlet' if k == 'near' else 'hand_far'] = -fore*(1-free)
    return out


def track(rig, legs, arms, channels, at):
    rows = [joints(rig, legs, arms, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs, arms):
    slam = track(rig, legs, arms, SLAM, AT)
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, arms, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in slam:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, slam[k][AT.index(1)]]
        rig['prepare'][k] = slam[k][AT.index(.84)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'skull': .3}},
        'slam': {'rests': 'skull', 'track': {}, 'at': AT, 'turn': slam, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, arms, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, arms, DEFEAT, FALL), 'swell': {}},
    }
    # Contact and spacing stay where the old art had them. Only the gaze follows the new skull.
    rig['points'] = {'body': [11.2, 16.2, 196.8, 188.8], 'bar': [104.0, 9], 'hit': [196.8, 102.5], 'core': [104.0, 102.5],
                     'feet': [55.2, 141.8, 188.8], 'low': [196.5, 164.0], 'look': [150, 54]}
