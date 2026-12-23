"""Poses for Root Ox. The hind hooves are the roots and carry the trunk. Each foreleg hangs from its own shoulder and is
solved down to a hoof that is always level, so it can lift, land and scrape along the ground."""
import math

# Keys sit close together because the engine smooths each joint by itself, and a leg needs them to add up.
AT = [0, .05, .1, .14, .18, .22, .26, .3, .34, .38, .42, .46, .5, .53, .57, .61, .65, .69, .73, .78, .83, .87, .9, .93, .95, .97, .985, 1,
      1.03, 1.06, 1.1, 1.15, 1.2, 1.26, 1.32, 1.4, 1.48, 1.54, 1.6, 1.66, 1.72, 1.78, 1.84, 1.92, 2]
# The near hoof lands at .22 and rakes back while the far shoulder takes the load, then they trade at .57, on the game's two
# beats of dust. The ox sinks onto its haunches, drives forward with its brow at the ground, and tosses its horns.
CHARGE = {
    'x': {0: 0, .14: -3, .34: 2, .5: -2, .69: 2, .87: -9, 1: 7, 1.2: 8, 1.5: 3, 2: 0},
    'y': {0: 0, .14: 1, .3: 3, .46: 1, .65: 3, .87: 8, .95: 5, 1: 8, 1.2: 5, 1.5: 3, 2: 0},
    'lean': {0: 0, .14: -1.5, .3: 1.5, .46: -1, .65: 2, .87: 3, 1: 4, 1.2: 0, 1.5: 1, 2: 0},
    'near': {0: 0, .14: 9, .3: 4, .42: -9, .57: -9, .73: -3, .87: -7, 1: 8, 1.2: -6, 1.6: 3, 2: 0},
    'far': {0: 0, .14: -9, .34: -9, .5: 9, .65: 4, .78: -4, .87: -6, 1: 6, 1.2: -7, 1.6: 2, 2: 0},
    'neck': {0: 0, .14: -5, .34: 13, .5: 2, .69: 17, .87: 22, 1: 29, 1.06: 28, 1.2: -12, 1.32: -14, 1.54: 6, 2: 0},
    'head': {0: 0, .14: -4, .34: 6, .5: -2, .69: 6, .87: -4, 1: -20, 1.06: -25, 1.2: -24, 1.32: -20, 1.54: 4, 2: 0},
    'jaw': {0: 0, .34: 3, .69: 5, .87: 2, .95: 15, 1: 10, 1.2: 16, 1.5: 4, 2: 0},
    'crest': {0: 0, .14: 4, .34: -5, .5: 4, .69: -6, .87: -8, 1: 9, 1.2: -7, 1.5: 4, 2: 0},
    'tail': {0: 0, .14: -8, .34: 9, .5: -8, .69: 10, .87: 24, 1: 30, 1.2: 8, 1.5: -7, 2: 0},
    'tuft': {0: 0, .18: -12, .38: 14, .53: -12, .73: 14, .87: 20, 1: 26, 1.2: -10, 1.5: 10, 2: 0},
    'fore_x': {0: 0, .05: 0, .18: 10, .22: 10, .38: -7, .87: -7, .9: -7, .97: 7, 1: 9, 1.48: 9, 1.66: 0, 2: 0},
    'fore_y': {0: 0, .05: 0, .14: -11, .22: 0, .87: 0, .9: 0, .95: -7, 1: 0, 1.48: 0, 1.57: -5, 1.66: 0, 2: 0},
    'front_x': {0: 0, .42: 0, .53: 11, .57: 11, .73: -5, .87: -5, .93: -5, .985: 7, 1: 8, 1.66: 8, 1.84: 0, 2: 0},
    'front_y': {0: 0, .42: 0, .5: -11, .57: 0, .87: 0, .93: 0, .97: -5, 1: 0, 1.66: 0, 1.75: -5, 1.84: 0, 2: 0},
}
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'x': {0: 0, .12: -7, .25: -5, .45: 1, 1: 0}, 'y': {0: 0, .12: 5, .45: 2, 1: 0}, 'lean': {0: 0, .12: -2, .45: 1, 1: 0},
          'near': {0: 0, .12: -9, .45: 4, 1: 0}, 'far': {0: 0, .12: 8, .45: -4, 1: 0}, 'neck': {0: 0, .12: -13, .25: -10, .45: 5, 1: 0},
          'head': {0: 0, .12: -9, .45: 4, 1: 0}, 'jaw': {0: 0, .12: 17, .45: 3, 1: 0}, 'crest': {0: 0, .12: 9, .35: -6, 1: 0},
          'tail': {0: 0, .12: 16, .45: -7, 1: 0}, 'tuft': {0: 0, .18: 20, .58: -9, 1: 0}}
# The forelegs give first, then the haunches, and the horn comes to rest along the ground.
FALL = [0, .07, .15, .22, .3, .37, .45, .52, .6, .7, .8, .9, 1]
DEFEAT = {'x': {0: 0, .15: -5, .45: 2, 1: 3}, 'y': {0: 0, .15: 3, .45: 10, .75: 22, 1: 22}, 'lean': {0: 0, .15: -2, .45: 6, .75: 1, 1: 1},
          'near': {0: 0, .15: -8, .45: 6, .75: 3, 1: 3}, 'far': {0: 0, .15: 8, .45: -5, 1: -3}, 'neck': {0: 0, .15: -14, .45: 5, .75: 2, 1: 2},
          'head': {0: 0, .15: -10, .45: 4, .75: -7, 1: -7}, 'jaw': {0: 0, .15: 18, .6: 5, 1: 5}, 'crest': {0: 0, .15: 8, .5: -10, 1: -16},
          'tail': {0: 0, .15: 14, .5: 24, 1: 34}, 'tuft': {0: 0, .22: 16, .6: 20, 1: 30}}
# Everything that carries weight keeps one beat, so the legs stay joined.
IDLE = {'y': 1, 'x': .4, 'near': 1.2, 'far': -1.2}
WALK = {'x': 2, 'y': 1, 'near': 5, 'far': -5, 'lean': .6}
LOOSE = {'neck': (1.4, 2.6, .4), 'head': (-1.6, 3, .9), 'jaw': (2, 3, 1.1), 'crest': (1.6, 3, .8), 'tail': (5, 8, .7), 'tuft': (8, 11, 1.4)}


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


def turn(hub, degrees, to, p):
    """Where p goes when its part turns about hub and hub itself moves to `to`."""
    c, s = math.cos(math.radians(degrees)), math.sin(math.radians(degrees))
    x, y = p[0]-hub[0], p[1]-hub[1]
    return (to[0]+x*c-y*s, to[1]+x*s+y*c)


def joints(rig, legs, v):
    """Degrees per joint for one set of channel values."""
    B, g = rig['bones'], lambda k: v.get(k, 0)
    hub, lean, out = B['trunk'], g('lean'), {}
    moved = lambda p: turn(hub, lean, (hub[0]+g('x'), hub[1]+g('y')), p)
    for k in ('hind', 'back'):
        hip, knee, ankle = legs[k]
        shin, thigh = bend(ankle, knee, hip, ankle, moved(hip))
        out['foot_'+k], out['shin_'+k], out['thigh_'+k] = 0, shin, thigh-shin
        if k == 'hind':
            out['trunk'] = lean-thigh
    for k, blade, load in (('fore', 'shoulder', 'near'), ('front', 'shoulder_far', 'far')):
        hip, knee, ankle = legs[k]
        out[blade] = g(load)
        up = lean+g(load)
        seat = turn(B[blade], up, moved(B[blade]), hip)
        thigh, shin = bend(hip, knee, ankle, seat, (ankle[0]+g(k+'_x'), ankle[1]+g(k+'_y')))
        out['thigh_'+k], out['shin_'+k], out['foot_'+k] = thigh-up, shin-thigh, -shin
    for name in LOOSE:
        out[name] = g(name)
    out['horn'] = out['horn_far'] = 0
    return out


def track(rig, legs, channels, at):
    rows = [joints(rig, legs, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs):
    charge = track(rig, legs, CHARGE, AT)
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in charge:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, charge[k][AT.index(1)]]
        rig['prepare'][k] = charge[k][AT.index(.87)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'head': .3}},
        'charge': {'rests': 'head', 'track': {}, 'at': AT, 'turn': charge, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, FALL), 'swell': {}},
    }
    # Contact and spacing stay where the old art had them. Each scrape raises its dust under its own hoof.
    rig['points'] = {'body': [7.2, 8.2, 211.8, 189.8], 'bar': [109.5, 3], 'hit': [159, 177], 'strike': [191, 181], 'core': [109.5, 99],
                     'feet': [33, 157, 189.8], 'paw': [132, 187], 'paw_far': [168, 187], 'look': [187, 109]}
