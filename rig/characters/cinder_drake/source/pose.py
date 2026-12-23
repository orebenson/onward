"""Poses for Cinder Drake. The four feet are the roots and never turn. The trunk is placed over them and every leg is solved
from its sole up. The neck is solved from the muzzle, so the cone leaves the drawn mouth at the pinned `mouth` point."""
import math

# Keys sit close together near contact because the engine smooths each joint by itself, and a leg needs them to add up.
AT = [0, .1, .2, .3, .4, .5, .6, .7, .78, .85, .9, .94, .97, 1, 1.03, 1.07, 1.12, 1.18, 1.24, 1.3, 1.4, 1.5, 1.6, 1.75, 1.88, 2]
MOUTH = (189, 126)  # the pinned breath point
AIM = 44            # how far the head has turned down when the cone leaves
GAPE = (203, 88)    # rest point midway between the jaws once they split
# The sail shuts as the drake crouches, then fans open while the chest fills and the neck rears back. The head whips down,
# the jaw splits and the stance holds against the cone before everything settles.
CONE = {
    'x': {0: 0, .3: -3, .5: -4, .85: -8, 1: 2, 1.24: 0, 1.5: 3, 2: 0},
    'y': {0: 0, .3: 4, .5: 3, .85: 1, 1: 6, 1.24: 7, 1.5: 3, 2: 0},
    'lean': {0: 0, .3: 1, .5: 0, .85: -3, 1: 4, 1.24: 4, 1.6: 1, 2: 0},
    'neck': {0: 0, .3: 6, .5: 0, .85: -24, .9: -23, 1: 'neck', 1.24: 'neck', 1.5: 10, 1.75: -3, 2: 0},
    'nape': {0: 0, .3: 5, .85: -12, .9: -12, 1: 'nape', 1.24: 'nape', 1.5: 6, 2: 0},
    'head': {0: 0, .3: 5, .5: 2, .85: 27, .9: 28, 1: 'head', 1.24: 'head', 1.5: 5, 1.75: -3, 2: 0},
    'jaw': {0: 0, .5: 2, .7: 5, .85: 9, .94: 12, 1: 34, 1.24: 31, 1.4: 5, 1.6: 9, 2: 0},
    'jaw_far': {0: 0, .7: 2, .85: 4, .94: 5, 1: 17, 1.24: 15, 1.4: 2, 1.6: 4, 2: 0},
    'fan': {0: 0, .1: .1, .3: 1, .4: .95, .6: 0, 1: 0, 1.24: 0, 1.5: .8, 1.7: .7, 2: 0},
    'tilt': {0: 0, .3: -5, .6: 4, .85: -8, 1: 13, 1.24: 10, 1.5: -3, 2: 0},
    'tail': {0: 0, .3: 7, .5: -4, .85: 15, 1: -7, 1.24: -6, 1.5: 8, 2: 0},
    'brand': {0: 0, .3: -9, .6: 12, .85: 18, 1: -12, 1.24: -10, 1.5: 14, 1.75: -5, 2: 0},
}
# Sizes. Each vent flares as the one behind it fades, from the sail tips through the chest to the maw.
HEAT = {
    'coal_2': {0: 1, .4: 1, .55: 2.1, .7: 1.3, 1: 1, 2: 1},
    'coal_3': {0: 1, .42: 1, .58: 2.2, .74: 1.3, 1: 1, 2: 1},
    'coal_4': {0: 1, .46: 1, .62: 2.2, .78: 1.3, 1: 1, 2: 1},
    'coal_5': {0: 1, .5: 1, .66: 2.1, .82: 1.3, 1: 1, 2: 1},
    'chest': {0: 1, .3: .97, .5: 1, .78: 1.16, .9: 1.16, 1: .95, 1.24: .94, 1.6: 1.03, 2: 1},
    'coal_chest': {0: 1, .6: 1, .76: 2.5, .88: 1.5, 1: 1, 2: 1},
    'coal_neck': {0: 1, .7: 1, .85: 2.4, .94: 1.6, 1.12: 1, 2: 1},
    'coal_nape': {0: 1, .78: 1, .92: 2.3, 1.03: 1.6, 1.24: 1, 2: 1},
}
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'x': {0: 0, .12: -8, .25: -6, .45: 1, 1: 0}, 'y': {0: 0, .12: 5, .45: 2, 1: 0}, 'lean': {0: 0, .12: -3, .45: 0, 1: 0},
          'neck': {0: 0, .12: -15, .25: -10, .45: 5, 1: 0}, 'nape': {0: 0, .12: -8, .45: 3, 1: 0}, 'head': {0: 0, .12: -10, .45: 5, 1: 0},
          'jaw': {0: 0, .12: 17, .45: 3, 1: 0}, 'jaw_far': {0: 0, .12: 8, .45: 1, 1: 0}, 'fan': {0: 0, .12: .8, .35: .9, .7: .2, 1: 0},
          'tilt': {0: 0, .12: -8, .45: 4, 1: 0}, 'tail': {0: 0, .12: 14, .45: -6, 1: 0}, 'brand': {0: 0, .18: 18, .58: -8, 1: 0}}
# The legs fold under the body, the sail shuts for good and the chin comes down in front of the forefeet.
FALL = [0, .07, .15, .22, .3, .37, .45, .52, .6, .7, .8, .9, 1]
DEFEAT = {'x': {0: 0, .15: -7, .45: 0, .7: 2, 1: 2}, 'y': {0: 0, .15: 4, .45: 12, .7: 18, 1: 18}, 'lean': {0: 0, .15: -3, .45: 2, .7: 2, 1: 2},
          'neck': {0: 0, .15: -16, .37: -4, .7: 38, 1: 36}, 'nape': {0: 0, .15: -8, .45: 6, .7: 20, 1: 19}, 'head': {0: 0, .15: -10, .45: 0, .8: -30, 1: -29},
          'jaw': {0: 0, .15: 18, .6: 4, .8: 7, 1: 6}, 'jaw_far': {0: 0, .15: 8, .6: 2, 1: 3}, 'fan': {0: 0, .15: .2, .52: 1, 1: 1.05},
          'tilt': {0: 0, .15: 6, .52: -8, .8: -14, 1: -13}, 'tail': {0: 0, .15: 14, .45: -4, .7: -9, 1: -8}, 'brand': {0: 0, .22: 16, .6: 8, 1: 12}}
FADE = {k: {0: 1, .15: 1.5, .5: .3, 1: .1} for k in HEAT if k != 'chest'}
SHUT = {'rib_1': 0, 'rib_2': -9, 'rib_3': -20, 'rib_4': -31, 'rib_5': -43}  # degrees each rib turns to close the fan
# One sway standing and moving. Everything that carries weight keeps one beat, so the legs stay joined.
IDLE = {'y': 1, 'x': .5}
WALK = {'x': 3, 'y': .8, 'lean': 1}
LOOSE = {'neck': (1.6, 2.5, .4), 'nape': (1.2, 2, .7), 'head': (-2, -3.4, .9), 'jaw': (2, 3, 1.1), 'jaw_far': (1, 1.5, 1.1),
         'tail': (5, 8, .7), 'brand': (8, 11, 1.4)}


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


def carry(hub, v):
    """Moves a rest point with the trunk."""
    c, s = math.cos(math.radians(v.get('lean', 0))), math.sin(math.radians(v.get('lean', 0)))
    return lambda p: (hub[0]+v.get('x', 0)+(p[0]-hub[0])*c-(p[1]-hub[1])*s, hub[1]+v.get('y', 0)+(p[0]-hub[0])*s+(p[1]-hub[1])*c)


def reach(B):
    """Neck, nape and head turns that bring the gape to MOUTH in the contact stance."""
    at = {k: CONE[k][1] for k in ('x', 'y', 'lean')}
    a = math.radians(AIM)
    dx, dy = GAPE[0]-B['head'][0], GAPE[1]-B['head'][1]
    skull = (MOUTH[0]-dx*math.cos(a)+dy*math.sin(a), MOUTH[1]-dx*math.sin(a)-dy*math.cos(a))
    neck, nape = bend(B['neck'], B['nape'], B['head'], carry(B['trunk'], at)(B['neck']), skull)
    return {'neck': neck-at['lean'], 'nape': nape-neck, 'head': AIM-nape}


def joints(rig, legs, v):
    """Degrees per joint for one set of channel values."""
    out, moved = {}, carry(rig['bones']['trunk'], v)
    for k, (hip, knee, ankle) in legs.items():
        shin, thigh = bend(ankle, knee, hip, ankle, moved(hip))
        out['foot_'+k], out['shin_'+k], out['thigh_'+k] = 0, shin, thigh-shin
        if k == 'fore':
            out['trunk'] = v.get('lean', 0)-thigh
    for name in LOOSE:
        out[name] = v.get(name, 0)
    for name, turn in SHUT.items():
        out[name] = v.get('tilt', 0)+turn*v.get('fan', 0)
    out['maw'] = v.get('jaw', 0)*.6
    out['horn'] = out['horn_far'] = 0
    return out


def track(rig, legs, channels, at):
    rows = [joints(rig, legs, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def sizes(channels, at):
    return {k: [round(ease(v, t), 3) for t in at] for k, v in channels.items()}


def write(rig, legs):
    rig['combat']['family'] = 'cinder_drake'
    aim = reach(rig['bones'])
    cone = track(rig, legs, {k: {t: aim.get(n, n) for t, n in v.items()} for k, v in CONE.items()}, AT)
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in cone:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        if k in SHUT:
            idle, walk = 1.5-SHUT[k]*.02, 2.5-SHUT[k]*.03
        rig['motion'][k] = [idle, walk, cone[k][AT.index(1)]]
        rig['prepare'][k] = cone[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {**{k: v[2] for k, v in LOOSE.items()}, **{k: .5 for k in SHUT}}, 'breath': {'chest': .025}, 'track': {'head': .3}},
        'cone': {'rests': 'head', 'track': {}, 'at': AT, 'turn': cone, 'swell': sizes(HEAT, AT)},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, FALL), 'swell': sizes(FADE, FALL)},
    }
    # Contact, spacing and the breath line stay where the old art had them. The bar clears the sail.
    rig['points'] = {'body': [10.2, 9.2, 209.8, 188.8], 'bar': [110, 1], 'hit': [167, 179], 'strike': [192, 190], 'mouth': list(MOUTH), 'core': [110, 99], 'look': [180, 64]}
