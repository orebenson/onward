"""Poses for Sunbreaker. The near foot is the root and carries the trunk through a bent leg, so both soles stay flat.
The maul arm is solved from the shoulder to the grip. Only the hand's path and the tilt of the haft are keyed."""
import math

# Keys sit close together because the engine smooths each joint by itself, and a limb needs them to add up.
AT = [0, .06, .12, .18, .24, .3, .36, .42, .48, .54, .6, .66, .72, .78, .84, .88, .91, .93, .95, .965, .98, .99, 1,
      1.04, 1.08, 1.12, 1.16, 1.2, 1.24, 1.28, 1.32, 1.36, 1.4, 1.44, 1.5, 1.56, 1.62, 1.7, 1.78, 1.86, 1.93, 2]
# He stokes, then strikes. The chest doors burst open, the fire swells and the sun plate turns while the maul climbs.
# The doors clap shut again after the blow, which is when his guard returns.
STRIKE = {
    'x': {0: 0, .24: -2, .6: -4, .88: -5, 1: 7, 1.3: 7, 1.7: 1, 2: 0},
    'y': {0: 0, .24: 3, .6: -1, .88: -2, 1: 5, 1.16: 4, 1.5: 3, 2: 0},
    'lean': {0: 0, .24: 2, .6: -4, .88: -5, 1: 4, 1.2: 4, 1.5: 2, 2: 0},
    'chest': {0: 0, .24: 4, .42: -4, .66: -7, .88: -9, 1: 9, 1.12: 11, 1.3: 8, 1.7: 1, 2: 0},
    'hand_x': {0: 0, .24: -2, .48: 0, .66: -4, .91: -8, .965: 0, 1: -42, 1.3: -42, 1.5: -44, 1.7: -28, 2: 0},
    'hand_y': {0: 0, .24: -13, .48: -36, .66: -60, .91: -66, .965: -50, 1: -20, 1.12: -23, 1.3: -20, 1.5: -16, 1.7: -12, 2: 0},
    'maul': {0: 0, .24: 5, .48: -16, .66: -38, .91: -48, 1: 71, 1.08: 70, 1.3: 71, 1.5: 60, 1.7: 26, 2: 0},
    'arm': {0: 0, .24: -4, .48: 10, .88: 15, 1: -12, 1.12: -17, 1.4: -8, 1.7: 3, 2: 0},
    'elbow': {0: 0, .24: -8, .48: 8, .88: 14, 1: -18, 1.12: -24, 1.4: -8, 2: 0},
    'fist': {0: 0, .3: -8, .88: -18, 1: 14, 1.4: 4, 2: 0},
    'head': {0: 0, .24: 3, .66: 5, .88: 7, 1: -7, 1.12: 0, 1.4: -3, 2: 0},
    'jaw': {0: 0, .3: 1, .54: 7, .84: 8, .95: 8, 1: 0, 1.12: 3, 1.5: 1, 2: 0},
    'brow': {0: 0, .24: 3, .6: -3, .88: -4, 1: 3, 1.16: -1, 2: 0},
    'halo': {0: 0, .24: 4, .88: -34, .95: -35, 1: -16, 1.2: 7, 1.44: -3, 2: 0},
    'doors': {0: 0, .24: 0, .36: 50, .42: 72, .5: 60, .6: 66, .95: 64, 1: 80, 1.12: 56, 1.4: 58, 1.62: 0, 1.7: 7, 1.78: 0, 2: 0},
    'lames': {0: 0, .3: -3, .88: -9, 1: 8, 1.12: 11, 1.36: -3, 2: 0},
    'crust': {0: 0, .3: -2, .91: -5, 1.04: 6, 1.2: -4, 1.44: 2, 2: 0},
    'cop': {0: 0, .88: 10, 1: -4, 2: 0},
    'pauldron_far': {0: 0, .24: 3, .88: -20, .965: -16, 1: 8, 1.16: 11, 1.44: 2, 2: 0},
    'plates': {0: 0, .3: -4, .84: 8, 1: 3, 1.08: 4, 1.2: -9, 1.4: 5, 2: 0},
    'apron': {0: 0, .36: -4, .88: 9, 1.04: 14, 1.2: -11, 1.44: 6, 2: 0},
}
STOKE = {0: 1, .24: 1, .42: 1.12, .54: 1.02, .66: 1.16, .78: 1.08, .91: 1.24, 1: 1.34, 1.16: 1.05, 1.4: 1, 2: 1}
SWING = {0: 1, .24: 1, .42: .84, 1.4: .84, 1.62: 1, 2: 1}  # an open door is seen edge on, so it looks smaller
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'x': {0: 0, .12: -6, .45: 1, 1: 0}, 'y': {0: 0, .12: 4, .45: 0, 1: 0}, 'lean': {0: 0, .12: -4, .45: 1, 1: 0},
          'chest': {0: 0, .12: -8, .45: 3, 1: 0}, 'maul': {0: 0, .12: 14, .45: -5, 1: 0}, 'hand_y': {0: 0, .12: -9, .45: -9, .85: -4, 1: 0}, 'arm': {0: 0, .12: 16, .45: -4, 1: 0},
          'elbow': {0: 0, .12: -18, .45: 2, 1: 0}, 'head': {0: 0, .12: -9, .45: 4, 1: 0}, 'jaw': {0: 0, .12: 9, .45: 1, 1: 0},
          'brow': {0: 0, .12: -4, 1: 0}, 'halo': {0: 0, .12: 14, .45: -7, 1: 0}, 'doors': {0: 0, .12: 26, .35: 0, .45: 9, .58: 0, 1: 0},
          'lames': {0: 0, .12: -9, .45: 4, 1: 0}, 'crust': {0: 0, .18: 7, .58: -4, 1: 0}, 'pauldron_far': {0: 0, .18: -8, .58: 4, 1: 0},
          'plates': {0: 0, .12: 10, .45: -6, 1: 0}, 'apron': {0: 0, .18: 12, .58: -7, 1: 0}}
# His knees give, he catches himself on the maul, then the doors drop open on a fire that is going out.
FALL = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .7, .8, .9, 1]
DEFEAT = {'x': {0: 0, .15: -5, .45: 1, 1: 2}, 'y': {0: 0, .15: 2, .5: 10, 1: 10}, 'lean': {0: 0, .15: -4, .5: 4, 1: 4},
          'chest': {0: 0, .15: -7, .5: 9, .7: 11, 1: 11}, 'hand_x': {0: 0, .5: 2, 1: 2}, 'hand_y': {0: 0, .15: -6, .5: -36, 1: -36},
          'maul': {0: 0, .15: 10, .5: 0, .7: -3, 1: -3}, 'arm': {0: 0, .15: 14, .5: 4, 1: 6}, 'elbow': {0: 0, .15: -14, .5: -48, 1: -52},
          'fist': {0: 0, .5: -8, 1: -8}, 'head': {0: 0, .15: -8, .55: 9, .8: 14, 1: 14}, 'jaw': {0: 0, .15: 9, .5: 5, 1: 2},
          'brow': {0: 0, .15: -3, .6: 4, 1: 5}, 'halo': {0: 0, .2: 12, .7: -46, .8: -40, 1: -43},
          'doors': {0: 0, .15: 20, .3: 4, .55: 74, .7: 62, .8: 70, 1: 68},
          'lames': {0: 0, .15: -8, .5: 5, 1: 8}, 'crust': {0: 0, .2: -6, .6: 6, 1: 7}, 'pauldron_far': {0: 0, .2: -6, .6: 8, 1: 10},
          'plates': {0: 0, .2: 8, .6: -10, 1: -10}, 'apron': {0: 0, .25: 10, .6: -8, 1: -8}}
CRUMPLE = {0: 1, .15: 1, .5: .78, 1: .78}
GUTTER = {0: 1, .15: 1.1, .4: .9, .7: .5, 1: .3}
# The maul rides with the chest, so the hand stays closed on it at any sway.
IDLE = {'y': 1, 'chest': 1.1}
WALK = {'x': 2, 'y': 1.4, 'lean': 1, 'chest': 2, 'maul': 3}
LOOSE = {'head': (-1, -2, .5), 'jaw': (1, 1.8, 1), 'brow': (.6, 1, 1.2), 'halo': (2, 5, .9), 'upper_near': (1.6, 7, .4),
         'lower_near': (-2, -6, .9), 'fist': (1, 3, 1.2), 'lames': (1.2, 3, .5), 'crust': (-1, -2, 1), 'pauldron_far': (1, 3, .7),
         'tasset_near': (1.6, 5, .8), 'tasset_far': (1.6, 5, 1.1), 'apron': (2.5, 7, 1.3)}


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
    p, q, d = math.dist(a, mid), math.dist(mid, b), math.dist(a2, b2)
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
    hub, lean, out = B['trunk'], g('lean'), {k: g(k) for k in B}
    moved = lambda p: turn(hub, lean, (hub[0]+g('x'), hub[1]+g('y')), p)
    for k in ('near', 'far'):
        hip, knee, ankle = legs[k]
        shin, thigh = bend(ankle, knee, hip, ankle, moved(hip))
        out['shin_'+k], out['thigh_'+k] = shin, thigh-shin
        if k == 'near':
            out['trunk'] = lean-thigh
    up = lean+g('chest')
    ridden = lambda p: turn(B['chest'], up, moved(B['chest']), p)
    x, y = ridden(B['maul'])
    upper, fore = bend(B['upper_far'], B['lower_far'], B['maul'], ridden(B['upper_far']), (x+g('hand_x'), y+g('hand_y')))
    out.update(upper_far=upper-up, lower_far=fore-upper, maul=up+g('maul')-fore, upper_near=g('arm'), lower_near=g('elbow'),
               door_near=-g('doors'), door_far=g('doors')*.92, tasset_near=g('plates'), tasset_far=g('plates')*.8)
    return out


def track(rig, legs, channels, at):
    rows = [joints(rig, legs, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def swell(channels, at):
    return {k: [round(ease(v, t), 3) for t in at] for k, v in channels.items()}


def write(rig, legs):
    strike = track(rig, legs, STRIKE, AT)
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in strike:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, strike[k][AT.index(1)]]
        rig['prepare'][k] = strike[k][AT.index(.88)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'head': .3}},
        'strike': {'rests': 'maul', 'track': {}, 'at': AT, 'turn': strike, 'swell': swell({'fire': STOKE, 'door_near': SWING, 'door_far': SWING}, AT)},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, FALL),
                   'swell': swell({'fire': GUTTER, 'apron': CRUMPLE, 'tasset_near': CRUMPLE, 'tasset_far': CRUMPLE}, FALL)},
    }
    # Contact and spacing stay where the old art had them. Only the health bar moves up, clear of the sun plate.
    rig['points'] = {'body': [27.2, 5.2, 215.8, 189.8], 'bar': [121.5, -18], 'hit': [215.8, 97.5], 'core': [121.5, 97.5],
                     'feet': [62, 163, 189.8], 'low': [159.2, 153.2], 'look': [128, 49]}
