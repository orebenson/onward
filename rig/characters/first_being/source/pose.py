"""Stage keys. The palm is a limb end, so the arm is solved to it and the fingertips stay on the road.
The mantle stands on the road too, so it swells from its hem and never turns.
Every seal turns on its own beat, and they go dark one after another in the reveal."""
import json
from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'rig.json'
rig = json.loads(path.read_text())
SEALS = ['serpent', 'mountain', 'king', 'abyss', 'moon', 'sun', 'colossus', 'watcher']
seal = lambda n: 'seal_' + SEALS[n % 8]
FINGERS = [f'finger_{i}' for i in range(4)]
TIPS = [f'tip_{i}' for i in range(4)]


def curl(*bends):
    """One bend per finger. Each tip folds the same way as its finger."""
    return {k: [v] for i, b in enumerate(bends) for k, v in ((FINGERS[i], b), (TIPS[i], b * .8))}


def ring(lead, size=.16):
    """A ripple of light round the palm: the lead seal swells, its neighbours follow."""
    return {seal(lead): [10, 0, 0, size], seal(lead + 1): [6, 0, 0, size * .6], seal(lead - 1): [-6, 0, 0, size * .4]}


rig['limbs'] = {'palm': ['arm', 'elbow']}
rig['prepare'] = {'torso': -3, 'head': -5, 'antler': -2, 'halo': -6, 'arm': -8, 'elbow': -10, 'palm': 8}
rig['motion'].update(torso=[.5, 1, 3], head=[1, 1, 5], halo=[1, 2, 7], antler=[.6, 1, -2], arm=[1, 1, -5], elbow=[1, 1, -5])
hit = [0, 0, 0, 0, 1]
flinch = {'torso': [-2, -1, 0], 'head': [-5], 'antler': [3], 'halo': [6], 'thumb': [8], 'mantle': [0, 0, 0, -.01]}
rig['stage'] = dict(
    contact=dict(fingers='tip_3', lens='seal_watcher', seed='seed'), seams=[], lands={'STOMP': 1, 'QUAKE': 1, 'FINGERFALL': 1},
    idle=[['breath', {'torso': [.5, 0, .5], 'head': [-.6], 'seal_serpent': [2.5], 'seal_moon': [-2.5], 'seed': [0, 0, 0, .03]}],
          ['lag', {'halo': [2.5], 'antler': [.6], 'mantle': [0, 0, 0, .004], 'thumb': [1.5], 'seal_mountain': [-2.5], 'seal_sun': [2.5]}],
          ['beat', {'seal_king': [0, 0, 0, .06], 'seal_colossus': [0, 0, 0, .06], 'seed': [0, 0, 0, .04]}],
          ['blink', {'seal_abyss': [4, 0, 0, .06], 'seal_watcher': [0, 0, 0, -.05]}]],
    flinch=flinch, stagger=[[0, {}], [.2, flinch], [.7, {'head': [3], 'halo': [-4], 'thumb': [-3]}], [1, {}]],
    enter=[[[0, {'head': [15], 'antler': [3], 'halo': [-24], 'torso': [3]}], [.6, {'head': [-3], 'halo': [6]}], [1, {}]],
           # The Watcher's seal breaks open and the lens turns out of it.
           [[0, {'palm': [-9, -5, -9], 'seal_watcher': [0, 0, 0, -.6], 'head': [8]}], [.5, {'palm': [-4, -2, -3], 'seal_watcher': [0, 0, 0, .14]}], [1, {}]],
           # The palm unfolds and the seed swells in the opening.
           [[0, {'palm': [-6, -5, -8], 'seed': [0, 0, 0, -.7], 'torso': [-3], 'thumb': [16]}], [.55, {'palm': [2, -1, -2], 'seed': [0, 0, 0, .12]}], [1, {}]]],
    # The seals go dark in turn, then the seed rises out of the open hand and the maker bows to it.
    collapse=[[0, {}],
              [.12, {'head': [-6], 'halo': [-8], 'seal_serpent': [0, 0, 0, -.98], 'seal_mountain': [0, 0, 0, -.5]}],
              [.3, {'head': [-3], 'halo': [-14], 'palm': [-4, -3, -5], **{seal(i): [0, 0, 0, -.98] for i in range(4)}, seal(4): [0, 0, 0, -.5]}],
              [.5, {'head': [4], 'halo': [-20], 'palm': [-7, -5, -9], **{seal(i): [0, 0, 0, -.98] for i in range(8)}, 'seed': [0, 0, -8, .1]}],
              [1, {'head': [17, 2, 3], 'antler': [3], 'torso': [4, 3, 2], 'halo': [-34], 'mantle': [0, 0, 0, -.01], 'palm': [-10, -7, -12], 'thumb': [14],
                   **{seal(i): [0, 0, 0, -.98] for i in range(8)}, 'seed': [0, 6, -58, .45]}]],
    moves={
        # The Colossus's stomp, told by four fingertips that drum before the hand drops.
        'STOMP': [[0, {}],
            [.2, {**curl(0, 0, -9, 0), **ring(6)}], [.36, {**curl(0, -9, 0, -7), 'torso': [1], **ring(7)}],
            [.72, {'palm': [-7, -7, -24], **curl(9, 7, 5, 3), 'torso': [-4, -3, -2], 'head': [-6], 'halo': [10], 'thumb': [-8], **ring(0)}],
            [.88, {'palm': [-8, -7, -27], **curl(11, 9, 7, 5), 'torso': [-5, -3, -2], 'head': [-5], 'halo': [13], 'thumb': [-10], **ring(1)}],
            [1, {'palm': hit, 'torso': [5, 4, 1], 'head': [7], 'antler': [-3], 'halo': [-9], 'thumb': [9], 'mantle': [0, 0, 0, .015]}],
            [1.25, {'palm': hit, 'torso': [6, 5, 2], 'head': [9], 'halo': [4], 'thumb': [3]}], [2, {}]],
        # The echo of the same beat, lower and heavier.
        'QUAKE': [[0, {}],
            [.4, {'palm': [3, -3, -7], **curl(-4, -3, -3, -2), 'torso': [2, 1, 1], **ring(2)}],
            [.8, {'palm': [6, -6, -18], **curl(-8, -7, -6, -5), 'torso': [-4, -3, -1], 'head': [-5], 'halo': [-11], **ring(4)}],
            [1, {'palm': hit, 'torso': [6, 5, 2], 'head': [9], 'antler': [-4], 'halo': [12], 'thumb': [-8], 'mantle': [0, 0, 0, .02]}],
            [1.3, {'palm': hit, 'torso': [4, 4, 1], 'head': [5], 'halo': [5]}], [2, {}]],
        # The hand hangs open for a long time: the opening to interrupt.
        'FINGERFALL': [[0, {}],
            [.3, {'palm': [-5, -5, -14], **curl(12, 10, 8, 6), 'head': [-6], **ring(3)}],
            [.6, {'palm': [-11, -9, -27], **curl(-6, 8, -5, 7), 'torso': [-4, -3, -2], 'head': [-9], 'halo': [14], **ring(5)}],
            [.88, {'palm': [-13, -9, -31], **curl(10, -5, 8, -4), 'torso': [-5, -4, -2], 'head': [-8], 'halo': [20], **ring(7)}],
            [1, {'palm': hit, 'torso': [5, 4, 1], 'head': [7], 'halo': [-10], 'thumb': [9]}],
            [1.3, {'palm': hit, 'torso': [4, 4, 1], 'head': [4]}], [2, {}]],
        # The exposed part keeps its size at contact, so the blow lands where it is drawn.
        # The Watcher's stare: the hand turns side on, the lens narrows, then flares.
        'FOCUS': [[0, {}],
            [.4, {'palm': [-6, -4, -9], **curl(5, 4, 3, 2), 'seal_watcher': [0, 0, 0, -.14], 'head': [-5], **ring(1)}],
            [.85, {'palm': [-10, -7, -15], **curl(9, 7, 5, 4), 'seal_watcher': [0, 0, 0, -.24], 'torso': [-4, -3, -1], 'head': [-8], 'halo': [12]}],
            [1, {'palm': hit, 'torso': [5, 4, 1], 'head': [6], 'halo': [-8]}],
            [1.3, {'palm': hit, 'torso': [4, 4, 1], 'head': [3]}], [2, {}]],
        # The Serpent's return: the hand slides away, waits, and comes back the other way.
        'RETURN': [[0, {}],
            [.35, {'palm': [8, -10, -5], **curl(-7, -6, -5, -4), 'torso': [-3, -3, 0], 'seal_serpent': [16, 0, 0, .2]}],
            [.8, {'palm': [14, -17, -9], **curl(-12, -10, -8, -6), 'torso': [-6, -5, 0], 'head': [-6], 'halo': [-12], 'seal_serpent': [-16, 0, 0, .26]}],
            [1, {'palm': hit, 'torso': [6, 5, 1], 'head': [8], 'halo': [10], 'thumb': [-9], 'mantle': [0, 0, 0, .02]}],
            [1.3, {'palm': hit, 'torso': [4, 4, 1], 'head': [4]}], [2, {}]],
        'LENS FLARE': [[0, {}],
            [.4, {'palm': [4, -4, -6], 'seal_watcher': [0, 0, 0, -.2], 'head': [4], **ring(3)}],
            [.85, {'palm': [9, -8, -13], **curl(-6, -5, -4, -3), 'seal_watcher': [0, 0, 0, -.32], 'torso': [-4, -3, -1], 'head': [-7], 'halo': [-14], **ring(5)}],
            [1, {'palm': hit, 'torso': [5, 4, 1], 'head': [6], 'halo': [9]}],
            [1.3, {'palm': hit, 'torso': [4, 4, 1], 'head': [3]}], [2, {}]],
        # The King's false lift peaks at .35 with the feint clock and dies away before the real blow.
        'BACKSWING': [[0, {}],
            [.15, {'palm': [1, -1, 0]}], [.35, {'palm': [-9, -5, -17], **curl(7, 6, 5, 4), 'head': [-5], 'torso': [-2, -1, -1]}],
            [.55, {'palm': [0, -3, 0], 'torso': [1]}],
            [.82, {'palm': [15, -19, -7], **curl(-12, -10, -8, -7), 'torso': [-6, -5, 0], 'head': [-4], 'halo': [12], 'thumb': [-10]}],
            [1, {'palm': hit, 'torso': [6, 5, 1], 'head': [8], 'halo': [-11], 'thumb': [9], 'mantle': [0, 0, 0, .02]}],
            [1.25, {'palm': hit, 'torso': [5, 4, 1], 'head': [5]}], [2, {}]],
        # The seed draws in, the seals answer in pairs, and new life beats out of the hand.
        'CREATION': [[0, {}],
            [.4, {'palm': [-4, -4, -7], 'seed': [0, 0, 0, -.12], 'head': [-6], **ring(0), **ring(4)}],
            [.82, {'palm': [-7, -6, -13], **curl(6, 5, 4, 3), 'seed': [0, 0, 0, -.22], 'torso': [-4, -3, -1], 'head': [-10], 'halo': [16], 'thumb': [12], **ring(2), **ring(6)}],
            [1, {'palm': hit, 'torso': [5, 4, 1], 'head': [7], 'halo': [-7], 'thumb': [-5]}],
            [1.3, {'palm': hit, 'seed': [0, 0, 0, .16], 'torso': [4, 4, 1], 'head': [4]}], [2, {}]]})
path.write_text(json.dumps(rig, indent=2)+'\n')
