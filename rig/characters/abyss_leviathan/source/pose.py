"""Poses for Abyss Leviathan. The tail pad and the chest are both roots and never turn, so their flat undersides stay planted.
The arch between them is solved as a linkage: its first length leans and the other two follow to keep it seated in the chest."""
import math

AT = [0, .1, .2, .3, .4, .5, .6, .7, .78, .85, .9, .94, .97, 1, 1.03, 1.07, 1.12, 1.18, 1.24, 1.3, 1.4, 1.5, 1.6, 1.75, 1.88, 2]
# The arch hauls back, the neck coils, the gills flare, the jaws unhinge and both fins lift. Then the arch heaves forward, the
# neck whips out, the jaws slam and the fins beat down on the same frame. A second, shorter snap follows.
SNAP = {
    'arch': {0: 0, .3: -4, .5: -2, .85: -11, .94: -9, 1: 11, 1.12: 12, 1.24: 5, 1.4: 8, 1.6: 2, 2: 0},
    'neck': {0: 0, .3: -8, .5: -6, .85: -23, .92: -22, 1: 56, 1.07: 57, 1.24: 20, 1.4: 46, 1.6: 10, 2: 0},
    'head': {0: 0, .3: 3, .5: 1, .85: 6, .92: 3, 1: -28, 1.07: -29, 1.24: -16, 1.4: -23, 1.6: -5, 2: 0},
    'jaw': {0: 0, .2: -6, .4: 4, .7: 14, .85: 21, .97: 24, 1: -9, 1.07: -12, 1.24: 12, 1.36: 13, 1.4: -9, 1.6: 3, 2: 0},
    'barbel': {0: 0, .3: 12, .5: -8, .85: 14, 1: 48, 1.07: 56, 1.24: 4, 1.4: 40, 1.6: -14, 1.8: 6, 2: 0},
    'gill': {0: 0, .3: 6, .5: 2, .85: 17, .94: 19, 1: -5, 1.07: -13, 1.24: 6, 1.4: -8, 1.6: 3, 2: 0},
    'gill_1': {0: 0, .3: 2, .85: 4, 1: -3, 1.07: -9, 1.24: 3, 1.4: -6, 1.6: 2, 2: 0},
    'gill_2': {0: 0, .3: -4, .85: -11, .94: -12, 1: 5, 1.07: 9, 1.24: -5, 1.4: 5, 1.6: -2, 2: 0},
    'gill_far': {0: 0, .3: 7, .85: 22, .94: 24, 1: -8, 1.07: -18, 1.24: 6, 1.4: -10, 1.6: 4, 2: 0},
    'fin': {0: 0, .2: 12, .4: 4, .85: 56, .92: 58, 1: 0, 1.07: -4, 1.3: 20, 1.45: 0, 1.7: 5, 2: 0},
    'fin_far': {0: 0, .2: -10, .4: -3, .85: -52, .92: -54, 1: 0, 1.07: 3, 1.3: -18, 1.45: 0, 1.7: -4, 2: 0},
    'crest': {0: 0, .3: 5, .85: 11, 1: -7, 1.12: -11, 1.3: 6, 1.5: -5, 2: 0},
    'crest_1': {0: 0, .3: 4, .85: 9, 1: -9, 1.12: -13, 1.3: 5, 1.5: -5, 2: 0},
    'fluke': {0: 0, .2: 9, .4: -6, .85: 24, 1: -7, 1.12: -10, 1.3: 12, 1.6: -6, 1.8: 4, 2: 0},
}
HURT = [0, .06, .12, .18, .25, .35, .45, .58, .7, .85, 1]
FLINCH = {'arch': {0: 0, .12: -11, .45: 4, 1: 0}, 'neck': {0: 0, .12: -19, .25: -14, .45: 5, 1: 0}, 'head': {0: 0, .12: -13, .45: 6, 1: 0},
          'jaw': {0: 0, .12: 17, .45: 2, 1: 0}, 'barbel': {0: 0, .12: 26, .35: -20, .7: 10, 1: 0}, 'gill': {0: 0, .12: 20, .45: -8, 1: 0},
          'gill_1': {0: 0, .12: 7, .45: -4, 1: 0}, 'gill_2': {0: 0, .12: -13, .45: 5, 1: 0}, 'gill_far': {0: 0, .12: 24, .45: -10, 1: 0},
          'fin': {0: 0, .12: 34, .45: -3, 1: 0}, 'fin_far': {0: 0, .12: -30, .45: 3, 1: 0}, 'crest': {0: 0, .12: 12, .45: -6, 1: 0},
          'crest_1': {0: 0, .12: 12, .45: -6, 1: 0}, 'fluke': {0: 0, .12: 24, .45: -8, 1: 0}}
# The neck gives way, the chin comes to rest on the ground and every fin folds.
FALL = [0, .07, .15, .22, .3, .37, .45, .52, .6, .7, .8, .9, 1]
DEFEAT = {'arch': {0: 0, .15: -10, .5: 8, .7: 14, 1: 13}, 'neck': {0: 0, .15: -18, .35: -4, .7: 86, .8: 82, 1: 84},
          'head': {0: 0, .15: -12, .45: -16, .7: -68, 1: -67}, 'jaw': {0: 0, .15: 18, .5: 6, .7: -8, 1: -7},
          'barbel': {0: 0, .15: 24, .4: -30, .7: -76, 1: -74}, 'gill': {0: 0, .15: 20, .7: -20, 1: -18}, 'gill_1': {0: 0, .15: 6, .7: -12, 1: -11},
          'gill_2': {0: 0, .15: -12, .7: -6, 1: -5}, 'gill_far': {0: 0, .15: 24, .7: -30, 1: -28}, 'fin': {0: 0, .15: 34, .5: 4, .7: -4, 1: -3},
          'fin_far': {0: 0, .15: -30, .5: 0, .7: 4, 1: 3}, 'crest': {0: 0, .15: 12, .7: -16, 1: -14}, 'crest_1': {0: 0, .15: 12, .7: -18, 1: -16},
          'fluke': {0: 0, .15: 24, .6: -8, 1: -9}}
# Sway standing, moving and how late it follows. The three lengths of the arch share one beat, so it stays seated.
ARCH = (2.4, 4.5)
SWAY = {'neck': (2, 3.4, .5), 'head': (-1.8, -3, 1), 'jaw': (3, 4, 1.4), 'barbel': (7, 11, 2.1), 'gill': (4, 6, 1.2), 'gill_1': (2.4, 4, 1.6),
        'gill_2': (-3, -5, 2), 'gill_far': (5, 7, 1.4), 'fin': (2, 3, .6), 'fin_far': (-1.6, -2.4, .9), 'crest': (3, 5, .7), 'crest_1': (3, 5, 1.2),
        'fluke': (5, 8, -.5)}


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u*u if b == 1 and k[-1] == 2 else u*u*(3-2*u))


def linkage(line, lean):
    """How far each length of the arch turns when the first leans, with both ends of the arch fixed."""
    a, b, c, end = line
    r = math.radians(lean)
    x, y = b[0]-a[0], b[1]-a[1]
    b2 = (a[0]+x*math.cos(r)-y*math.sin(r), a[1]+x*math.sin(r)+y*math.cos(r))
    p, q, d = math.dist(b, c), math.dist(c, end), math.dist(b2, end)
    way = lambda s, t: math.atan2(t[1]-s[1], t[0]-s[0])
    first = way(b2, end)-math.acos((p*p+d*d-q*q)/(2*p*d))  # the crown stays above the line between its ends
    crown = (b2[0]+p*math.cos(first), b2[1]+p*math.sin(first))
    one, two = math.degrees(first-way(b, c)), math.degrees(way(crown, end)-way(c, end))
    return {'hump': lean, 'hump_1': one-lean, 'hump_2': two-one}


def joints(line, v):
    return {'pad': 0, 'chest': 0, **linkage(line, v.get('arch', 0)), **{k: v.get(k, 0) for k in SWAY}}


def track(line, channels, at):
    rows = [joints(line, {k: ease(v, t) for k, v in channels.items()}) for t in at]
    return {k: [round(r[k], 2)+0 for r in rows] for k in rows[0]}


def write(rig, line):
    snap = track(line, SNAP, AT)
    sway = []
    for lean in ARCH:
        a, b = linkage(line, lean), linkage(line, -lean)
        sway.append({k: round((a[k]-b[k])/2, 2) for k in a})
    for k in rig['bones']:
        idle, walk, _ = SWAY.get(k, (sway[0].get(k, 0), sway[1].get(k, 0), 0))
        rig['motion'][k] = [idle, walk, snap[k][AT.index(1)]]
        rig['prepare'][k] = snap[k][AT.index(.85)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in SWAY.items()}, 'breath': {}, 'track': {'head': .25}},
        'snap': {'rests': 'head', 'track': {}, 'at': AT, 'turn': snap, 'swell': {}},
        'stagger': {'at': HURT, 'turn': track(line, FLINCH, HURT), 'swell': {}},
        'defeat': {'at': FALL, 'turn': track(line, DEFEAT, FALL), 'swell': {}},
    }
    # The jaws reach further than the old claw. The stance moves out with them, so the hero stands under the snout. The bar clears the gills.
    rig['points'] = {'body': [-10, 4, 213, 189.8], 'bar': [112, 0], 'hit': [213, 92], 'core': [116, 110],
                     'low': [206, 158], 'look': [172, 64]}
