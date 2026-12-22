"""Stage keys. The anchor and the bound fist are limb ends, so both arms are solved to them
and each stays flat on the road until its own blow lifts it."""
import json
from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'rig.json'
rig = json.loads(path.read_text())
rig['limbs'] = {'anchor': ['arm_near', 'elbow_near'], 'fist': ['arm_far', 'elbow_far']}
rig['prepare'] = {'body': -4, 'head': -6, 'jaw': 6, 'arm_near': -10, 'elbow_near': -8}
rig['motion'].update(body=[.6, 1, 4], head=[1, 1, 6], kelp=[3, 5, -8], link_0=[3, 6, -14], link_1=[4, 7, -10])
planted = [0, 0, 0, 0, 1]
flinch = {'body': [-2, -1, 0], 'head': [-5], 'jaw': [7], 'kelp': [9], 'link_0': [10], 'water': [0, 0, 0, .2]}
rig['stage'] = dict(
    contact=dict(anchor='anchor', chain='fist'), seams=[], lands={'ANCHOR DROP': 1, 'CHAIN': 1},
    idle=[['breath', {'body': [.6, 0, .5], 'head': [-.5]}],
          ['lag', {'kelp': [4], 'link_0': [5], 'link_1': [6], 'jaw': [1.4], 'water': [0, 0, 0, .07]}]],
    flinch=flinch, stagger=[[0, {}], [.2, flinch], [.7, {'head': [3], 'kelp': [-4]}], [1, {}]],
    enter=[[[0, {'head': [16], 'body': [3], 'water': [0, 0, 0, -.7]}], [.6, {'head': [-3], 'jaw': [5]}], [1, {}]],
           [[0, {'fist': [6, -3, -8], 'body': [-3]}], [.6, {'fist': [0, 0, 0], 'body': [2]}], [1, {}]]],
    # The mask lets go of its last water, then the statue sags over its own anchor.
    collapse=[[0, {}], [.2, {'head': [-9], 'jaw': [12], 'water': [0, 0, 0, .4]}],
              [.6, {'body': [5, 3, 3], 'head': [14, 2, 3], 'crown': [9, 3, -2], 'water': [0, 0, 0, -.5]}],
              [1, {'body': [8, 5, 6], 'head': [22, 3, 6], 'crown': [26, 12, 3], 'jaw': [14], 'kelp': [-14],
                   'mask': [7, 3, 4], 'water': [0, 0, 0, -.95]}]],
    moves={
        # Hauled up against the slack links, then the falling weight drags the shoulder after it.
        'ANCHOR DROP': [[0, {}],
            [.3, {'anchor': [-3, -2, -2], 'body': [3, 2, 1], 'head': [5], 'link_0': [-8]}],
            [.7, {'anchor': [-11, -9, -25], 'body': [-6, -4, -2], 'head': [-8], 'jaw': [5], 'link_0': [24], 'link_1': [18], 'kelp': [-7]}],
            [.88, {'anchor': [-9, -8, -28], 'body': [-7, -4, -2], 'head': [-6], 'jaw': [8], 'link_0': [16], 'link_1': [22], 'kelp': [-10]}],
            [1, {'anchor': planted, 'body': [5, 4, 2], 'head': [7], 'jaw': [12], 'link_0': [-26], 'link_1': [-20], 'kelp': [12], 'water': [0, 0, 0, .3]}],
            [1.2, {'anchor': planted, 'body': [7, 5, 3], 'head': [10], 'jaw': [5], 'link_0': [14], 'link_1': [10], 'water': [0, 0, 0, .1]}],
            [1.6, {'body': [2, 1, 1], 'head': [2], 'link_0': [-5]}], [2, {}]],
        'CHAIN': [[0, {}],
            [.34, {'fist': [-4, -2, -1], 'body': [2, 1, 1]}],
            [.72, {'fist': [16, -7, -22], 'body': [-4, -3, -1], 'head': [-5], 'kelp': [-8]}],
            [.88, {'fist': [13, -6, -23], 'body': [-4, -3, -1], 'head': [-4]}],
            [1, {'fist': planted, 'body': [4, 3, 1], 'head': [5], 'jaw': [6], 'kelp': [10]}],
            [1.3, {'fist': planted, 'body': [3, 2, 1]}], [2, {}]],
        # The statue fills behind its mask and spills the tide while the fist beats the road.
        'TIDE PULSE': [[0, {}],
            [.4, {'fist': [3, -1, -3], 'body': [-3, -2, -1], 'head': [-10], 'jaw': [3], 'water': [0, 0, 0, -.45]}],
            [.8, {'fist': [8, -3, -11], 'body': [-5, -3, -2], 'head': [-14], 'jaw': [6], 'water': [0, 0, 0, -.6]}],
            [1, {'fist': planted, 'body': [6, 4, 2], 'head': [9], 'jaw': [17], 'water': [0, 0, 0, .7], 'kelp': [14]}],
            [1.3, {'fist': planted, 'body': [5, 3, 2], 'head': [7], 'jaw': [12], 'water': [0, 0, 0, .4]}],
            [2, {}]]})
path.write_text(json.dumps(rig, indent=2)+'\n')
