"""Poses for Siege Tortoise. The shell is placed first, by a hidden two-link arm, and everything hangs from it. While a foot
carries weight its leg is solved back to the same spot on the ground. For the roll the shell sits down, draws its limbs in and
turns once about its middle, with its lowest corner always on the ground."""
import math
from pathlib import Path

from PIL import Image

# The roll starts with a whole turn in hand and spends it, so every joint ends at rest. The jump is unseen, 360 degrees apart.
JUMP = (.42, .420001)
AT = [0, .05, .1, .125, .15, .175, .2, .22, .25, .3, .35, .4, *JUMP, *(round(.45+.025*i, 3) for i in range(22)), 1, 1.03, 1.06, 1.1, 1.15, 1.2, 1.25, 1.3,
      1.36, 1.42, 1.45, 1.48, 1.54, 1.6, 1.66, 1.72, 1.8, 1.9, 2]
ROLL = {
    'x': {0: 0, .2: -4, .42: -16, .7: -8, 1: 26, 1.1: 27, 1.3: 14, 1.44: 3, 2: 0},
    'sit': {0: 0, .08: -.1, .22: 1, 1.44: 1, 1.74: 0, 2: 0},  # 0 stands on its feet, 1 rests on the ground
    'lean': {0: 0, .1: -2, .22: 0, .28: 0, .4: -17, .42: -17, 1: 383, 1.04: 383, 1.17: 352, 1.27: 362, 1.34: 360, 2: 360},
    'near': {0: 0, .2: 0, .33: 1, 1.28: 1, 1.42: 0, 2: 0},  # 0 plants the foot, 1 draws it into the shell
    'far': {0: 0, .2: 0, .3: 1, 1.3: 1, 1.42: 0, 2: 0},
    'pull': {0: 0, .08: -.03, .26: 1, 1.44: 1, 1.66: -.04, 1.8: .02, 2: 0},
    'head': {0: 0, .08: -8, .26: 0, 1.44: 0, 1.6: 9, 1.7: -9, 1.8: 6, 1.9: -2, 2: 0},
    'jaw': {0: 0, .08: 12, .18: 0, 1.5: 0, 1.64: 15, 1.76: 3, 1.84: 8, 2: 0},
    'tail': {0: 0, .08: .12, .22: 1, 1.46: 1, 1.72: .05, 2: 0},
}
HURT = [0, .12, .25, .45, .7, 1]
FLINCH = {'x': [0, -8, -6, -2, 1, 0], 'y': [0, 6, 5, 2, 0, 0], 'lean': [0, -4, -3, 0, 0, 0], 'pull': [0, .34, .28, .1, -.02, 0],
          'head': [0, -8, -4, 5, -2, 0], 'jaw': [0, 14, 10, 3, 0, 0], 'tail': [0, .14, .06, .1, -.01, 0]}
# The knees give way, the floor of the shell meets the ground and the neck slides out until the chin lies in front of it.
FALL = [0, .04, .08, .115, .15, .185, .22, .26, .3, .34, .38, .45, .52, .6, .7, .8, 1]
DEFEAT = {'x': {0: 0, .15: -6, .45: -1, 1: 0}, 'sit': {0: 0, .15: .3, .5: 1, 1: 1}, 'lean': {0: 0, .15: -5, .38: 3, .5: 0, 1: 0},
          'pull': {0: 0, .15: .3, .4: 0, 1: 0}, 'drop': {0: 0, .15: 0, .55: 1, .7: .92, .8: 1, 1: 1},
          'head': {0: 0, .15: -14, .55: 7, .7: 3, .8: 5, 1: 5}, 'jaw': {0: 0, .15: 16, .5: 2, .7: 7, 1: 5}, 'tail': {0: 0, .15: .16, .5: .22, .7: .19, 1: .2}}
IDLE = {'y': 1.1, 'x': .4}
WALK = {'x': 3, 'y': .8, 'lean': 1.2}
LOOSE = {'head': (1.6, 3.5, .7), 'jaw': (2, 3, 1), 'neck_1': (.8, 1.6, .3), 'neck_2': (1, 2, .5), 'tail': (6, 10, .9)}

GROUND = 188
TUCK = {'hind': (60, 110, 20), 'back': (84, 110, 0), 'fore': (122, 110, 0), 'front': (138, 107, -20)}  # ankle and foot angle


def rim(rig):
    """The outline of the closed shell about its middle, read from the drawn parts."""
    spots, folder = [], Path(__file__).resolve().parents[1]/'parts'
    for name in ('shell', 'carapace'):
        alpha, (ax, ay) = Image.open(folder/(name+'.png')).getchannel('A'), rig['parts'][name]['anchor']
        for row in range(alpha.height):
            box = alpha.crop((0, row, alpha.width, row+1)).point(lambda a: 255*(a > 128)).getbbox()
            if box:
                spots += [(x/4-ax, (row+1)/4-ay) for x in (box[0], box[2])]
    return spots


def ease(keys, t):
    k = sorted(keys)
    for a, b in zip(k, k[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            return keys[a]+(keys[b]-keys[a])*(u if b-a > .5 and b == 1 else u*u*(3-2*u))
    return keys[k[-1]]


def heading(a, b):
    return math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))


def bend(a, mid, b, b2):
    """How far both lengths of a limb turn when its end moves from b to b2, keeping the drawn bend."""
    p, q, d = math.dist(a, mid), math.dist(mid, b), math.dist(a, b2)
    if not abs(p-q) < d < p+q:
        raise ValueError(f'limb cannot span {d:.1f} with {p:.1f} and {q:.1f}')
    side = 1 if (mid[0]-a[0])*(b[1]-a[1])-(mid[1]-a[1])*(b[0]-a[0]) > 0 else -1
    first = heading(a, b2)-side*math.degrees(math.acos((p*p+d*d-q*q)/(2*p*d)))
    knee = (a[0]+p*math.cos(math.radians(first)), a[1]+p*math.sin(math.radians(first)))
    wrap = lambda n: (n+180) % 360-180
    return wrap(first-heading(a, mid)), wrap(heading(knee, b2)-heading(mid, b))


def turned(p, deg):
    r = math.radians(deg)
    return p[0]*math.cos(r)-p[1]*math.sin(r), p[0]*math.sin(r)+p[1]*math.cos(r)


def joints(rig, legs, v):
    """Degrees and size per joint for one set of channel values."""
    g = lambda k: v.get(k, 0)
    B, lean = rig['bones'], g('lean')
    hub, out, size = B['shell'], {}, {}
    floor = GROUND-hub[1]-max(turned(p, lean)[1] for p in rig['rim'])
    at = hub[0]+g('x'), hub[1]+g('y')+g('sit')*floor
    axle, crank = bend(B['axle'], B['crank'], hub, at)
    out.update(axle=axle, crank=crank-axle, shell=lean-crank, carapace=0)
    size['axle'] = size['crank'] = 1-min(1, max(0, g('near'), g('far')))

    def inside(p):  # a spot on the ground as the shell sees it
        x, y = turned((p[0]-at[0], p[1]-at[1]), -lean)
        return hub[0]+x, hub[1]+y

    for k, (hip, knee, ankle) in legs.items():
        t = g('near' if k in ('hind', 'fore') else 'far')
        (u, w, foot), over = TUCK[k], 360 if k in ('hind', 'back') else -360
        # The leg folds by its angles, with the knee going up over the hip: below it there is no room above the ground.
        thigh, shin = bend(hip, knee, ankle, (u, w))
        thigh, shin = thigh % over, (shin-thigh+180) % 360-180
        if t < 1:
            a, b = bend(hip, knee, ankle, inside(ankle))
            thigh, shin = a+(thigh-a)*t, (b-a)*(1-t)+shin*t
        out['thigh_'+k], out['shin_'+k] = thigh, shin
        out['foot_'+k] = (foot if t == 1 else -((lean+180) % 360-180)*(1-t)+foot*t)-thigh-shin
        size['thigh_'+k] = size['shin_'+k] = size['foot_'+k] = 1-.25*t-.9*t*(1-t)  # slim while the knee swings through
    base, elbow, skull = B['neck_1'], B['neck_2'], B['head']
    p, drop = g('pull'), g('drop')
    end = skull[0]+(115-skull[0])*p+4*drop, skull[1]+(115-skull[1])*p-11*math.sin(math.pi*max(0, p))+14*drop
    first, second = bend(base, elbow, skull, end)
    out.update(neck_1=first, neck_2=second-first, head=g('head')-second, jaw=g('jaw'), tail=175*g('tail'))
    q = min(1, max(0, p))
    size.update(neck_1=1-.35*q, neck_2=1-.35*q-.2*drop, head=1-.12*q, jaw=1-.12*q, tail=1-.3*min(1, max(0, g('tail'))))
    return out, size


def track(rig, legs, channels, n):
    rows = [joints(rig, legs, {k: v[i] for k, v in channels.items()}) for i in range(n)]
    turn, swell = ({k: [round(r[j][k], 2)+0 for r in rows] for k in rows[0][j]} for j in (0, 1))
    return {'turn': turn, 'swell': {k: v for k, v in swell.items() if set(v) != {1}}}


def sampled(channels, at):
    return {k: [ease(v, t) for t in at] for k, v in channels.items()}


def write(rig, legs):
    rig['rim'] = rim(rig)
    channels = sampled(ROLL, AT)
    channels['lean'] = [n-360 if t > JUMP[0] else n for t, n in zip(AT, channels['lean'])]
    roll = track(rig, legs, channels, len(AT))
    sway = []
    for c in (IDLE, WALK):
        a, b = (joints(rig, legs, {k: s*v for k, v in c.items()})[0] for s in (1, -1))
        sway.append({k: round((a[k]-b[k])/2, 2)+0 for k in a})
    for k in rig['bones']:
        idle, walk, _ = LOOSE.get(k, (sway[0][k], sway[1][k], 0))
        rig['motion'][k] = [idle, walk, roll['turn'][k][AT.index(1)]]
        rig['prepare'][k] = roll['turn'][k][AT.index(.4)]
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in LOOSE.items()}, 'breath': {}, 'track': {'head': .3}},
        'roll': {'rests': 'head', 'track': {}, 'at': AT, **roll},
        'stagger': {'at': HURT, **track(rig, legs, FLINCH, len(HURT))},
        'defeat': {'at': FALL, **track(rig, legs, sampled(DEFEAT, FALL), len(FALL))},
    }
    rig['points'] = {'body': [2, 20, 226, 189.8], 'bar': [100, 8], 'hit': [226, 106], 'core': [98, 108], 'low': [166, 158.8], 'look': [203, 98]}
    del rig['rim']
