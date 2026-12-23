"""Poses for Crown Sentinel. The boots and hips stay planted. Both arms are solved from their shoulders to the haft, so the
two hands never leave it. Only the near grip and the swing of the axe are keyed."""
import math

STRIKE = (190, 182)  # where the game lands the blow
# Keys sit close together because the engine smooths each joint by itself, and two arms need them to add up.
AT = [0, .06, .12, .18, .24, .3, .35, .38, .42, .45, .48, .52, .56, .61, .66, .72, .78, .84, .88, .91, .93, .95, .965, .98, .99, 1,
      1.04, 1.1, 1.2, 1.3, 1.38, 1.46, 1.54, 1.62, 1.7, 1.78, 1.86, 1.93, 2]
# The shoulder punches forward at .45, on the game's feint, while the axe stays back. Then the axe goes overhead and falls.
CHOP = {
    'lean': {0: 0, .24: -3, .35: -4, .45: 8, .56: 1, .78: -8, .91: -10, 1: 9, 1.1: 11, 1.3: 9, 1.62: 3, 2: 0},
    'x': {0: 0, .24: -1, .35: -2, .45: 4, .56: 1, .78: 5, .91: 6, 1: 'hit', 1.3: 'hit', 1.62: 1, 2: 0},
    'y': {0: 0, .24: -12, .35: -14, .45: -10, .56: -20, .78: -40, .91: -42, 1: 'hit', 1.3: 'hit', 1.62: -12, 2: 0},
    'axe': {0: 0, .24: -14, .35: -18, .45: -6, .56: -22, .78: -48, .91: -52, 1: 68, 1.3: 68, 1.62: 26, 2: 0},
    'pauldron': {0: 0, .35: -7, .45: 29, .56: 2, .78: -13, .91: -15, 1: 10, 1.1: 14, 1.3: 6, 1.62: -3, 2: 0},
    'lames': {0: 0, .35: 5, .45: -13, .56: 4, .78: 9, .91: 10, 1: -7, 1.1: -10, 1.3: -2, 2: 0},
    'plate_far': {0: 0, .35: 3, .45: -8, .56: 2, .78: -12, .91: -14, 1: 6, 1.3: 4, 2: 0},
    'helm': {0: 0, .35: 3, .45: -3, .56: 0, .78: 5, .91: 7, 1: -4, 1.1: 2, 1.3: -2, 2: 0},
    'visor': {0: 0, .35: 3, .45: 0, .56: 4, .78: 13, .91: 15, 1: -7, 1.1: -7, 1.3: 2, 2: 0},
    'crest': {0: 0, .35: 2, .45: -5, .56: 3, .78: -3, .91: -4, 1: -6, 1.1: 5, 1.3: -2, 2: 0},
    'cape': {0: 0, .35: 5, .45: 16, .56: -5, .78: 2, .91: -4, 1: 22, 1.2: 12, 1.46: -6, 2: 0},
}
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'lean': {0: 0, .12: -10, .25: -8, .45: 3, 1: 0}, 'x': {0: 0, .12: -7, .45: 2, 1: 0}, 'y': {0: 0, .12: 6, .45: -2, 1: 0},
          'axe': {0: 0, .12: 14, .45: -6, 1: 0}, 'pauldron': {0: 0, .12: -14, .45: 6, 1: 0}, 'lames': {0: 0, .18: 10, .58: -4, 1: 0},
          'plate_far': {0: 0, .12: 9, .45: -4, 1: 0}, 'helm': {0: 0, .12: -11, .45: 5, 1: 0}, 'visor': {0: 0, .12: 17, .45: -4, 1: 0},
          'crest': {0: 0, .18: -8, .58: 4, 1: 0}, 'cape': {0: 0, .18: 17, .58: -8, 1: 0}}
# He props himself on the grounded axe, then the visor hangs open and the crown slips off his brow.
FALL = [0, .07, .15, .22, .3, .37, .45, .52, .6, .7, .8, .9, 1]
DEFEAT = {'lean': {0: 0, .15: -8, .45: 10, .7: 17, 1: 17}, 'x': {0: 0, .15: -4, .45: 8, .7: 12, 1: 12}, 'y': {0: 0, .15: 3, .45: 0, .7: -2, 1: -2},
          'axe': {0: 0, .15: 10, .45: 50, .7: 60, 1: 60}, 'pauldron': {0: 0, .15: -12, .45: 10, .7: 20, 1: 20},
          'lames': {0: 0, .22: 8, .7: -12, 1: -12}, 'plate_far': {0: 0, .15: 8, .7: 10, 1: 10}, 'helm': {0: 0, .15: -10, .45: 6, .7: 17, 1: 17},
          'visor': {0: 0, .15: 14, .45: 6, .7: 20, 1: 22}, 'crest': {0: 0, .15: -5, .6: 6, 1: 15}, 'cape': {0: 0, .22: 14, .7: 4, 1: 0}}
# The haft breathes with the chest, so the hands stay joined at any sway.
IDLE = {'lean': 1.2, 'y': 1, 'axe': 1.5}
WALK = {'lean': 2.5, 'x': 1, 'y': 1.5, 'axe': 3}
LOOSE = {'helm': (-1.2, -2, .5), 'visor': (1.6, 3, 1.1), 'crest': (1, 2, .9), 'pauldron': (1.8, 4, .4), 'lames': (-1.4, -3, .8),
         'plate_far': (-1.4, -3, .4), 'cape': (3, 8, 1.2)}


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u*u if b == 1 and k[-1] == 2 else u*u*(3-2*u))


def heading(a, b):
    return math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))


def bend(a, mid, b, a2, b2):
    """How far both lengths of an arm turn when its ends move to a2 and b2, keeping the drawn bend."""
    p, q, d = math.dist(a, mid), math.dist(mid, b), math.dist(a2, b2)
    if not abs(p-q) < d < p+q:
        raise ValueError(f'arm cannot span {d:.1f} with {p:.1f} and {q:.1f}')
    side = 1 if (mid[0]-a[0])*(b[1]-a[1])-(mid[1]-a[1])*(b[0]-a[0]) > 0 else -1
    first = heading(a2, b2)-side*math.degrees(math.acos((p*p+d*d-q*q)/(2*p*d)))
    elbow = (a2[0]+p*math.cos(math.radians(first)), a2[1]+p*math.sin(math.radians(first)))
    wrap = lambda n: (n+180) % 360-180
    return wrap(first-heading(a, mid)), wrap(heading(elbow, b2)-heading(mid, b))


def turn(hub, degrees, to, p):
    """Where p goes when its part turns about hub and hub itself moves to `to`."""
    c, s = math.cos(math.radians(degrees)), math.sin(math.radians(degrees))
    x, y = p[0]-hub[0], p[1]-hub[1]
    return (to[0]+x*c-y*s, to[1]+x*s+y*c)


def joints(rig, v):
    """Degrees per joint for one set of channel values."""
    B, g = rig['bones'], lambda k: v.get(k, 0)
    lean, out = g('lean'), {k: g(k) for k in LOOSE}
    lifted = lambda p: turn(B['breast'], lean, B['breast'], p)
    near = (B['axe'][0]+g('x'), B['axe'][1]+g('y'))
    far = turn(B['axe'], g('axe'), near, B['grip_far'])
    upper, fore = bend(B['arm'], B['elbow'], B['axe'], lifted(B['arm']), near)
    out.update(boot_far=0, boot_near=0, hips=0, breast=lean, arm=upper-lean, elbow=fore-upper, axe=g('axe')-fore, grip_near=0, grip_far=0)
    upper, fore = bend(B['arm_far'], B['vambrace_far'], B['grip_far'], lifted(B['arm_far']), far)
    out.update(arm_far=upper-lean, vambrace_far=fore-upper)
    return out


def track(rig, channels, at):
    rows = [joints(rig, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, edge):
    """`edge` is the middle of the blade's cutting edge at rest."""
    hub, chop = rig['bones']['axe'], {k: dict(v) for k, v in CHOP.items()}
    reach = turn(hub, CHOP['axe'][1], (0, 0), edge)
    for k, axis in (('x', 0), ('y', 1)):
        chop[k].update({t: STRIKE[axis]-reach[axis]-hub[axis] for t, d in CHOP[k].items() if d == 'hit'})
    turns = track(rig, chop, AT)
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, {k: s*v for k, v in channels.items()}) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    sway[1].update(boot_far=-10, boot_near=10)
    for k in turns:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, turns[k][AT.index(1)]]
        rig['prepare'][k] = turns[k][AT.index(.91)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'helm': .25}},
        'chop': {'rests': 'axe', 'track': {}, 'at': AT, 'turn': turns, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, DEFEAT, FALL), 'swell': {}},
    }
    # Contact and spacing stay where the old art had them. Only the health bar moves, up to clear the crest.
    rig['points'] = {'body': [27.2, 18.2, 230.8, 189.8], 'bar': [112, -20], 'hit': [162, 178], 'strike': list(STRIKE), 'core': [129, 104],
                     'feet': [31, 164, 189.8], 'look': [132, 53]}
