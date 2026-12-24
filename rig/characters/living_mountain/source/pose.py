"""Stage keys. The range and the near fist never leave the road. The slab hand is a limb end, so the far arm is solved to it."""
import json
from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'rig.json'
rig = json.loads(path.read_text())
rig['limbs'] = {'hand': ['arm_far', 'elbow_far']}
rig['prepare'] = {'cliff': -3, 'head': -5, 'arm_far': -8, 'elbow_far': -8}
rig['motion'].update(cliff=[.4, 1, 2], head=[.8, 1, 4], chin=[1, 2, 4], crest=[1.4, 2, -5], grove=[1.4, 2, -5])
swell = lambda n: [0, 0, -n*30, n]    # the open fault grows upwards: its foot lies 30 below its pivot


def seat(pose):
    """The cliff stands on the road, so its lean [turn, x, y] goes to the head and the wall only slides.
    It must not grow either: the slab hand hangs from it and would leave the road."""
    if pose.get('cliff', hit) == hit:
        return pose
    turn, x, y = [*pose['cliff'], 0, 0][:3]
    head = [*pose.get('head', []), 0, 0, 0][:3]
    return {**pose, 'cliff': [0, x, 0], 'head': [head[0]+turn, head[1]+turn*1.33, head[2]+y+turn*.45]}


hit = [0, 0, 0, 0, 1]
flinch = {'cliff': [-1.5, -1, 0], 'head': [-4], 'chin': [4], 'crest': [6], 'grove': [6]}
apart = lambda n: {'lip_left': [-n*.6, -n, 0], 'lip_right': [n*.6, n, 0], 'roots': [0, 0, 0, n*.02]}
rig['stage'] = dict(
    contact=dict(thumb='hand', fault='cliff', chin='head'), seams=[['lip_left', [140, 146]], ['head', [150, 104]]],
    lands={'FALLING SLAB': 1, 'ROCK': 1},
    idle=[['breath', {'cliff': [.3, 0, .6], 'head': [-.4], 'chin': [.5]}], ['lag', {'grove': [1.6], 'crest': [1.4]}]],
    flinch=flinch, stagger=[[0, {}], [.2, flinch], [.7, {'head': [2], 'crest': [-3], 'grove': [-3]}], [1, {}]],
    enter=[[[0, {'head': [9, 3, 6], 'cliff': [1, 0, 3], 'brow': [0, 1, 7]}], [.6, {'head': [-2], 'crest': [4]}], [1, {}]],
           [[0, {'cliff': [-2, -1, 0]}], [.5, {'cliff': [1], **apart(-1)}], [1, {}]],
           [[0, {'head': [-7, -2, -3], 'chin': [6, 0, 3]}], [.6, {'head': [2], 'chin': [-1]}], [1, {}]]],
    # He bows, the brow shuts over the eyes and the head settles into one more ridge of the range.
    collapse=[[0, {}], [.2, {'head': [-6, -1, -2], 'chin': [7, 0, 3], 'crest': [6]}],
              [.6, {'head': [9, 3, 11], 'chin': [5, 0, 5], 'brow': [0, 1, 6], 'crest': [-7], 'grove': [-6], **apart(2)}],
              [1, {'head': [14, 5, 21], 'chin': [3, -1, 6], 'brow': [0, 1, 11], 'crest': [-3], 'grove': [-3], 'hand': [4, 0, 0], **apart(3)}]],
    moves={
        # The hand itself is the slab: it is peeled off the road, hangs overhead and drops.
        'FALLING SLAB': [[0, {}],
            [.3, {'hand': [4, 1, -2], 'cliff': [1], 'head': [3]}],
            [.7, {'hand': [-7, -4, -14], 'cliff': [-2, -1, 0], 'head': [-6], 'crest': [5], 'grove': [4]}],
            [.88, {'hand': [-9, -4, -16], 'cliff': [-3, -1, 0], 'head': [-7], 'crest': [6], 'grove': [5]}],
            # The wall lurches after the slab, or the far arm is too short for a hero who stands off the mark.
            [1, {'hand': hit, 'cliff': [2, 4, 1], 'head': [6], 'chin': [-3], 'crest': [-8], 'grove': [-7]}],
            [1.25, {'hand': hit, 'cliff': [2, 4, 1], 'head': [5], 'crest': [5], 'grove': [4]}], [2, {}]],
        'FISSURE': [[0, {}],
            [.4, {'cliff': [-1, 0, -1], 'head': [-4], **apart(1)}],
            [.85, {'cliff': [-3, -2, -2], 'head': [-9], 'crest': [6], **apart(3.4)}],
            [1, {'cliff': hit, 'head': [7], 'chin': [-3], 'crest': [-8], 'grove': [-7], **apart(-1.4)}],
            [1.3, {'cliff': hit, 'head': [3], **apart(1)}], [2, {}]],
        # The seam swells from below before it is forced open.
        'ERUPTION': [[0, {}],
            [.4, {'cliff': [1, 0, 1], 'head': [4], 'fault': swell(.04), **apart(-1)}],
            [.85, {'cliff': [2, 1, 2], 'head': [8], 'fault': swell(.1), **apart(.6)}],
            [1, {'cliff': hit, 'head': [-9], 'chin': [5], 'crest': [8], 'grove': [6], 'fault': swell(.12), **apart(4)}],
            [1.3, {'cliff': hit, 'head': [-5], 'fault': swell(.06), **apart(2)}], [2, {}]],
        # Two chin drops: the second starts from the first, lower and quicker.
        'ROCK': [[0, {}],
            [.5, {'head': [-6, -2, -7], 'chin': [3, 0, 1], 'crest': [6]}],
            [.85, {'head': [-9, -3, -13], 'chin': [5, 0, 2], 'crest': [8]}],
            [1, {'head': hit, 'crest': [-9], 'grove': [-6], 'brow': [0, 0, 2]}],
            [1.3, {'head': [2, 0, 1, 0, 1], 'crest': [4]}], [2, {}]]})
stage = rig['stage']
seated = lambda keys: [[at, seat(pose)] for at, pose in keys]
stage.update(idle=[[curve, seat(pose)] for curve, pose in stage['idle']], flinch=seat(flinch), stagger=seated(stage['stagger']),
             enter=[seated(keys) for keys in stage['enter']], moves={name: seated(keys) for name, keys in stage['moves'].items()})
path.write_text(json.dumps(rig, indent=2)+'\n')
