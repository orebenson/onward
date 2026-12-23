"""Motion for Dusk Wyrm. Run it from anywhere: python3 pose.py. It rewrites only the motion fields and eye point of rig.json, never the art.
The hind feet are the planted roots and never turn. The chest turns over them and carries everything else."""
import json
from pathlib import Path

PARENTS = {'skull': 'neck', 'jaw': 'skull', 'wing': 'neck', 'wing_far': 'neck', 'tail': 'neck', 'talon': 'neck', 'talon_far': 'neck'}
# Degrees each joint adds to its parent, by attack time: 0 to 1 is the wind-up, 1 the contact, 2 recovered.
# The wyrm rears in two hitches with its wings hauled up and its jaw gaping, then the chest drops, the head whips down and the
# jaw snaps shut as the wings slam. A shorter snap follows while it recovers. Dropping the head further from
# contact on lengthens the measured reach, and the wyrm would then stand out of the hero's.
AT = [0, .15, .3, .45, .6, .75, .85, .93, 1, 1.06, 1.14, 1.24, 1.36, 1.5, 1.7, 2]
DIVE = {
    'neck':     [0, -3, -5, -4, -7, -10, -11, -9, 6, 8.5, 4.5, 0, 4, 2, 0, 0],
    'skull':    [0, -3, -8, -5, -10, -16, -18, -16, .6, 5, -1, -10, 1, 0, -2, 0],
    'jaw':      [0, 3, 8, 5, 10, 17, 20, 21, -9, -9, -2, 14, -8, 0, 3, 0],
    'wing':     [0, 8, 14, 8, 17, 25, 28, 27, -23, -29, -22, 2, -9, 5, 4, 0],
    'wing_far': [0, -6, -10, -5, -11, -17, -19, -17, 13, 18, 12, -4, 6, -3, -2, 0],
    'tail':     [0, 4, 9, 6, 12, 19, 21, 18, -8, -14, -10, 6, -5, 4, 3, 0],
    'talon':    [0, 5, 11, 7, 14, 21, 23, 20, -26, -30, -20, 4, -14, -3, 2, 0],
    'talon_far': [0, -4, -9, -5, -11, -15, -17, -13, -12, -18, -11, 3, -8, -2, 1, 0],
}
HURT = [0, .06, .12, .2, .3, .45, .6, .8, 1]
FLINCH = {
    'neck':     [0, -4, -7, -6, -3, 2, 1, 0, 0],
    'skull':    [0, -7, -13, -10, -3, 5, 2, -1, 0],
    'jaw':      [0, 8, 15, 12, 4, -3, 2, 1, 0],
    'wing':     [0, 9, 20, 18, 5, -9, -3, 2, 0],
    'wing_far': [0, -5, -12, -11, -3, 6, 2, -1, 0],
    'tail':     [0, 4, 12, 14, 6, -6, -3, 1, 0],
    'talon':    [0, -6, -14, -12, -3, 6, 2, 0, 0],
    'talon_far': [0, -4, -11, -10, -3, 5, 2, 0, 0],
}
FALL = [0, .1, .2, .32, .45, .6, .75, 1]
DEFEAT = {
    'neck':     [0, -5, -8, -3, 6, 13, 12, 12],
    'skull':    [0, -9, -14, -4, 8, 15, 12, 13],
    'jaw':      [0, 10, 18, 14, 6, -4, 3, 2],
    'wing':     [0, 14, 24, 10, -14, -34, -31, -32],
    'wing_far': [0, -8, -14, -4, 14, 30, 28, 28],
    'tail':     [0, 8, 14, 6, -8, -20, -17, -18],
    'talon':    [0, -10, -16, -4, 14, 24, 21, 22],
    'talon_far': [0, -7, -12, -2, 14, 24, 21, 22],
}
# Idle and walk sway in degrees, then how far the joint trails the chest.
SWAY = {'neck': (1, 1.8, 0), 'skull': (-1.3, -2.4, .7), 'jaw': (2.5, 3.5, 1.2), 'wing': (4, 8, .5), 'wing_far': (-3.5, -7, .8),
        'tail': (4, 7, 1.1), 'talon': (2.5, 5, .9), 'talon_far': (-2.5, -5, 1.3), 'halo': (1.5, 2.5, 1.6)}
PLANTED = ('hind', 'hind_far')
# The rake leads with the claws. Each entry is [degrees, dx, dy].
LIGHT = {
    'wind': {'neck': [-6, -5, 0], 'skull': [-5, 0, 0], 'jaw': [7, 0, 0], 'halo': [-9, -9, -4], 'wing': [9, 0, 0], 'wing_far': [-7, 0, 0],
             'tail': [8, 0, 0], 'talon': [-46, -4, -4], 'talon_far': [-34, -3, -3]},
    'hit': {'neck': [6, 6, 1], 'skull': [3, 0, 0], 'jaw': [10, 0, 0], 'halo': [9, 9, 4], 'wing': [-11, 0, 0], 'wing_far': [8, 0, 0],
            'tail': [-10, 0, 0], 'talon': [40, 8, 2], 'talon_far': [26, 8, 3]},
}


def flames(turns):
    """The head's fire has its own pivot, so it turns by the sum of what carries the head."""
    return {**turns, 'halo': [a+b for a, b in zip(turns['neck'], turns['skull'])]}


def write(rig):
    dive = flames(DIVE)
    contact, drawn = AT.index(1), AT.index(.85)
    rig['parents'] = PARENTS
    for k in rig['bones']:
        idle, walk, _ = SWAY.get(k, (0, 0, 0))
        rig['motion'][k] = [idle, walk, dive[k][contact] if k in dive else 0]
        rig['prepare'][k] = dive[k][drawn] if k in dive else 0
    rig['light'] = {'name': rig['light']['name'], **LIGHT}
    rig['points'] = {'look': [155, 53]}  # the eye, which the head turns by to follow the hero
    rig['acts'] = {
        'idle': {'lag': {k: v[2] for k, v in SWAY.items()}, 'breath': {}, 'track': {'skull': .35}},
        'dive': {'rests': 'skull', 'track': {}, 'at': AT, 'turn': dive, 'swell': {}},
        'stagger': {'at': HURT, 'turn': flames(FLINCH), 'swell': {}},
        'defeat': {'at': FALL, 'turn': flames(DEFEAT), 'swell': {}},
    }


if __name__ == '__main__':
    path = Path(__file__).resolve().parents[1]/'rig.json'
    data = json.loads(path.read_text())
    write(data)
    path.write_text(json.dumps(data, indent=1)+'\n')
