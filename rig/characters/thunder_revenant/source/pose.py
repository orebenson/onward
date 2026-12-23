"""Poses for Thunder Revenant. The near foot is the root and carries the pelvis. On the ground side of a blow both arms are
solved from their shoulders to level fists. A fist hangs from its shoulder unless `set` holds it to the ground, and `free`
hands the arm over to plain swing angles while it is overhead."""
import math

# Keys sit close together because the engine smooths each joint by itself, and a limb needs them to add up.
AT = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .66, .72, .78, .84, .88, .9, .92, .94, .955, .97, .985, 1,
      1.03, 1.06, 1.09, 1.12, 1.15, 1.18, 1.21, 1.24, 1.28, 1.32, 1.36, 1.42, 1.48, 1.56, 1.64, 1.72, 1.8, 1.9, 2]
BODY = {
    'x': {0: 0, .25: 2, .66: -5, .86: -6, 1: 9, 1.3: 8, 1.75: 0, 2: 0},
    'y': {0: 0, .25: 4, .66: -1, .86: -1, 1: 6, 1.12: 4, 1.3: 5, 1.75: 0, 2: 0},
    'lean': {0: 0, .25: 1, .66: -3, .86: -4, 1: 6, 1.3: 5, 1.75: 0, 2: 0},
    'lumbar': {0: 0, .25: 2, .7: -4, .87: -5, 1: 6, 1.14: 3, 1.35: 5, 1.8: 0, 2: 0},
    'ribcage': {0: 0, .25: 2, .74: -5, .88: -6, 1: 8, 1.14: 4, 1.35: 6, 1.8: 0, 2: 0},
    'neck': {0: 0, .25: 3, .74: -4, .88: -4, 1: -6, 1.14: -12, 1.4: -7, 1.8: 0, 2: 0},
    'skull': {0: 0, .25: 5, .66: 3, .88: 8, 1: -6, 1.09: -13, 1.3: -5, 1.8: 0, 2: 0},
    'mandible': {0: 0, .3: 0, .66: 9, .9: 12, 1: 1, 1.09: 8, 1.18: 0, 2: 0},
    # The rods lag behind the trunk, then whip.
    'mast_near': {0: 0, .25: -4, .66: 7, .88: 5, .97: -14, 1.06: 12, 1.18: -8, 1.32: 5, 1.56: -2, 2: 0},
    'mast_far': {0: 0, .25: -4, .66: 7, .88: 5, .97: -14, 1.06: 12, 1.18: -8, 1.32: 5, 1.56: -2, 2: 0},
}
# The lead arm folds overhead with its fingers splayed. The fist swings over the top, closes and drops onto the hero.
RAISE = {'free': {0: 0, .12: 0, .3: 1, .9: 1, 1: 0, 2: 0},
         'upper': {0: 0, .12: 0, .36: -118, .55: -118, .72: -66, .88: -62, 1: 0, 2: 0},
         'fore': {0: 0, .12: 0, .36: -40, .57: -150, .72: -212, .88: -218, .955: -110, 1: 0, 2: 0}}
CHOP = {**BODY, **{'far_'+k: v for k, v in RAISE.items()},
        'far_set': {0: 0, .12: 0, .3: 1, 1.42: 1, 1.8: 0, 2: 0}, 'far_x': {0: 0, .9: 28, 1: 30, 1.4: 28, 1.72: 0, 2: 0}, 'far_y': {0: 0, .9: -8, 1: -8, 1.2: -5, 1.4: -8, 1.56: -16, 1.8: 0, 2: 0},
        'near_x': {0: 0, .3: 3, .7: 8, .88: 8, 1: -8, 1.4: -6, 1.8: 0, 2: 0}, 'near_y': {0: 0, .3: 0, .7: -14, .88: -14, 1: -10, 1.4: -6, 1.8: 0, 2: 0},
        'pauldron_far': {0: 0, .15: 0, .55: -34, .88: -34, 1: 6, 1.15: -5, 1.4: 0, 2: 0}}
# Both fists go up and come down flat. They stay planted while three bolts run through them.
SLAM = {**BODY,
        'x': {0: 0, .25: 2, .66: -5, .86: -6, 1: 11, 1.5: 10, 1.85: 0, 2: 0}, 'y': {0: 0, .25: 4, .66: -1, .86: -1, 1: 11, 1.12: 9, 1.24: 10, 1.5: 9, 1.85: 0, 2: 0},
        'lumbar': {0: 0, .25: 2, .7: -4, .87: -5, 1: 6, 1.14: 4, 1.5: 5, 1.85: 0, 2: 0},
        'ribcage': {0: 0, .25: 2, .74: -5, .88: -6, 1: 8, 1.14: 5, 1.5: 6, 1.85: 0, 2: 0}, 'lean': {0: 0, .25: 1, .66: -3, .86: -4, 1: 6, 1.5: 5, 1.85: 0, 2: 0},
        **{'far_'+k: v for k, v in RAISE.items()},
        'far_set': {0: 0, .12: 0, .3: 1, 1.42: 1, 1.8: 0, 2: 0}, 'far_x': {0: 0, .9: 28, 1: 30, 1.5: 30, 1.8: 0, 2: 0}, 'far_y': {0: 0, .9: 5.4, 1: 5.4, 1.46: 5.4, 1.6: -7, 1.8: 0, 2: 0},
        'near_free': {0: 0, .15: 0, .35: 1, .9: 1, 1: 0, 2: 0},
        'near_upper': {0: 0, .15: 0, .45: -120, .72: -200, .88: -205, 1: -100, 2: 0},
        'near_fore': {0: 0, .15: 0, .45: -100, .72: -180, .88: -186, 1: -50, 2: 0},
        'near_set': {0: 0, .15: 0, .35: 1, 1.5: 1, 1.8: 0, 2: 0}, 'near_x': {0: 0, .9: 110, 1: 110, 1.5: 110, 1.8: 0, 2: 0}, 'near_y': {0: 0, .12: -10, .25: -24, .4: -24, .9: 2.4, 1: 2.4, 1.5: 2.4, 1.64: -14, 1.8: 0, 2: 0},
        'pauldron_far': {0: 0, .15: 0, .55: -34, .88: -34, 1: 6, 1.15: -5, 1.4: 0, 2: 0},
        'pauldron_near': {0: 0, .15: 0, .55: 26, .88: 30, 1: -4, 1.15: 5, 1.4: 0, 2: 0}}
for act, sides in ((CHOP, ('far',)), (SLAM, ('far', 'near'))):
    for k in sides:
        for i, (open_, beat) in enumerate(((26, 1.12), (0, 1.18), (-26, 1.24))):
            act[f'finger{i}_{k}'] = {0: 0, .15: 0, .45: open_, .88: open_*1.2, .97: 0, 1: 0, beat-.06: 0, beat: 9-9*i, beat+.08: 0, 2: 0}
            act[f'tip{i}_{k}'] = {0: 0, .15: 0, .45: -open_*.5, .88: -open_*.8, .97: 0, 2: 0}
        act['thumb_'+k] = {0: 0, .15: 0, .45: 24 if k == 'far' else -24, .88: 28 if k == 'far' else -28, .97: 0, 2: 0}
SURGE = {'chop': {0: 1, .3: .9, .84: 1.2, .97: 1.3, 1.06: .8, 1.3: 1, 2: 1},
         'slam': {0: 1, .3: .85, .84: 1.3, .97: 1.3, 1: 1.4, 1.06: .85, 1.12: 1.35, 1.18: .85, 1.24: 1.3, 1.36: .85, 1.64: 1, 2: 1}}
HURT = [0, .03, .06, .09, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'x': {0: 0, .12: -4, .45: 1, 1: 0}, 'y': {0: 0, .12: 2, .45: 1, 1: 0}, 'lean': {0: 0, .12: -2, .45: 1, 1: 0},
          'lumbar': {0: 0, .12: -3, .45: 1, 1: 0}, 'ribcage': {0: 0, .12: -4, .45: 1, 1: 0}, 'neck': {0: 0, .12: -7, .45: 3, 1: 0},
          'skull': {0: 0, .18: -9, .45: 4, 1: 0}, 'mandible': {0: 0, .12: 12, .25: 0, .35: 6, .45: 0, 1: 0},
          'near_x': {0: 0, .18: 6, .58: -1, 1: 0}, 'near_y': {0: 0, .1: -6, .2: -5, .45: 0, 1: 0}, 'far_x': {0: 0, .18: 6, .58: -1, 1: 0},
          'mast_near': {0: 0, .09: 14, .25: -10, .45: 6, .7: -2, 1: 0}, 'mast_far': {0: 0, .09: 14, .25: -10, .45: 6, .7: -2, 1: 0}}
# The core gutters out, the knees fold, both fists drop to the ground and the skull nods over them.
FALL = [0, .035, .07, .11, .15, .185, .22, .26, .3, .335, .37, .41, .45, .485, .52, .56, .6, .7, .8, .9, 1]
DEFEAT = {'x': {0: 0, .15: -3, .45: 3, 1: 4}, 'y': {0: 0, .15: -1, .45: 12, .6: 16, 1: 16}, 'lean': {0: 0, .15: -2, .45: 6, .6: 5, 1: 5},
          'lumbar': {0: 0, .15: -3, .52: 9, .7: 7, 1: 7}, 'ribcage': {0: 0, .15: -4, .6: 12, .8: 10, 1: 10}, 'neck': {0: 0, .15: -7, .6: 14, .8: 11, 1: 11},
          'skull': {0: 0, .15: -9, .6: 12, .7: 6, .8: 9, 1: 9}, 'mandible': {0: 0, .15: 13, .37: 2, .6: 0, .7: 8, .8: 5, 1: 5},
          'near_set': {0: 0, .5: 1, 1: 1}, 'far_set': {0: 0, .5: 1, 1: 1},
          'near_x': {0: 0, .5: 12, 1: 12}, 'near_y': {0: 0, .15: -6, .5: 2.4, 1: 2.4}, 'far_x': {0: 0, .5: 14, 1: 14}, 'far_y': {0: 0, .15: -6, .5: 5.4, 1: 5.4},
          'mast_near': {0: 0, .2: 8, .56: -24, .7: -14, .8: -18, 1: -18}, 'mast_far': {0: 0, .2: 8, .56: 20, .7: 12, .8: 16, 1: 16}}
GUTTER = {0: 1, .11: 1.25, .22: .8, .3: 1.1, .6: .35, 1: .3}
# Everything that carries weight keeps one beat, so the limbs stay joined.
IDLE = {'y': 1.2, 'ribcage': .8}
WALK = {'x': 1.5, 'y': 1, 'lean': .8, 'ribcage': 1.4, 'near_x': 4, 'far_x': -4}
LOOSE = {'neck': (.8, 1.6, .4), 'skull': (-1.4, -2.4, .8), 'mandible': (1.6, 3, 1.2), 'mast_near': (1.6, 3.4, .7), 'mast_far': (1.6, 3.4, 1),
         'finger0_near': (2.5, 3, .3), 'finger1_near': (1.5, 2, .7), 'finger2_near': (2.5, 3, 1.1), 'finger0_far': (2.5, 3, .5), 'finger1_far': (1.5, 2, .9), 'finger2_far': (2.5, 3, 1.3)}


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u*u if b == 1 and k[-1] == 2 else u*u*(3-2*u))


def heading(a, b):
    return math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))


def bend(a, mid, b, a2, b2, slack=False):
    """How far both lengths of a limb turn when its ends move to a2 and b2, keeping the drawn bend. A slack limb that is
    asked to overreach straightens toward b2 instead."""
    p, q = math.dist(a, mid), math.dist(mid, b)
    d = math.dist(a2, b2)
    if slack:
        k = max(abs(p-q)+.6, min(d, p+q-.6))/d
        b2, d = (a2[0]+(b2[0]-a2[0])*k, a2[1]+(b2[1]-a2[1])*k), d*k
    if not abs(p-q) < d < p+q:
        raise ValueError(f'limb cannot span {d:.1f} with {p:.1f} and {q:.1f}')
    side = 1 if (mid[0]-a[0])*(b[1]-a[1])-(mid[1]-a[1])*(b[0]-a[0]) > 0 else -1
    first = heading(a2, b2)-side*math.degrees(math.acos((p*p+d*d-q*q)/(2*p*d)))
    knee = (a2[0]+p*math.cos(math.radians(first)), a2[1]+p*math.sin(math.radians(first)))
    wrap = lambda n: (n-180) % 360-180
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
        free, hang, moved = g(k+'_free'), 1-g(k+'_set'), turn(hub, up, to, shoulder)
        goal = [wrist[i]+g(f'{k}_{"xy"[i]}')+(moved[i]-shoulder[i])*hang for i in (0, 1)]
        upper, fore = bend(shoulder, elbow, wrist, moved, goal, hang > 0 or free > 0)
        upper, fore = (a+(g(f'{k}_{n}')-a)*free for a, n in ((upper, 'upper'), (fore, 'fore')))
        out['upper_'+k], out['lower_'+k], out['hand_'+k] = upper-up, fore-upper, fore*(free-1)
    return out


def track(rig, legs, arms, channels, at):
    rows = [joints(rig, legs, arms, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs, arms):
    chop, slam = (track(rig, legs, arms, c, AT) for c in (CHOP, SLAM))
    pulse = lambda keys, at: {'core': [round(ease(keys, t), 3) for t in at]}
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, arms, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in chop:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, chop[k][AT.index(1)]]
        rig['prepare'][k] = chop[k][AT.index(.84)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {'core': .08}, 'track': {'skull': .3}},
        'chop': {'rests': 'skull', 'track': {}, 'at': AT, 'turn': chop, 'swell': pulse(SURGE['chop'], AT)},
        'slam': {'rests': 'core', 'track': {}, 'at': AT, 'turn': slam, 'swell': pulse(SURGE['slam'], AT)},
        'stagger': {'at': HURT, 'turn': track(rig, legs, arms, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, arms, DEFEAT, FALL), 'swell': pulse(GUTTER, FALL)},
    }
    # Size and spacing stay where the old art had them. Only the gaze follows the new skull.
    rig['points'] = {'body': [7.2, 16.2, 218.8, 188.8], 'bar': [113.0, 16.2], 'hit': [218.8, 102.5], 'core': [113.0, 102.5],
                     'feet': [55.2, 141.8, 188.8], 'low': [216.8, 154.5], 'look': [130, 52]}
