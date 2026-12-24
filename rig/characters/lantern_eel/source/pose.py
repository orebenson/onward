"""Poses for Lantern Eel. The belly never turns, so its flat underside stays planted while the spine strikes from it.
solve() hangs the lantern where a pose needs it, so redrawing the neck cannot move the contact."""
import math

AT = [0, .15, .3, .45, .6, .68, .76, .84, .9, .95, 1, 1.06, 1.14, 1.25, 1.4, 1.6, 1.8, 2]
ROD = ('stalk', 'stalk_1', 'stalk_2', 'lantern')
TIP = (194, 64)  # end of the middle filament
STRIKE = (190, 184)
# The spine gathers from the bend up and the lantern lifts. It flashes at .6, the light runs down the stalk and into
# the gills, and the neck then unrolls and throws the lantern down.
PULSE = {
    'loop': {0: 0, .45: -1, .9: -1.6, 1: 1.2, 1.14: 1.4, 1.6: -.4, 2: 0},
    'neck': {0: 0, .15: 2, .6: -8, .9: -11, 1: 16, 1.14: 18, 1.4: 9, 1.8: -2, 2: 0},
    'neck_1': {0: 0, .15: 1, .6: -6, .9: -9, 1: 11, 1.14: 13, 1.4: 7, 1.8: -2, 2: 0},
    'neck_2': {0: 0, .15: 1, .6: 5, .9: 8, 1: 2, 1.14: 3, 1.4: 2, 2: 0},
    'head': {0: 0, .15: 2, .6: 4, .9: 7, 1: -13, 1.14: -13, 1.4: -7, 1.8: 2, 2: 0},
    'jaw': {0: 0, .15: -5, .6: 3, .9: 13, 1: 9, 1.14: -4, 1.4: -7, 1.8: 1, 2: 0},
    'stalk': {0: 0, .3: -4, .6: -8, .9: -10},
    'stalk_1': {0: 0, .3: -3, .6: -4, .9: -7},
    'stalk_2': {0: 0, .3: 4, .6: -4, .9: -8},
    'lantern': {0: 0, .15: 6, .3: 2, .45: 12, .6: 14, .76: 18, .9: 22},
    'sail': {0: 0, .3: -4, .6: 6, .9: 10, 1: -4, 1.14: -12, 1.4: -7, 1.8: 2, 2: 0},
    'sail_1': {0: 0, .3: -3, .6: 5, .9: 7, 1: -3, 1.14: -9, 1.4: -6, 1.8: 2, 2: 0},
    'sail_2': {0: 0, .3: -1, .6: 3, .9: 4, 1: -2, 1.14: -6, 1.4: -4, 1.8: 1, 2: 0},
    'sail_3': {0: 0, .3: 1, .6: 1, .9: 1, 1: -1, 1.14: -4, 1.4: -3, 2: 0},
    'sail_4': {0: 0, .3: 3, .6: -2, .9: -3, 1: 1, 1.14: -3, 1.4: -2, 2: 0},
    'sail_5': {0: 0, .3: 5, .6: -4, .9: -6, 1: 3, 1.14: -4, 1.4: -3, 2: 0},
    'paddle': {0: 0, .3: 5, .6: -5, .9: -9, 1: 8, 1.14: 12, 1.4: 4, 2: 0},
    'paddle_1': {0: 0, .3: 3, .6: -4, .9: -7, 1: 4, 1.14: 7, 1.4: 3, 2: 0},
    'paddle_2': {0: 0, .3: 0, .6: -4, .9: -7, 1: 1, 1.14: 3, 1.4: 1, 2: 0},
    'tail': {0: 0, .45: -3, .9: -5, 1: 3, 1.14: 5, 1.6: -2, 2: 0},
    'tail_1': {0: 0, .45: -4, .9: -8, 1: 2, 1.14: 9, 1.6: -4, 2: 0},
    'tail_2': {0: 0, .45: -5, .9: -9, 1: -3, 1.14: 11, 1.6: -5, 2: 0},
    'fan': {0: 0, .45: 5, .9: -8, 1: -4, 1.14: 9, 1.6: -4, 2: 0},
    'fan_1': {0: 0, .45: 2, .9: -3, 1: -2, 1.14: 5, 1.6: -2, 2: 0},
    'fan_2': {0: 0, .45: -3, .9: 5, 1: 2, 1.14: -4, 1.6: 2, 2: 0},
}
# Every lamp but the lantern goes dark, then each swells as the light reaches it. All burst together on the pulse.
LIGHT = {
    'lamp': {0: 1, .3: .75, .6: 1.24, .76: .8, .9: .6, 1: 1.24, 1.14: .7, 1.6: .6, 2: 1},
    'bead_1': {0: 1, .3: .45, .6: .45, .68: 1.35, .84: .55, .95: .55, 1: 1.2, 1.25: .5, 2: 1},
    'bead': {0: 1, .3: .45, .6: .45, .68: .6, .76: 1.35, .9: .55, 1: 1.2, 1.25: .5, 2: 1},
    'gill_2': {0: 1, .3: .35, .68: .35, .84: 1.22, 1: 1.25, 1.25: .4, 1.6: .5, 2: 1},
    'gill_1': {0: 1, .3: .35, .76: .35, .9: 1.22, 1: 1.25, 1.25: .4, 1.6: .5, 2: 1},
    'gill': {0: 1, .3: .35, .84: .35, .95: 1.22, 1: 1.25, 1.25: .4, 1.6: .5, 2: 1},
}
HURT = [0, .12, .25, .45, .7, 1]
FLINCH = {
    'loop': [0, -1, -.8, 0, .4, 0], 'neck': [0, -8, -10, -4, 1, 0], 'neck_1': [0, -7, -9, -3, 2, 0], 'neck_2': [0, 5, 3, -2, 1, 0],
    'head': [0, -10, -6, 3, 2, 0], 'jaw': [0, 13, 11, 4, 1, 0], 'stalk': [0, 12, -10, -7, 3, 0], 'stalk_1': [0, 14, -8, -9, 4, 0],
    'stalk_2': [0, 12, -4, -10, 4, 0], 'lantern': [0, 20, 6, -18, 8, 0], 'sail': [0, 9, 11, 4, -2, 0], 'sail_1': [0, 6, 8, 3, -2, 0],
    'sail_2': [0, 3, 4, 2, -1, 0], 'sail_4': [0, -4, -5, -1, 1, 0], 'sail_5': [0, -7, -9, -3, 1, 0], 'paddle': [0, -9, -7, 3, 1, 0],
    'paddle_1': [0, -6, -5, 2, 1, 0], 'paddle_2': [0, -4, -3, 1, 0, 0], 'tail': [0, -4, -6, -2, 1, 0], 'tail_1': [0, -6, -5, 1, 2, 0],
    'tail_2': [0, -8, -3, 4, 2, 0], 'fan': [0, -8, -2, 5, 2, 0], 'fan_2': [0, 6, 3, -3, 0, 0],
}
FALL = [0, .15, .35, .6, .8, 1]
DEFEAT = {
    'loop': [0, -1, 0, .8, 1, 1], 'neck': [0, -9, -3, 17, 25, 26], 'neck_1': [0, -8, 0, 12, 16, 16], 'neck_2': [0, 4, 4, 2, 2, 2],
    'head': [0, -10, -12, -12, -15, -16], 'jaw': [0, 14, 12, 2, -6, -8],
    'sail': [0, -6, 2, 14, 19, 20], 'sail_1': [0, -4, 1, 9, 12, 13], 'sail_2': [0, -2, 0, 3, 5, 5], 'sail_3': [0, 1, -1, -3, -4, -4],
    'sail_4': [0, 3, -3, -9, -12, -12], 'sail_5': [0, 5, -5, -15, -19, -20], 'paddle': [0, -8, -2, 6, 8, 8], 'paddle_1': [0, -5, 1, 8, 10, 10],
    'paddle_2': [0, -3, 4, 14, 17, 18], 'tail': [0, -4, -3, -8, -11, -12], 'tail_1': [0, -6, -5, -14, -19, -20], 'tail_2': [0, -8, -6, -18, -25, -26],
    'fan': [0, -8, 2, -10, -14, -15], 'fan_2': [0, 5, 2, 8, 10, 10],
}
# Degrees of sway standing and moving, then how late each joint follows. The wave climbs from the bend to the lantern.
SWAY = {
    'loop': (.5, .8, 0), 'neck': (1.6, 2.6, .2), 'neck_1': (-1.8, -3, .7), 'neck_2': (1.4, 2.4, 1.2), 'head': (-1.6, -2.6, 1.6), 'jaw': (2, 3, 2),
    'stalk': (2, 3, 1.8), 'stalk_1': (2.4, 3.6, 2.3), 'stalk_2': (2.8, 4.2, 2.8), 'lantern': (-5, -8, 3.2),
    'sail': (-2.4, -3.8, .8), 'sail_1': (-1.8, -3, 1), 'sail_2': (-1, -1.8, 1.2), 'sail_3': (.6, 1, 1.4), 'sail_4': (1.4, 2.2, 1.6), 'sail_5': (2, 3, 1.8),
    'paddle': (3, 5, .6), 'paddle_1': (2, 3.4, .9), 'paddle_2': (1, 1.8, 1.2),
    'tail': (2, 3, .3), 'tail_1': (2.6, 4, .9), 'tail_2': (3, 4.6, 1.5), 'fan': (4, 6, 2), 'fan_1': (2, 3, 2), 'fan_2': (-3, -5, 2),
}


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u*u if b == 1 else u*u*(3-2*u))


def point(rig, bone, p, turn):
    x, y = p
    while bone:
        a, (u, v) = math.radians(turn.get(bone, 0)), rig['bones'][bone]
        x, y, bone = u+(x-u)*math.cos(a)-(y-v)*math.sin(a), v+(x-u)*math.sin(a)+(y-v)*math.cos(a), rig['parents'].get(bone)
    return x, y


def solve(rig, turn, target, tilt=0):
    """Rod angles that put the hanging filament on target with the lantern at tilt. The first rod length bends least."""
    base = sum(turn.get(k, 0) for k in ('loop', 'neck', 'neck_1', 'neck_2', 'head'))
    best = None
    for tenth in range(-900, 1500):
        a = tenth/10
        # Two lengths left to reach the lantern joint: plain two-bone reach.
        t = {**turn, 'stalk': a}
        lx, ly = rig['bones']['lantern']
        dx, dy = TIP[0]-lx, TIP[1]-ly
        r = math.radians(tilt)
        gx, gy = target[0]-dx*math.cos(r)+dy*math.sin(r), target[1]-dx*math.sin(r)-dy*math.cos(r)
        sx, sy = point(rig, 'stalk', rig['bones']['stalk_1'], t)
        A, B, C = rig['bones']['stalk_1'], rig['bones']['stalk_2'], rig['bones']['lantern']
        m, n, d = math.dist(A, B), math.dist(B, C), math.dist((sx, sy), (gx, gy))
        if not abs(m-n) < d < m+n:
            continue
        aim, bend = math.atan2(gy-sy, gx-sx), math.acos((m*m+d*d-n*n)/(2*m*d))
        for sign in (-1, 1):  # both bends of the elbow
            one = aim+sign*bend
            ex, ey = sx+m*math.cos(one), sy+m*math.sin(one)
            two = math.atan2(gy-ey, gx-ex)
            wrap = lambda q: (q+180) % 360-180
            b = wrap(math.degrees(one-math.atan2(B[1]-A[1], B[0]-A[0]))-base-a)
            c = wrap(math.degrees(two-math.atan2(C[1]-B[1], C[0]-B[0]))-base-a-b)
            e = tilt-base-a-b-c
            cost = max(abs(a)*.9, abs(b), abs(c), abs(e))
            if best is None or cost < best[0]:
                best = cost, dict(zip(ROD, (a, b, c, e)))
    return best[1]


def write(rig):
    hit = solve(rig, {k: v[1] for k, v in PULSE.items() if 1 in v}, STRIKE)
    down = solve(rig, {k: v[-1] for k, v in DEFEAT.items()}, (203, 184), -8)
    pulse = {k: dict(v) for k, v in PULSE.items()}
    for k in ROD:
        lash = {'lantern': 10}.get(k, 0)
        pulse[k].update({1: hit[k], 1.06: hit[k], 1.14: hit[k]*.92+lash, 1.4: hit[k]*.4-lash, 1.6: -3, 1.8: 3 if k == 'lantern' else 1, 2: 0})
    turn = {k: [round(ease(v, t), 2)+0 for t in AT] for k, v in pulse.items()}
    fall = {**DEFEAT, **{k: [0, -10, 0, *(round(down[k]*q, 2) for q in (.6, .97, 1))] for k in ROD}}
    for k, (idle, walk, _) in SWAY.items():
        rig['motion'][k] = [idle, walk, turn[k][AT.index(1)]]
        rig['prepare'][k] = turn[k][AT.index(.9)]
    out = {k: [1, 1.2, .8, .5, .3, .3] for k in LIGHT}
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in SWAY.items() if v[2]}, 'breath': {'lamp': .07, 'bead_1': .06, 'bead': .06, 'gill_2': .07, 'gill_1': .07, 'gill': .07},
                 'track': {'head': .2}},
        'pulse': {'rests': 'head', 'track': {'head': 0}, 'at': AT, 'turn': turn, 'swell': {k: [round(ease(v, t), 3) for t in AT] for k, v in LIGHT.items()}},
        'stagger': {'at': HURT, 'turn': FLINCH, 'swell': {k: [1, .4, 1.1, .5, 1.1, 1] for k in LIGHT}},
        'defeat': {'at': FALL, 'turn': fall, 'swell': out},
    }
    rig['acts']['idle']['lag'].update(bead_1=.5, bead=1, gill_2=1.6, gill_1=2, gill=2.4)
    # Reach, hurtbox, and hit centre keep the values the fight was tuned with. The bar clears the raised rod.
    rig['points'] = {'body': [4.2, -5, 216, 188.8], 'bar': [110.1, -28], 'hit': [155, 178], 'core': [110.1, 91.9], 'strike': list(STRIKE), 'look': [137, 51]}
