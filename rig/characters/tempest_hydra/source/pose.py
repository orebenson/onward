"""Poses for Tempest Hydra. The four paws are the roots and never turn, and every leg is solved from its sole up. Each neck is a
chain of three lengths, solved from the chest to a wanted place and tilt of its head, so both heads bite where they are told."""
import math

SECOND = 1.28  # the second bite: .22 s after the first, in a recovery of .78 s
AT = [0, .1, .2, .3, .4, .5, .6, .7, .78, .85, .9, .94, .97, 1, 1.03, 1.07, 1.12, 1.17, 1.21, 1.25, SECOND, 1.31, 1.36, 1.42, 1.5, 1.6, 1.75, 1.88, 2]
# Head channels are canvas offsets and tilt from rest: f for the fork head, a for the anvil head.
# Both necks coil. The slim head darts over the crown on the first beat while the heavy one draws back, then the heavy one rams.
BITES = {
    'x': {0: 0, .3: -3, .85: -9, 1: 6, 1.12: 6, 1.21: 4, SECOND: 13, 1.36: 13, 1.6: 5, 2: 0},
    'y': {0: 0, .3: 2, .85: 6, 1: 3, 1.12: 4, SECOND: 7, 1.36: 7, 1.6: 3, 2: 0},
    'lean': {0: 0, .85: -3, 1: 3, 1.12: 3, SECOND: 4, 1.36: 4, 1.6: 1, 2: 0},
    'fx': {0: 0, .3: -8, .5: -5, .85: -27, .9: -27, 1: 82, 1.07: 83, 1.17: 60, 1.36: 6, 1.6: -8, 2: 0},
    'fy': {0: 0, .3: 3, .5: 0, .85: 8, .9: 6, 1: 36, 1.07: 41, 1.17: 16, 1.36: -2, 1.6: 2, 2: 0},
    'fr': {0: 0, .3: 5, .5: 0, .85: -10, .9: -8, 1: 38, 1.07: 44, 1.17: 22, 1.36: -8, 1.6: 3, 2: 0},
    'fork_jaw': {0: 0, .2: 4, .5: 0, .85: 16, .97: 18, 1: -11, 1.12: -10, 1.21: 3, 1.5: 4, 2: 0},
    'ax': {0: 0, .3: -3, .85: -12, 1: -20, 1.17: -24, SECOND: 34, 1.36: 35, 1.6: 6, 2: 0},
    'ay': {0: 0, .3: 3, .85: 8, 1: 14, 1.17: 10, SECOND: 24, 1.36: 26, 1.6: 6, 2: 0},
    'ar': {0: 0, .3: -3, .85: 3, 1: 5, 1.17: -14, SECOND: 7, 1.36: 10, 1.6: -3, 2: 0},
    'anvil_jaw': {0: 0, .3: 3, .85: 6, 1.12: 14, 1.25: 17, SECOND: -9, 1.42: -8, 1.6: 4, 2: 0},
    'horn': {0: 0, .85: 10, 1: -12, 1.07: -18, 1.21: 10, 1.42: -6, 1.75: 3, 2: 0},
    'horn_far': {0: 0, .85: 8, 1: -9, 1.12: -14, 1.25: 8, 1.5: -5, 2: 0},
    'mane': {0: 0, .85: 4, 1.17: 7, SECOND: -7, 1.36: -10, 1.6: 5, 2: 0},
    'crown': {0: 0, .85: 1, 1.17: 2, SECOND: -3, 1.36: -4, 1.6: 2, 2: 0},
    'barb': {0: 0, .85: 12, 1: -10, 1.12: -14, 1.36: 7, 2: 0},
    'barb_1': {0: 0, .85: 14, 1: -12, 1.12: -16, 1.36: 8, 2: 0},
    'tail': {0: 0, .3: 4, .85: 12, 1: -6, 1.12: -8, 1.36: 5, 1.6: -3, 2: 0},
    'tail_1': {0: 0, .3: -4, .85: 16, 1: 4, 1.12: -14, 1.42: 8, 1.75: -4, 2: 0},
    'prong': {0: 0, .5: 6, .85: 18, 1: 14, 1.12: -20, 1.42: 12, 1.75: -5, 2: 0},
}
# Slams and storms: both heads rear with open jaws, then fall together. The anvil chin strikes the ground, the fork roars over it.
WAVE = {
    'x': {0: 0, .3: -3, .85: -10, 1: 8, 1.36: 8, 1.6: 4, 2: 0},
    'y': {0: 0, .3: 3, .7: -2, .85: -3, 1: 8, 1.12: 6, 1.36: 7, 1.6: 3, 2: 0},
    'lean': {0: 0, .85: -4, 1: 3, 1.36: 3, 2: 0},
    'fx': {0: 0, .3: -6, .85: -18, .9: -17, 1: 74, 1.36: 72, 1.6: 18, 2: 0},
    'fy': {0: 0, .3: 6, .85: -7, .9: -7, 1: 46, 1.12: 40, 1.36: 43, 1.6: 6, 2: 0},
    'fr': {0: 0, .3: 6, .85: -30, .9: -30, 1: 34, 1.12: 26, 1.36: 28, 1.6: 6, 2: 0},
    'fork_jaw': {0: 0, .5: 6, .85: 16, 1: 14, 1.07: 18, 1.12: 12, 1.21: 18, SECOND: 13, 1.36: 17, 1.6: 2, 2: 0},
    'ax': {0: 0, .3: -4, .85: -22, .9: -22, 1: 20, 1.36: 20, 1.6: 6, 2: 0},
    'ay': {0: 0, .3: 6, .85: -26, .9: -26, 1: 38, 1.07: 38, 1.12: 34, 1.21: 37, 1.36: 37, 1.6: 9, 2: 0},
    'ar': {0: 0, .3: 4, .85: -32, .9: -32, 1: 1, 1.36: 1, 1.6: -4, 2: 0},
    'anvil_jaw': {0: 0, .5: 5, .85: 14, .97: 14, 1: -3, 1.12: -1, 1.36: -2, 1.6: 5, 2: 0},
    'horn': {0: 0, .85: 14, 1: -16, 1.12: 10, 1.25: -8, 1.42: 6, 2: 0},
    'horn_far': {0: 0, .85: 10, 1: -12, 1.12: 8, 1.25: -6, 1.5: 4, 2: 0},
    'mane': {0: 0, .85: 7, 1: -12, 1.12: 5, 1.36: -3, 2: 0},
    'crown': {0: 0, .85: 2, 1: -4, 1.12: 2, 2: 0},
    'barb': {0: 0, .85: 14, 1: -14, 1.12: 8, 1.36: -5, 2: 0},
    'barb_1': {0: 0, .85: 16, 1: -16, 1.12: 9, 1.36: -5, 2: 0},
    'tail': {0: 0, .3: -4, .85: 16, 1: -8, 1.12: 4, 1.36: -3, 2: 0},
    'tail_1': {0: 0, .85: 18, 1: 2, 1.12: -12, 1.42: 6, 2: 0},
    'prong': {0: 0, .85: 20, 1: 14, 1.12: -20, 1.42: 10, 2: 0},
}
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
# The heads flinch apart: the slim one whips back, the heavy one ducks.
FLINCH = {
    'x': {0: 0, .12: -9, .25: -7, .45: 1, 1: 0}, 'y': {0: 0, .12: 5, .45: 1, 1: 0}, 'lean': {0: 0, .12: -3, .45: 0, 1: 0},
    'fx': {0: 0, .12: -34, .25: -26, .45: 8, 1: 0}, 'fy': {0: 0, .12: 10, .45: -2, 1: 0}, 'fr': {0: 0, .12: -30, .45: 7, 1: 0},
    'fork_jaw': {0: 0, .12: 16, .45: 3, 1: 0}, 'ax': {0: 0, .12: -20, .25: -16, .45: 4, 1: 0}, 'ay': {0: 0, .12: 14, .45: 0, 1: 0},
    'ar': {0: 0, .12: 14, .45: -4, 1: 0}, 'anvil_jaw': {0: 0, .12: 9, .45: 2, 1: 0}, 'horn': {0: 0, .12: 14, .45: -7, 1: 0},
    'horn_far': {0: 0, .18: 12, .45: -5, 1: 0}, 'mane': {0: 0, .12: 10, .45: -4, 1: 0}, 'crown': {0: 0, .12: 3, 1: 0},
    'barb': {0: 0, .12: 14, .45: -6, 1: 0}, 'barb_1': {0: 0, .18: 16, .45: -6, 1: 0}, 'tail': {0: 0, .12: 14, .45: -5, 1: 0},
    'tail_1': {0: 0, .18: 18, .45: -7, 1: 0}, 'prong': {0: 0, .18: 22, .58: -8, 1: 0},
}
FALL = [0, .07, .15, .22, .3, .37, .45, .52, .6, .7, .8, .9, 1]
# The legs fold, the heavy chin comes to rest on the ground and the slim head drapes over the crown.
DEFEAT = {
    'x': {0: 0, .15: -8, .45: 0, .7: 2, 1: 2}, 'y': {0: 0, .15: 4, .45: 11, .7: 15, 1: 15}, 'lean': {0: 0, .15: -3, .45: 2, .7: 1, 1: 1},
    'fx': {0: 0, .15: -30, .45: 20, .7: 48, 1: 46}, 'fy': {0: 0, .15: 6, .45: 26, .7: 62, 1: 62}, 'fr': {0: 0, .15: -30, .45: 10, .7: 30, 1: 28},
    'fork_jaw': {0: 0, .15: 16, .6: 4, .8: 10, 1: 9}, 'ax': {0: 0, .15: -18, .45: 0, .7: 10, 1: 10}, 'ay': {0: 0, .15: -6, .45: 22, .7: 36, 1: 36},
    'ar': {0: 0, .15: -16, .45: 6, .7: 1, 1: 1}, 'anvil_jaw': {0: 0, .15: 12, .6: 0, .8: -2, 1: -2}, 'horn': {0: 0, .15: 14, .6: -10, 1: -14},
    'horn_far': {0: 0, .15: 12, .6: -8, 1: -10}, 'mane': {0: 0, .15: 10, .6: -8, 1: -5}, 'crown': {0: 0, .15: 3, .7: -3, 1: 0},
    'barb': {0: 0, .15: 14, .6: -10, 1: -8}, 'barb_1': {0: 0, .15: 16, .6: -10, 1: -8}, 'tail': {0: 0, .15: 14, .45: 0, .7: -7, 1: -7},
    'tail_1': {0: 0, .15: 18, .45: -8, .7: -24, 1: -26}, 'prong': {0: 0, .22: 20, .6: -24, 1: -34},
}
# One sway standing and moving. Everything that carries weight keeps one beat, so the legs stay joined.
IDLE = {'y': 1, 'x': .5}
WALK = {'x': 3, 'y': .8, 'lean': 1}
LOOSE = {  # idle, walk, lag. The two necks sway out of step.
    'fork': (1.4, 2.4, .3), 'fork_1': (2, 3, .8), 'fork_2': (2.4, 3.4, 1.3), 'fork_head': (-4, -5, 1.7), 'fork_jaw': (2.5, 3, 2.3),
    'anvil': (1, 1.8, 2.2), 'anvil_1': (1.4, 2.2, 2.7), 'anvil_2': (1.4, 2, 3.1), 'anvil_head': (-3, -4, 3.4), 'anvil_jaw': (2, 3, 4),
    'horn': (2, 4, 2.2), 'horn_far': (2, 4, 2.5), 'mane': (2, 3, 4), 'mane_far': (1.5, 2.5, 4.2), 'crown': (.6, 1, 4.2), 'tusk': (0, 0, 0),
    'barb': (3, 5, .8), 'barb_1': (3, 5, 1.2), 'tail': (4, 7, .6), 'tail_1': (6, 9, 1.2), 'prong': (7, 11, 1.8),
}
NECKS = {'f': ('fork', 'fork_1', 'fork_2', 'fork_head'), 'a': ('anvil', 'anvil_1', 'anvil_2', 'anvil_head')}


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


def reach(pivots, foot, goal):
    """The smallest turns of three neck lengths, in degrees from rest, that carry the head pivot from the chest to goal."""
    bones = [(math.dist(a, b), math.radians(heading(a, b))) for a, b in zip(pivots, pivots[1:])]
    turn = [0.0]*3
    for step in range(400):
        ends = [(n*math.cos(h+t), n*math.sin(h+t)) for (n, h), t in zip(bones, turn)]
        ex, ey = goal[0]-foot[0]-sum(e[0] for e in ends), goal[1]-foot[1]-sum(e[1] for e in ends)
        # Rows of the Jacobian are (-y, x). Solve for the least turn from rest that closes the gap.
        a = sum(e[1]**2 for e in ends)+1e-3
        b = -sum(e[0]*e[1] for e in ends)
        d = sum(e[0]**2 for e in ends)+1e-3
        rx = ex+sum(-e[1]*t for e, t in zip(ends, turn))
        ry = ey+sum(e[0]*t for e, t in zip(ends, turn))
        det = a*d-b*b
        u, v = (d*rx-b*ry)/det, (a*ry-b*rx)/det
        new = [-e[1]*u+e[0]*v for e in ends]
        turn = [t+max(-.2, min(.2, .5*(n-t))) for t, n in zip(turn, new)]
    if math.hypot(ex, ey) > 2:
        raise ValueError(f'neck stops {math.hypot(ex, ey):.1f} short of {goal}')
    return [math.degrees(t) for t in turn]


def joints(rig, legs, v, heads=True):
    """Degrees per joint for one set of channel values."""
    g = lambda k: v.get(k, 0)
    B, out, lean = rig['bones'], {k: g(k) for k in LOOSE}, math.radians(g('lean'))
    hub = B['trunk']

    def carried(p):
        x, y = p[0]-hub[0], p[1]-hub[1]
        return hub[0]+g('x')+x*math.cos(lean)-y*math.sin(lean), hub[1]+g('y')+x*math.sin(lean)+y*math.cos(lean)

    # The legs are short, so a long lunge sinks the body until every foot can stay where it stands.
    v = dict(v)
    while any(math.dist(ankle, carried(hip)) > .985*(math.dist(ankle, knee)+math.dist(knee, hip)) for hip, knee, ankle in legs.values()):
        v['y'] = g('y')+.1
    for k, (hip, knee, ankle) in legs.items():
        shin, thigh = bend(ankle, knee, hip, ankle, carried(hip))
        out['foot_'+k], out['shin_'+k], out['thigh_'+k] = 0, shin, thigh-shin
        if k == 'fore':
            out['trunk'] = g('lean')-thigh
    if heads:
        for side, names in NECKS.items():
            pivots = [B[n] for n in names]
            goal = (pivots[3][0]+g(side+'x'), pivots[3][1]+g(side+'y'))
            world = [g('lean'), *reach(pivots, carried(pivots[0]), goal), g(side+'r')]
            out.update({n: b-a for n, a, b in zip(names, world, world[1:])})
        out['mane_far'] = out['mane']*.7
    return out


def track(rig, legs, channels, at):
    rows = [joints(rig, legs, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, legs):
    bites, wave = (track(rig, legs, act, AT) for act in (BITES, WAVE))
    sway = []
    for channels in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in channels.items()}, False) for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in rig['bones']:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, bites[k][AT.index(1)]]
        rig['prepare'][k] = bites[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'fork_2': .3, 'fork_head': .4, 'anvil_head': .3}},
        'bites': {'rests': 'anvil_head', 'track': {}, 'at': AT, 'turn': bites, 'swell': {}},
        'wave': {'rests': 'trunk', 'track': {}, 'at': AT, 'turn': wave, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(rig, legs, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(rig, legs, DEFEAT, FALL), 'swell': {}},
    }
    # The bar clears the horns. `height` in combat keeps the old size under it.
    rig['points'] = {'body': [3, 2, 219, 189.8], 'bar': [108.8, -10], 'hit': [219, 110], 'core': [104, 110], 'low': [206, 153], 'look': [150, 60]}
