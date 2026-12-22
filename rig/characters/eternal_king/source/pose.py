"""Stage keys. The great sword and the signet hand are limb ends, so both arms are solved to them.
Robe, beard and crown trail the throne-bound body."""
import json
from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'rig.json'
rig = json.loads(path.read_text())
rig['limbs'] = {'sword': ['arm_far', 'elbow_far'], 'hand': ['arm_near', 'elbow_near']}
rig['prepare'] = {'robe': -3, 'head': -5, 'arm_near': -8, 'elbow_near': -10, 'arm_far': -6}
rig['motion'].update(robe=[.5, 1, 3], head=[1, 1, 5], beard=[2, 3, -7], skirt=[.8, 2, -2])
hit = [0, 0, 0, 0, 1]
flinch = {'robe': [-2, -1, 0], 'head': [-5], 'beard': [8], 'skirt': [2], 'blades': [1.5]}
rig['stage'] = dict(
    contact=dict(blade='sword', signet='hand', crown='hand'), seams=[], lands={'DOWNWARD CUT': 1, 'GAUNTLET': 1},
    idle=[['breath', {'robe': [.4, 0, .6], 'head': [-.5]}], ['lag', {'beard': [2.4], 'skirt': [1], 'blades': [.4]}]],
    flinch=flinch, stagger=[[0, {}], [.2, flinch], [.7, {'head': [3], 'beard': [-4]}], [1, {}]],
    enter=[[[0, {'head': [14], 'beard': [-9]}], [.6, {'head': [-3], 'beard': [4]}], [1, {}]],
           [[0, {'hand': [8, -6, 5], 'robe': [-3]}], [.6, {'hand': [-3, 1, -2]}], [1, {}]],
           # The fist comes down from the brow with the torn-off crown in it.
           [[0, {'hand': [-34, -18, -34], 'head': [10]}], [.5, {'hand': [-20, -6, -20], 'head': [-4]}], [.8, {'hand': [5, 1, 2]}], [1, {}]]],
    # The crown splits in his fist, both halves fall and the king bows over his sword.
    collapse=[[0, {}], [.2, {'head': [-8], 'hand': [-12, -4, -12], 'signet': [-10, 0, -2], 'knuckle': [10, 0, 2]}],
              [.6, {'head': [12, 2, 2], 'robe': [3, 2, 2], 'beard': [-8], 'hand': [6, -3, 4], 'signet': [-34, -6, 10], 'knuckle': [44, 5, 26]}],
              [1, {'head': [24, 4, 5], 'robe': [6, 5, 4], 'beard': [-18], 'hand': [16, -6, 12], 'sword': [5, 0, 0],
                   'signet': [-62, -12, 40], 'knuckle': [78, 8, 40], 'blades': [-3, 0, 2], 'skirt': [-3]}]],
    moves={
        # Bell stroke: the point leaves the road, hangs, then the whole body falls in behind it.
        'DOWNWARD CUT': [[0, {}],
            [.3, {'sword': [2, -1, -1], 'robe': [2, 1, 1], 'head': [4]}],
            [.7, {'sword': [-5, -7, -25], 'robe': [-4, -3, -2], 'head': [-7], 'beard': [6], 'skirt': [2]}],
            [.88, {'sword': [-6, -7, -28], 'robe': [-5, -3, -2], 'head': [-6], 'beard': [9], 'skirt': [3]}],
            [1, {'sword': hit, 'robe': [4, 3, 1], 'head': [7], 'beard': [-10], 'skirt': [-3], 'blades': [2]}],
            [1.25, {'sword': hit, 'robe': [5, 3, 2], 'head': [9], 'beard': [5], 'blades': [-1]}], [2, {}]],
        # He draws the breath in through the ring, then lays the seal down.
        'DECREE': [[0, {}],
            [.4, {'hand': [-5, -4, -6], 'robe': [-2, -2, -2], 'head': [-6], 'beard': [4], 'signet': [0, 0, 0, .05]}],
            [.8, {'hand': [-10, -9, -13], 'robe': [-4, -3, -3], 'head': [-11], 'beard': [8], 'signet': [0, 0, 0, .12]}],
            [1, {'hand': hit, 'robe': [4, 3, 1], 'head': [7], 'beard': [-9], 'signet': [0, 0, 0, .16]}],
            [1.3, {'hand': hit, 'robe': [3, 2, 1], 'head': [4], 'signet': [0, 0, 0, .05]}], [2, {}]],
        'GAUNTLET': [[0, {}],
            [.34, {'hand': [4, -2, 3], 'robe': [2, 1, 1]}],
            [.72, {'hand': [-16, -8, -21], 'robe': [-4, -3, -2], 'head': [-6], 'beard': [6]}],
            [.88, {'hand': [-19, -9, -23], 'robe': [-5, -3, -2], 'head': [-6], 'beard': [8]}],
            [1, {'hand': hit, 'robe': [4, 3, 1], 'head': [6], 'beard': [-9], 'skirt': [-3], 'blades': [2]}],
            [1.3, {'hand': hit, 'robe': [3, 2, 1]}], [2, {}]],
        # The false lift peaks at .35 with the feint clock, dies away, then the real blow swings in from low behind.
        'BACKSWING': [[0, {}],
            [.15, {'hand': [2, -1, 1]}], [.35, {'hand': [-14, -5, -17], 'head': [-5], 'robe': [-2, -1, -1]}],
            [.55, {'hand': [0, -4, 0], 'robe': [1, 0, 0]}],
            [.82, {'hand': [20, -23, 5], 'robe': [-5, -4, 0], 'head': [-3], 'beard': [7]}],
            [1, {'hand': hit, 'robe': [5, 4, 1], 'head': [7], 'beard': [-11], 'skirt': [-3]}],
            [1.25, {'hand': [-6, 2, -3], 'robe': [4, 3, 1]}], [2, {}]]})
path.write_text(json.dumps(rig, indent=2)+'\n')
