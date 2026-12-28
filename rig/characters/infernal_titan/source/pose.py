"""Stage keys. The heel and the fist are limb ends, so leg and arm are solved to them and both land flat on the road.
Pressure is drawn by swelling only loose parts (elbow, cuff), because growth above a limb would lift its base."""


def write(rig):
    rig['points'] = dict(heel=[146, 184], fist=[198, 184])
    for p in rig['colossal']:
        p.pop('swap', None)
    rig['colossal'][1]['swap'] = {'fist': 'fist_burst'}
    rig['limbs'] = {'foot': ['thigh', 'shin'], 'fist': ['arm_far', 'reach_far']}
    rig['prepare'] = {'body': -3, 'head': -5, 'jaw': 5}
    rig['motion'].update(body=[.5, 1, 3], head=[.8, 1, 5], jaw=[.5, 1, 4], crown=[.4, .8, -2])

    planted = [0, 0, 0, 0, 1]
    swell = lambda n: [0, 0, 0, n]

    def plates(n):                                 # the heel's shells ride up and apart; 1 is wide open
        return {'heel_plate': [-9*n, -2.4*n, -3*n], 'arch_plate': [0, 0, -5*n], 'toe_plate': [9*n, 2.4*n, -3*n]}

    def fingers(n, up=0):                          # columns slide up into the palm by up, and part to show the core
        return {'knuckle_1': [0, -2.4*n, -up], 'knuckle_2': [0, 0, -up], 'knuckle_3': [0, 2.4*n, -up], 'thumb': [0, -1.6*n, -up]}

    # The palm drives five units past the contact while the finger columns stay level on the road.
    sunk = 5
    embed = lambda n: {'fist': [0, 0, sunk, 0, 1], **fingers(n, sunk)}
    flinch = {'body': [-2, -1, 0], 'head': [-5], 'jaw': [7], 'crown': [-2], 'cuff': swell(.12)}
    rig['stage'] = dict(
        contact=dict(heel='foot', fist='knuckle_2'), seams=[['cuff', [198, 141]], ['arch_plate', [140, 172]]],
        lands={'HEEL SPARKS': 1, 'FIST': 1, 'LAVA BURST': 1},
        idle=[['breath', {'body': [.4, 0, .6], 'head': [-.6]}], ['lag', {'jaw': [1.2], 'crown': [.5], 'arch_plate': [0, 0, -.5]}],
              ['beat', {'cuff': swell(.05), 'elbow': swell(.03)}]],
        flinch=flinch, stagger=[[0, {}], [.2, flinch], [.7, {'head': [3], 'crown': [1]}], [1, {}]],
        enter=[[[0, {'head': [13, 0, 3], 'jaw': [-3], 'body': [2, 0, 3], **plates(.7)}], [.6, {'head': [-4], 'jaw': [9]}], [1, {}]],
               # The crust on the fist bursts and the arm jolts under its own pressure.
               [[0, {'body': [3, 1, 3], 'head': [8], 'cuff': swell(.3), **fingers(1)}],
                [.45, {'body': [-3, -2, 0], 'head': [-9], 'jaw': [13], 'crown': [-3], 'elbow': swell(.12), **fingers(.4)}], [1, {}]]],
        # The melt drains: he sags between his own planted feet and fist, and the columns lean over.
        collapse=[[0, {}], [.2, {'head': [-8], 'jaw': [13], 'body': [-2, -1, 0], 'crown': [-3], 'cuff': swell(.25)}],
                  [.6, {'body': [4, 2, 7], 'head': [11, 1, 4], 'jaw': [9], 'crown': [-7, 0, 2], 'cuff': swell(-.2)}],
                  [1, {'body': [6, 3, 11], 'head': [19, 2, 8], 'jaw': [3], 'crown': [-12, -1, 5], 'cuff': swell(-.3), **plates(.3)}]],
        moves={
            # The heel lifts and its plates separate over the melt, then the stamp shuts them.
            'HEEL SPARKS': [[0, {}],
                [.3, {'foot': [0, -1, -4], 'body': [1, 1, 1], 'head': [4], **plates(.3)}],
                [.7, {'foot': [-6, -4, -19], 'body': [-4, -4, -1], 'head': [-7], 'jaw': [5], 'crown': [-2], **plates(.9)}],
                [.88, {'foot': [-7, -3, -22], 'body': [-5, -4, -1], 'head': [-8], 'jaw': [9], 'crown': [-2], **plates(1.1)}],
                [1, {'foot': planted, 'body': [3, 3, 2], 'head': [7], 'jaw': [12], 'crown': [3], **plates(0)}],
                [1.2, {'foot': planted, 'body': [4, 3, 3], 'head': [8], 'jaw': [5], 'crown': [1], **plates(.45)}],
                [1.6, {'body': [1, 1, 1], 'head': [2], **plates(.15)}], [2, {}]],
            # Pressure climbs from elbow to cuff to fingers, then the whole arm falls.
            'FIST': [[0, {}],
                [.25, {'fist': [0, -1, -4], 'elbow': swell(.16), 'body': [-1, -1, 1], 'head': [3]}],
                [.6, {'fist': [-8, -5, -24], 'elbow': swell(.06), 'cuff': swell(.28), 'body': [-4, -4, 0], 'head': [-6], 'jaw': [4], **fingers(.4)}],
                [.88, {'fist': [-10, -5, -31], 'cuff': swell(.12), 'body': [-5, -5, 0], 'head': [-9], 'jaw': [8], 'crown': [-2], **fingers(1)}],
                [1, {**embed(0), 'cuff': swell(-.15), 'body': [4, 4, 2], 'head': [7], 'jaw': [12], 'crown': [3]}],
                [1.3, {**embed(0), 'body': [4, 4, 3], 'head': [7], 'jaw': [4]}], [2, {}]],
            # The fist stays in the road. He leans on it and forces the melt down the arm until the ground splits.
            'LAVA BURST': [[0, {}],
                [.25, {**embed(0), 'elbow': swell(.2), 'body': [3, 3, 2], 'head': [4], 'jaw': [3]}],
                [.55, {**embed(.3), 'elbow': swell(.04), 'cuff': swell(.34), 'body': [4, 5, 3], 'head': [6], 'jaw': [5]}],
                [.86, {**embed(1), 'cuff': swell(.14), 'body': [5, 6, 4], 'head': [9], 'jaw': [2], 'crown': [2]}],
                [1, {**embed(1.3), 'cuff': swell(-.2), 'body': [-2, -2, 0], 'head': [-9], 'jaw': [14], 'crown': [-4]}],
                [1.3, {**embed(1), 'cuff': swell(-.1), 'body': [-2, -2, 0], 'head': [-7], 'jaw': [9], 'crown': [-2]}],
                [1.65, {'fist': [-3, -2, -6], 'body': [-1, -1, 0], 'head': [-2], **fingers(.3)}], [2, {}]]})
