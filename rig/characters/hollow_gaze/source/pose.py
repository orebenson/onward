"""Poses for Hollow Gaze. Every tendril is solved from its pad, so the soles share one level through each move."""
import math

AT = [0, .1, .2, .3, .4, .5, .6, .7, .8, .86, .9, .94, .97, 1, 1.05, 1.1, 1.2, 1.32, 1.46, 1.6, 1.8, 2]
# Squint and coil, then the lids snap open as the pads slam down.
CAST = {
    'shell': {0: 0, .4: -5, .8: -8, 1: 7, 1.1: 6, 1.46: -1.5, 2: 0},
    'diadem': {0: 0, .4: 4, .8: 7, 1: -6, 1.1: 6, 1.46: -2, 2: 0},
    'iris': {0: 0, .4: -5, .8: -4, 1: 2, 1.46: 1, 2: 0},
    'lid': {0: 0, .3: 6, .8: 11, 1: -4, 1.2: -3, 1.46: 5, 2: 0},
    'lid_in': {0: 0, .3: 9, .8: 16, 1: -7, 1.2: -5, 1.46: 9, 2: 0},
    'lid_low': {0: 0, .3: -4, .8: -7, 1: 3, 1.2: 2, 1.46: -3, 2: 0},
    'lid_low_in': {0: 0, .3: -6, .8: -10, 1: 6, 1.2: 4, 1.46: -5, 2: 0},
    'fang': {0: 0, .4: 7, .8: 10, 1: -9, 1.2: -5, 1.6: 3, 2: 0},
    'arm': {0: 0, .4: -12, .8: -18, 1: 20, 1.1: 22, 1.46: 5, 2: 0},
    'hook': {0: 0, .4: -10, .8: -17, 1: 19, 1.1: 24, 1.46: -4, 2: 0},
}
SWELL = {'iris': {0: 1, .8: .92, 1: 1.13, 1.2: 1.1, 1.6: 1, 2: 1}, 'pupil': {0: 1, .8: .74, 1: 1.2, 1.2: 1.12, 1.6: 1, 2: 1}}
SPREAD, LIFT = {0: 0, .4: -2, .8: -3, 1: 5, 1.1: 5.5, 1.46: 2, 2: 0}, {0: 0, .4: -7, .8: -13, .94: -10, 1: 0, 2: 0}
HURT = [0, .12, .25, .45, .7, 1]
FLINCH = {
    'shell': [0, -4, -5, -2, 1, 0], 'diadem': [0, 5, 3, -4, 1, 0], 'iris': [0, -7, -5, 4, 1, 0],
    'lid': [0, 10, 11, 7, 2, 0], 'lid_in': [0, 20, 25, 13, 3, 0], 'lid_low': [0, -6, -7, -4, -1, 0], 'lid_low_in': [0, -13, -16, -8, -2, 0],
    'fang': [0, 8, 9, 3, -1, 0], 'arm': [0, -10, -13, -5, 2, 0], 'hook': [0, -12, -9, 5, 2, 0],
}
FALL = [0, .15, .35, .6, .8, 1]
DEFEAT = {
    'shell': [0, -5, -2, 5, 8, 9], 'diadem': [0, 5, 2, -4, -2, 0], 'iris': [0, -8, -12, -14, -14, -14],
    'lid': [0, -4, 3, 9, 11, 11], 'lid_in': [0, -6, 8, 22, 27, 27], 'lid_low': [0, 3, -2, -6, -8, -8], 'lid_low_in': [0, 5, -5, -14, -18, -18],
    'fang': [0, 6, 2, -8, -14, -16], 'arm': [0, -14, 4, 26, 38, 42], 'hook': [0, -12, 6, 22, 30, 32],
}


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u*u if b == 1 else u*u*(3-2*u))


def solve(t, dx, dy, tilt=0):
    """Turns for root, knee and pad that move the pad by dx, dy and keep its sole level."""
    a, b, c = t[:3]
    p, q = math.dist(a, b), math.dist(b, c)
    x, y = c[0]+dx-a[0], c[1]+dy-a[1]
    d = min(p+q-.01, math.hypot(x, y))
    side = math.copysign(1, (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))
    aim = math.atan2(y, x)-side*math.acos((p*p+d*d-q*q)/(2*p*d))
    ex, ey = p*math.cos(aim), p*math.sin(aim)
    root = math.degrees(aim-math.atan2(b[1]-a[1], b[0]-a[0]))
    low = math.degrees(math.atan2(y-ey, x-ex)-math.atan2(c[1]-b[1], c[0]-b[0]))
    return root, low-root, tilt-low


def write(rig, tendrils):
    r = lambda n: round(n, 2)+0
    cast = {k: [r(ease(v, t)) for t in AT] for k, v in CAST.items()}
    hurt, dead, idle, lag = dict(FLINCH), dict(DEFEAT), {}, {}
    for n, (name, t) in enumerate(tendrils.items()):
        d, key = t[3], [name, name+'_1', name+'_2']
        moves = [(cast, [solve(t, d*ease(SPREAD, q), ease(LIFT, q)) for q in AT]),
                 (hurt, [solve(t, d*x, y) for x, y in ((0, 0), (2, -4), (3, -6), (1, -2), (0, 0), (0, 0))]),
                 (dead, [solve(t, -d*x, y, d*tilt) for x, y, tilt in ((0, 0, 0), (-3, -3, 0), (0, -4, -4), (3, -9, -12), (5, -12, -20), (5, -13, -22))])]
        for out, poses in moves:
            for k, turns in zip(key, zip(*poses)):
                out[k] = [r(v) for v in turns]
        sway = [[(p-m)/2 for p, m in zip(solve(t, x, 0), solve(t, -x, 0))] for x in (1.8, 2.6)]
        for i, k in enumerate(key):
            idle[k], lag[k] = [round(s[i], 3) for s in sway], .3*n
    idle.update(shell=[.9, 1.6], diadem=[1.5, 2.5], iris=[1.5, 2], lid=[1.4, 1.6], lid_in=[2.4, 2.8], lid_low=[-1, -1.2], lid_low_in=[-1.8, -2],
                fang=[-2.2, -3.5], arm=[2, 3.5], hook=[2.6, 4.5])
    lag.update(diadem=.7, iris=1.1, lid=.4, lid_in=.4, lid_low=.4, lid_low_in=.4, arm=.5, hook=1.1, fang=.6)
    peak, hit = AT.index(.8), AT.index(1)
    for k in rig['bones']:
        track = cast.get(k)
        rig['motion'][k] = [*idle.get(k, [0, 0]), track[hit] if track else 0]
        if track:
            rig['prepare'][k] = track[peak]
    rig['acts'] = {
        'idle': {'lag': lag, 'breath': {'iris': .015, 'pupil': .06}, 'track': {'iris': .4}},
        'cast': {'rests': 'iris', 'track': {'iris': .3}, 'at': AT, 'turn': cast, 'swell': {k: [r(ease(v, t)) for t in AT] for k, v in SWELL.items()}},
        'stagger': {'at': HURT, 'turn': hurt, 'swell': {'pupil': [1, .6, .65, .9, 1, 1]}},
        'defeat': {'at': FALL, 'turn': dead, 'swell': {'pupil': [1, 1.3, 1.1, .7, .5, .5]}},
    }
    # The hook leads the light attack. The mantle only slides, so the pads stay level.
    rig['light'] = {
        'name': 'HOOK',
        'wind': {'keel': [0, -4, 0], 'shell': [-5, -2, -3], 'arm': [-22, 0, 0], 'hook': [-34, 0, 0], 'lid': [5, 0, 0], 'lid_in': [8, 0, 0], 'fang': [8, 0, 0]},
        'hit': {'keel': [0, 8, 0], 'shell': [6, 4, 3], 'arm': [34, 0, 0], 'hook': [48, 0, 0], 'lid': [-3, 0, 0], 'lid_in': [-5, 0, 0], 'fang': [-6, 0, 0]},
    }
    # Size, reach and the health bar keep the values the fight was tuned with.
    rig['points'] = {'body': [10.2, 7.2, 205.2, 187.8], 'bar': [107.7, 7.2], 'hit': [205.2, 97.5], 'core': [107.7, 97.5],
                     'low': [176.2, 173.8], 'look': [133, 80]}
