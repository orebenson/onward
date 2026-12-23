"""Poses for Ogre Brute. The near foot is the root and carries the trunk through a bent leg. Both arms are solved from
their shoulders down to fists that stay level on the ground, except while the far one is the hammer."""
import math

# Keys sit close together because the engine smooths each joint by itself, and a limb needs them to add up.
AT = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .66, .72, .78, .84, .88, .91, .93, .95, .97, .985, 1,
      1.03, 1.06, 1.1, 1.14, 1.18, 1.22, 1.26, 1.3, 1.35, 1.4, 1.48, 1.56, 1.64, 1.72, 1.8, 1.9, 2]
# The near fingers dig in and take the load. The sheets rear back one after another as the far fist climbs, opens and
# clenches. It drops on the beat, then its fingers lift in turn as the wave leaves them and the jolt runs back up the rock.
SLAM = {
    'x': {0: 0, .2: -3, .6: -4, .84: -4, .93: 0, 1: 6, 1.2: 5, 1.6: 1, 2: 0},
    'y': {0: 0, .2: 2, .6: -1, .84: -1, .93: 2, 1: 8, 1.14: 4, 1.3: 5, 1.6: 1, 2: 0},
    'lean': {0: 0, .2: -1, .6: -4, .84: -4, 1: 4, 1.18: 1, 1.4: 2, 2: 0},
    'slab_mid': {0: 0, .25: -1, .66: -6, .84: -7, 1: 5, 1.14: -1, 1.35: 2, 2: 0},
    'slab_top': {0: 0, .3: 0, .72: -6, .88: -7, 1: 3, 1.1: 6, 1.26: -3, 1.48: 2, 2: 0},
    'crown': {0: 0, .35: 1, .78: -4, .91: -5, 1.03: 2, 1.14: 5, 1.3: -3, 1.56: 1, 2: 0},
    'sprig': {0: 0, .2: 5, .66: -14, .88: -10, 1: -26, 1.14: 24, 1.3: -14, 1.56: 8, 2: 0},
    'head': {0: 0, .2: 3, .6: 2, .84: 0, 1: 4, 1.14: -5, 1.4: 2, 2: 0},
    'jaw': {0: 0, .3: 1, .66: 7, .84: 9, .95: 10, 1: 1, 1.1: 5, 1.4: 1, 2: 0},
    'brow': {0: 0, .25: 2, .66: -4, .84: -3, 1: 4, 1.14: -4, 1.4: 1, 2: 0},
    'near_y': {0: 0, 1.03: 0, 1.1: -7, 1.18: 0, 2: 0},
    'far_x': {0: 0, .2: 0, .35: 14, .5: 9, .66: -14, .84: -20, .88: -18, .93: 8, .97: 10, 1: 3, 1.56: 3, 1.72: 0, 2: 0},
    'far_y': {0: 0, .2: 0, .35: -34, .5: -84, .66: -124, .84: -130, .88: -128, .93: -92, .97: -40, 1: 0, 1.56: 0, 1.64: -5, 1.72: 0, 2: 0},
    'free': {0: 0, .2: 0, .4: 1, .93: 1, 1: 0, 2: 0},
    'finger0_near': {0: 0, .1: 22, .2: 0, 2: 0}, 'finger1_near': {0: 0, .05: 0, .15: 22, .25: 0, 2: 0}, 'finger2_near': {0: 0, .1: 0, .2: 22, .3: 0, 2: 0},
    'finger0_far': {0: 0, .25: 0, .5: 24, .66: 24, .78: -9, .95: -9, 1: 0, 1.06: 0, 1.14: 26, 1.26: 0, 2: 0},
    'finger1_far': {0: 0, .5: 0, 1: 0, 1.1: 0, 1.2: -26, 1.3: 0, 2: 0},
    'finger2_far': {0: 0, .25: 0, .5: -24, .66: -24, .78: 9, .95: 9, 1: 0, 1.14: 0, 1.26: -28, 1.4: 0, 2: 0},
}
HURT = [0, .03, .06, .09, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'x': {0: 0, .12: -5, .45: 1, 1: 0}, 'y': {0: 0, .12: 4, .45: 1, 1: 0}, 'lean': {0: 0, .12: -3, .45: 1, 1: 0},
          'slab_mid': {0: 0, .12: -6, .45: 2, 1: 0}, 'slab_top': {0: 0, .18: -9, .58: 3, 1: 0}, 'crown': {0: 0, .25: -7, .58: 4, 1: 0},
          'sprig': {0: 0, .12: 22, .35: -16, .7: 7, 1: 0}, 'head': {0: 0, .12: -8, .45: 3, 1: 0}, 'jaw': {0: 0, .12: 12, .45: 1, 1: 0},
          'brow': {0: 0, .12: 7, .45: -2, 1: 0}}
# The legs fold, then the sheets slump over one another and the chin comes to rest between the fists.
FALL = [0, .035, .07, .11, .15, .185, .22, .26, .3, .335, .37, .41, .45, .485, .52, .56, .6, .7, .8, .9, 1]
DEFEAT = {'x': {0: 0, .15: -4, .45: 2, 1: 3}, 'y': {0: 0, .15: -1, .45: 12, .6: 17, 1: 17}, 'lean': {0: 0, .15: -3, .45: 3, .6: 1, 1: 1},
          'slab_mid': {0: 0, .15: -6, .52: 5, .7: 3, 1: 3}, 'slab_top': {0: 0, .15: -6, .6: 9, .8: 6, 1: 6}, 'crown': {0: 0, .22: -5, .7: 8, 1: 5},
          'sprig': {0: 0, .22: -16, .6: 30, 1: 48}, 'head': {0: 0, .15: -9, .52: 7, .7: 4, 1: 4}, 'jaw': {0: 0, .15: 13, .6: 0, 1: 0},
          'brow': {0: 0, .15: -5, .6: 9, 1: 9}}
# Everything that carries weight keeps one beat, so the limbs stay joined.
IDLE = {'y': 1, 'slab_mid': .5}
WALK = {'x': 2, 'y': 1, 'lean': .6, 'slab_mid': 1, 'near_x': 2.5, 'far_x': -2.5}
LOOSE = {'slab_top': (.8, 2, .5), 'crown': (1, 2, .9), 'sprig': (6, 11, 1.5), 'head': (-1.2, -2.4, .7), 'jaw': (1.4, 2.5, 1), 'brow': (1, 1.5, 1.3)}


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u*u if b == 1 and k[-1] == 2 else u*u*(3-2*u))


def heading(a, b):
    return math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))


def bend(a, mid, b, a2, b2, top=180):
    """How far both lengths of a limb turn when its ends move to a2 and b2, keeping the drawn bend. Turns end below top."""
    p, q = math.dist(a, mid), math.dist(mid, b)
    d = math.dist(a2, b2)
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
    hub, lean, out = B['trunk'], g('lean'), {k: 0 for k in B}
    moved = lambda p: turn(hub, lean, (hub[0]+g('x'), hub[1]+g('y')), p)
    for k in ('near', 'far'):
        hip, knee, ankle = legs[k]
        shin, thigh = bend(ankle, knee, hip, ankle, moved(hip))
        out['shin_'+k], out['thigh_'+k] = shin, thigh-shin
        if k == 'near':
            out['trunk'] = lean-thigh
    up = lean+g('slab_mid')
    out['slab_mid'] = g('slab_mid')
    for k in ('near', 'far'):
        shoulder, elbow, wrist = arms[k]
        seat = turn(B['slab_mid'], up, moved(B['slab_mid']), shoulder)
        upper, fore = bend(shoulder, elbow, wrist, seat, (wrist[0]+g(k+'_x'), wrist[1]+g(k+'_y')), 90 if k == 'far' else 180)
        out['upper_'+k], out['lower_'+k] = upper-up, fore-upper
        out['fist_'+k] = -fore*(1-(g('free') if k == 'far' else 0))
        for i in range(3):
            out[f'finger{i}_{k}'] = g(f'finger{i}_{k}')
    for name in LOOSE:
        out[name] = g(name)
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
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'head': .3}},
        'slam': {'rests': 'head', 'track': {}, 'at': AT, 'turn': slam, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, arms, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, arms, DEFEAT, FALL), 'swell': {}},
    }
    # Contact and spacing stay where the old art had them. Only the health bar moves up, clear of the stump.
    rig['points'] = {'body': [7.2, 18.2, 218.8, 189.8], 'bar': [113, 3], 'hit': [218.8, 104], 'core': [113, 104],
                     'feet': [59.8, 150.5, 189.8], 'low': [216.5, 155.5], 'look': [167, 99]}
