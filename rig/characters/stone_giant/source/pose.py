"""Stage keys. The foot is planted, and both hands are limb ends, so each arm is solved to its hand. The boulder hangs from
the claw: once the fingers open, its own offset carries it down, and the claw reaches after it to pick it up again."""
import math


def write(rig):
    b = rig['bones']
    rig['points'] = dict(ankle=[188, 184], wrist=[193, 134])
    for p in rig['colossal']:
        p.pop('swap', None)
    rig['colossal'][1]['swap'] = dict(boulder='boulder_split', hand='hand_worn')
    rig['limbs'] = {'foot': ['thigh', 'shin'], 'hand': ['arm_near', 'reach_near'], 'palm_far': ['arm_far', 'reach_far']}
    rig['prepare'] = {'body': -3, 'head': -5, 'jaw': 5, 'finger_1': 8, 'finger_2': 8, 'finger_3': 8}
    rig['motion'].update(body=[.5, 1, 3], head=[.8, 1, 5], jaw=[.5, 1, 4], henge=[.4, .8, -2])

    def turn(x, y, deg):
        r = math.radians(deg)
        return x*math.cos(r)-y*math.sin(r), x*math.sin(r)+y*math.cos(r)

    def rake(x, y, tilt, knuckle, tip, w=0):
        """Put the leading fingertip x, y from where it rests, whatever the hand and finger angles are."""
        A, B, C, P = b['hand'], b['finger_1'], b['tip_1'], rig['points']['wrist']
        u, v = turn(P[0]-C[0], P[1]-C[1], tip)
        u, v = turn(u+C[0]-B[0], v+C[1]-B[1], knuckle)
        u, v = turn(u+B[0]-A[0], v+B[1]-A[1], tilt)
        pose = {'hand': [tilt, round(P[0]+x-A[0]-u, 2), round(P[1]+y-A[1]-v, 2), 0, w]}
        for i in (1, 2, 3):                        # the fingers follow one another
            pose[f'finger_{i}'] = [knuckle*(1+.14*(i-1))]
            pose[f'tip_{i}'] = [tip*(1+.14*(i-1))]
        pose['thumb'] = [-knuckle*.4]
        return pose

    def claw(n):                                   # 1 is wide open
        return {'claw_1': [24*n], 'claw_2': [-6*n], 'claw_3': [-24*n], 'claw_tip_1': [10*n], 'claw_tip_3': [-10*n], 'thumb_far': [18*n]}

    # The boulder drops onto the lane: its flat base rests at 97 and the road is 188.
    across, down, over = -12, 91, 50
    carry = lambda dy, r=0: [r, across, dy, 0, 1]
    flinch = {'body': [-2, -1, 0], 'head': [-5], 'jaw': [6], 'henge': [-3], 'finger_1': [9], 'finger_2': [7], 'finger_3': [5]}
    rig['stage'] = dict(
        contact=dict(ankle='foot', wrist='tip_1'), seams=[['boulder', [190, 95]], ['boulder', [212, 95]], ['tip_2', [180, 136]]],
        lands={'BOULDER TOSS': 1},
        idle=[['breath', {'body': [.4, 0, .6], 'head': [-.6]}],     # the claw stays still, or the boulder would miss the road
              ['lag', {'henge': [.6], 'jaw': [.8], 'hand': [0, 0, .5], 'finger_1': [2], 'finger_2': [2.6], 'finger_3': [3.2]}]],
        flinch=flinch, stagger=[[0, {}], [.2, flinch], [.7, {'head': [3], 'henge': [1.5]}], [1, {}]],
        enter=[[[0, {'head': [14, 0, 3], 'jaw': [-3], 'body': [2, 0, 3], 'henge': [3]}], [.6, {'head': [-4], 'jaw': [9]}], [1, {}]],
               # The knuckle plate shears: the hand jerks open, then hangs again.
               [[0, {'body': [3, 1, 3], 'head': [8], 'finger_1': [-22], 'finger_2': [-14], 'finger_3': [10]}],
                [.45, {'body': [-2, -1, 0], 'head': [-8], 'jaw': [11], 'finger_1': [18], 'finger_2': [20], 'finger_3': [22]}], [1, {}]]],
        # He sets the boulder down, leans on both hands and settles into a cairn while his stone circle slumps.
        collapse=[[0, {}], [.2, {'head': [-8], 'jaw': [12], 'henge': [-4], 'body': [-2, -1, 0]}],
                  [.6, {'body': [3, 2, 6], 'head': [10, 1, 4], 'jaw': [8], 'henge': [-6, 0, 3], 'palm_far': [0, 0, down-6], 'hand': [0, 2, 42]}],
                  [1, {'body': [5, 3, 9], 'head': [17, 2, 8], 'jaw': [3], 'henge': [-10, -1, 7], 'palm_far': [0, 0, down], 'hand': [0, 2, 50], **claw(.35)}]],
        moves={
            'BOULDER TOSS': [[0, {}],
                [.25, {'palm_far': [-5, -3, -6], 'body': [-3, -3, 0], 'head': [-7], 'henge': [-2]}],
                [.6, {'palm_far': carry(over), 'body': [1, 1, 1], 'head': [5], 'jaw': [4], **claw(.1)}],
                # Held over the hero while grit runs out between the fingers.
                [.88, {'palm_far': carry(over-3), 'body': [1, 1, 1], 'head': [6], 'jaw': [7], **claw(.4)}],
                [1, {'palm_far': carry(over-6), 'boulder': [0, 0, down-over+6], 'body': [3, 3, 2], 'head': [9], 'jaw': [12], 'henge': [3], **claw(1)}],
                [1.22, {'palm_far': carry(over-6), 'boulder': [0, 0, down-over+6], 'body': [3, 3, 2], 'head': [8], 'jaw': [4], 'henge': [-1], **claw(.9)}],
                [1.5, {'palm_far': carry(down), 'body': [4, 4, 3], 'head': [10], 'henge': [1]}], [2, {}]],
            'FINGER SWEEP': [[0, {}],
                [.35, {**rake(-14, -7, -6, 12, 18), 'body': [-1, -2, 1], 'head': [-3]}],
                [.7, {**rake(-31, -5, -8, -8, -12), 'body': [-3, -4, 1], 'head': [-6], 'jaw': [4], 'henge': [-2]}],
                [.88, {**rake(-34, -4, -9, -12, -14), 'body': [-4, -4, 1], 'head': [-7], 'jaw': [6], 'henge': [-2]}],
                [1, {**rake(0, 0, 4, 16, 18, 1), 'body': [3, 3, 1], 'head': [6], 'jaw': [11], 'henge': [3]}],
                [1.3, {**rake(15, 0, 6, 18, 20, 1), 'body': [4, 5, 1], 'head': [6]}], [2, {}]],
            # The hand runs on past the hero, hooks its fingers into the road and hauls them back.
            'RETURN SWEEP': [[0, {}],
                [.22, {**rake(17, 0, 6, 18, 20, 1), 'body': [5, 6, 1], 'head': [7], 'jaw': [5], 'henge': [2]}],
                [.6, {**rake(21, -9, -4, -10, 6, 1), 'body': [5, 6, 1], 'head': [3], 'jaw': [3]}],
                [.86, {**rake(20, 0, 2, -14, -16, 1), 'body': [5, 6, 2], 'head': [5], 'jaw': [6], 'henge': [2]}],
                [1, {**rake(0, 0, -4, -18, -20, 1), 'body': [-2, -3, 1], 'head': [-7], 'jaw': [11], 'henge': [-3]}],
                [1.35, {**rake(-20, 0, -6, -16, -18), 'body': [-4, -4, 1], 'head': [-5], 'jaw': [4]}],
                [2, {}]]})
