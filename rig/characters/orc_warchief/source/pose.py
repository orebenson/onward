"""Poses for Orc Warchief. The near boot is the root and carries the trunk through a bent leg, so both soles stay flat.
The axe arm is solved from the shoulder to the grip. Only the hand's path and the tilt of the haft are keyed."""
import math

# Keys sit close together because the engine smooths each joint by itself, and a limb needs them to add up.
AT = [0, .06, .12, .18, .24, .3, .36, .42, .48, .54, .6, .66, .72, .78, .84, .88, .91, .93, .95, .965, .98, .99, 1,
      1.04, 1.08, 1.12, 1.16, 1.2, 1.24, 1.28, 1.32, 1.36, 1.4, 1.44, 1.5, 1.56, 1.62, 1.7, 1.78, 1.86, 1.93, 2]
# One long overhead chop. He bellows while the axe climbs, and the standard whips over after the blow.
CHOP = {
    'x': {0: 0, .24: -2, .6: -4, .88: -4, 1: 6, 1.3: 6, 1.7: 1, 2: 0},
    'y': {0: 0, .24: 3, .6: -1, .88: -2, 1: 3, 1.16: 2, 1.5: 2, 2: 0},
    'lean': {0: 0, .24: 2, .6: -5, .88: -6, 1: 3, 1.2: 3, 1.5: 2, 2: 0},
    'chest': {0: 0, .24: 2, .66: -7, .88: -9, 1: 7, 1.12: 9, 1.3: 6, 1.7: 1, 2: 0},
    'hand_x': {0: 0, .24: -2, .48: 0, .66: -2, .91: -4, .965: 2, 1: -32, 1.3: -34, 1.5: -44, 1.7: -28, 2: 0},
    'hand_y': {0: 0, .24: -6, .48: -36, .66: -60, .91: -64, .965: -46, 1: -18, 1.12: -23, 1.3: -21, 1.5: -18, 1.7: -14, 2: 0},
    'axe': {0: 0, .24: 12, .48: -20, .66: -46, .91: -56, 1: 76, 1.08: 79, 1.3: 78, 1.5: 62, 1.7: 26, 2: 0},
    'arm': {0: 0, .24: -8, .66: -24, .88: -26, 1: 30, 1.12: 34, 1.4: 14, 1.7: -4, 2: 0},
    'elbow': {0: 0, .24: -6, .66: -30, .88: -34, 1: 8, 1.12: 12, 1.4: 2, 2: 0},
    'fist': {0: 0, .3: -6, .88: -16, 1: 14, 1.4: 4, 2: 0},
    'head': {0: 0, .24: 3, .66: 5, .88: 8, 1: -5, 1.12: 2, 1.4: -2, 2: 0},
    'jaw': {0: 0, .3: 2, .54: 13, .84: 15, .95: 16, 1: 0, 1.12: 3, 1.5: 1, 2: 0},
    'brow': {0: 0, .24: 2, .6: -3, .88: -3, 1: 3, 1.16: -1, 2: 0},
    'ear': {0: 0, .3: -8, .84: -12, 1: 10, 1.16: -8, 1.4: 4, 2: 0},
    'crest': {0: 0, .3: 2, .84: -5, 1: -4, 1.12: 5, 1.32: -2, 2: 0},
    'lames': {0: 0, .3: -3, .88: -9, 1: 8, 1.12: 11, 1.36: -3, 2: 0},
    'skull': {0: 0, .3: -2, .91: -6, 1.04: 7, 1.2: -5, 1.44: 2, 2: 0},
    'standard': {0: 0, .3: 2, .84: -9, .95: -10, 1.04: 5, 1.2: 9, 1.44: -4, 1.7: 1, 2: 0},
    'banner': {0: 0, .24: -6, .54: 9, .84: 13, 1: 24, 1.16: -20, 1.4: 12, 1.7: -4, 2: 0},
    'tails': {0: 0, .24: -8, .6: 14, .84: 10, 1: 30, 1.2: -26, 1.44: 16, 1.7: -6, 2: 0},
    'rag': {0: 0, .3: -4, .84: 9, 1: 3, 1.08: 3, 1.2: -10, 1.4: 6, 2: 0},
    'trophy': {0: 0, .36: -4, .88: 9, 1.04: 18, 1.2: -13, 1.44: 6, 2: 0},
}
# The enraged pair. A short draw to the ear, a flat cut, a snap back up and a second cut on the game's next beat.
CUTS = {
    'x': {0: 0, .3: -3, .88: -4, 1: 5, 1.2: 3, 1.4: 7, 1.6: 4, 2: 0},
    'y': {0: 0, .3: 2, .88: 1, 1: 3, 1.2: 1, 1.4: 3, 1.6: 2, 2: 0},
    'lean': {0: 0, .3: -2, .88: -4, 1: 2, 1.2: 0, 1.4: 3, 1.6: 2, 2: 0},
    'chest': {0: 0, .3: -3, .88: -8, 1: 6, 1.2: -3, 1.4: 8, 1.6: 4, 2: 0},
    'hand_x': {0: 0, .48: -2, .88: -4, .965: 0, 1: -30, 1.12: -20, 1.24: -10, 1.4: -34, 1.5: -36, 1.62: -42, 1.78: -20, 2: 0},
    'hand_y': {0: 0, .48: -20, .88: -28, .965: -28, 1: -18, 1.12: -24, 1.24: -40, 1.4: -20, 1.62: -14, 1.78: -12, 2: 0},
    'axe': {0: 0, .48: -22, .88: -36, 1: 74, 1.04: 78, 1.24: -10, 1.4: 78, 1.5: 77, 1.62: 58, 1.78: 26, 2: 0},
    'arm': {0: 0, .48: -16, .88: -20, 1: 24, 1.2: -4, 1.4: 30, 1.62: 10, 2: 0},
    'elbow': {0: 0, .48: -40, .88: -46, 1: -20, 1.2: -36, 1.4: -10, 1.7: 0, 2: 0},
    'fist': {0: 0, .88: -12, 1: 8, 1.2: -8, 1.4: 12, 2: 0},
    'head': {0: 0, .3: 3, .88: 6, 1: -3, 1.2: 5, 1.4: -4, 1.6: 0, 2: 0},
    'jaw': {0: 0, .3: 4, .6: 7, .88: 8, 1: 12, 1.2: 6, 1.4: 14, 1.7: 3, 2: 0},
    'brow': {0: 0, .3: 3, .88: 3, 1: 1, 1.4: 2, 2: 0},
    'ear': {0: 0, .88: -14, 1: 8, 1.2: -8, 1.4: 10, 1.7: -4, 2: 0},
    'crest': {0: 0, .88: -3, 1.04: 5, 1.24: -4, 1.44: 5, 2: 0},
    'lames': {0: 0, .88: -8, 1: 9, 1.2: -6, 1.4: 11, 1.62: -2, 2: 0},
    'skull': {0: 0, .91: -4, 1.04: 6, 1.24: -5, 1.44: 7, 1.7: -2, 2: 0},
    'standard': {0: 0, .84: -7, 1.04: 6, 1.24: -5, 1.44: 8, 1.7: -2, 2: 0},
    'banner': {0: 0, .48: 9, .88: 6, 1: 20, 1.2: -16, 1.4: 18, 1.62: -12, 1.78: 4, 2: 0},
    'tails': {0: 0, .48: 13, .88: 6, 1.04: 26, 1.24: -22, 1.44: 24, 1.7: -14, 2: 0},
    'rag': {0: 0, .88: 7, 1: 2, 1.2: -9, 1.4: 2, 1.7: -5, 2: 0},
    'trophy': {0: 0, .88: 6, 1.04: 15, 1.24: -11, 1.44: 15, 1.7: -6, 2: 0},
}
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'x': {0: 0, .12: -6, .45: 1, 1: 0}, 'y': {0: 0, .12: 4, .45: 0, 1: 0}, 'lean': {0: 0, .12: -4, .45: 1, 1: 0},
          'chest': {0: 0, .12: -8, .45: 3, 1: 0}, 'axe': {0: 0, .12: 14, .45: -5, 1: 0}, 'hand_y': {0: 0, .12: -9, .45: -9, .85: -4, 1: 0}, 'arm': {0: 0, .12: 16, .45: -4, 1: 0},
          'elbow': {0: 0, .12: -18, .45: 2, 1: 0}, 'head': {0: 0, .12: -9, .45: 4, 1: 0}, 'jaw': {0: 0, .12: 15, .45: 1, 1: 0},
          'brow': {0: 0, .12: -4, 1: 0}, 'ear': {0: 0, .12: 16, .45: -8, 1: 0}, 'crest': {0: 0, .18: 6, .58: -3, 1: 0},
          'lames': {0: 0, .12: -9, .45: 4, 1: 0}, 'skull': {0: 0, .18: 9, .58: -4, 1: 0}, 'standard': {0: 0, .18: -8, .58: 4, 1: 0},
          'banner': {0: 0, .12: 16, .45: -10, .7: 4, 1: 0}, 'tails': {0: 0, .18: 20, .58: -12, 1: 0}, 'rag': {0: 0, .12: 10, .45: -6, 1: 0},
          'trophy': {0: 0, .18: 12, .58: -7, 1: 0}}
# His knees give, he catches himself on the axe, then the standard keels over behind him and the chin drops.
FALL = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .7, .8, .9, 1]
DEFEAT = {'x': {0: 0, .15: -5, .45: 1, 1: 2}, 'y': {0: 0, .15: 2, .5: 10, 1: 10}, 'lean': {0: 0, .15: -4, .5: 4, 1: 4},
          'chest': {0: 0, .15: -7, .5: 9, .7: 11, 1: 11}, 'hand_x': {0: 0, .5: 2, 1: 2}, 'hand_y': {0: 0, .15: -6, .5: -36, 1: -36},
          'axe': {0: 0, .15: 10, .5: 0, .7: -3, 1: -3}, 'arm': {0: 0, .15: 14, .5: 4, 1: 6}, 'elbow': {0: 0, .15: -14, .5: -62, 1: -68},
          'fist': {0: 0, .5: -8, 1: -8}, 'head': {0: 0, .15: -8, .55: 7, .8: 10, 1: 10}, 'jaw': {0: 0, .15: 15, .5: 5, 1: 1},
          'brow': {0: 0, .15: -3, .6: 5, 1: 6}, 'ear': {0: 0, .15: 10, .6: -26, 1: -30}, 'crest': {0: 0, .15: -4, .6: 6, 1: 5},
          'lames': {0: 0, .15: -8, .5: 5, 1: 8}, 'skull': {0: 0, .2: -7, .6: 8, 1: 10}, 'standard': {0: 0, .2: -8, .4: -14, .7: -48, .8: -44, 1: -46},
          'banner': {0: 0, .2: 14, .45: -12, .7: 38, .8: 28, 1: 31}, 'tails': {0: 0, .25: 18, .5: -16, .8: 14, 1: 10},
          'rag': {0: 0, .2: 8, .6: -10, 1: -10}, 'trophy': {0: 0, .25: 10, .6: -8, 1: -8}}
CRUMPLE = {0: 1, .15: 1, .5: .74, 1: .74}
# The axe rides with the chest, so the hand stays closed on it at any sway.
IDLE = {'y': 1, 'chest': 1.1}
WALK = {'x': 2, 'y': 1.4, 'lean': 1, 'chest': 2, 'axe': 3}
LOOSE = {'head': (-1, -2, .5), 'jaw': (1.4, 2.6, 1), 'brow': (.6, 1, 1.2), 'ear': (3, 6, 1.4), 'crest': (1, 2, .9), 'upper_near': (1.6, 7, .4),
         'lower_near': (-2, -6, .9), 'fist': (1, 3, 1.2), 'lames': (1.2, 3, .5), 'skull': (-1.4, -3, 1), 'standard': (1.4, 3, .7),
         'banner': (3, 6, 1.3), 'tail_back': (6, 11, 2), 'tail_front': (-5, -10, 1.6), 'rag': (2, 6, .8), 'trophy': (2.5, 7, 1.3)}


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
    x, y = ridden(B['axe'])
    upper, fore = bend(B['upper_far'], B['lower_far'], B['axe'], ridden(B['upper_far']), (x+g('hand_x'), y+g('hand_y')))
    out.update(upper_far=upper-up, lower_far=fore-upper, axe=up+g('axe')-fore, upper_near=g('arm'), lower_near=g('elbow'),
               tail_back=g('tails'), tail_front=g('tails')*.8)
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
    for k in chop:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, chop[k][AT.index(1)]]
        rig['prepare'][k] = chop[k][AT.index(.88)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'head': .3}},
        'chop': {'rests': 'axe', 'track': {}, 'at': AT, 'turn': chop, 'swell': {}},
        'cuts': {'rests': 'grip', 'track': {}, 'at': AT, 'turn': track(rig, legs, CUTS, AT), 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, FALL), 'swell': {'rag': [round(ease(CRUMPLE, t), 3) for t in FALL]}},
    }
    # Contact and spacing stay where the old art had them. Only the health bar moves up, clear of the standard.
    rig['points'] = {'body': [27.2, 5.2, 215.8, 189.8], 'bar': [121.5, -20], 'hit': [215.8, 97.5], 'core': [121.5, 97.5],
                     'feet': [59.2, 159.2, 189.8], 'low': [160.2, 180.5], 'look': [156, 84]}
