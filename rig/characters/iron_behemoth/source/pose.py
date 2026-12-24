"""Stage keys. The boot and both hammers are limb ends, so the leg and arms are solved to them and every
base stays flat. Sleeves only slide along their own rods, since a piston cannot bend."""
import math


def write(rig):
    b = rig['bones']
    rig['points'] = dict(body=[9.2, 5.2, 211.8, 189.8], bar=[110.5, 5.2], hit=[211.8, 97.5], core=[110.5, 97.5],
                         feet=[43.2, 194.8, 189.8], low=[194.5, 188], ankle=[191, 184], knee=[164, 130])
    for p in rig['colossal']:
        p.pop('swap', None)
    rig['colossal'][1]['swap'] = {'knee': 'knee_hot'}
    rig['limbs'] = {'boot': ['thigh', 'shin'], 'hammer_near': ['arm_near', 'ram_near'], 'hammer_far': ['arm_far', 'ram_far']}
    rig['prepare'] = {'body': -3, 'head': -5, 'jaw': 5, 'needle': 40}
    rig['motion'].update(body=[.5, 1, 3], head=[.8, 1, 5], jaw=[.5, 1, 4], needle=[4, 6, 50])

    def slide(rod, end, by):                       # a sleeve travels along its rod; positive is toward the foot or hammer
        x, y = b[end][0]-b[rod][0], b[end][1]-b[rod][1]
        l = math.hypot(x, y)
        return [0, round(x/l*by, 2), round(y/l*by, 2)]

    leg, near, far = (lambda by: slide('shin', 'boot', by)), (lambda by: slide('ram_near', 'hammer_near', by)), (lambda by: slide('ram_far', 'hammer_far', by))
    puff = lambda grow, up=0: [0, -up*.4, -up, grow]
    planted = [0, 0, 0, 0, 1]
    # Phase 2 frames the seized knee, so both faces come down on that lane, 54 units above the road.
    hit = lambda bone: [0, round(166-b[bone][0], 1), round(134-23-b[bone][1], 1), 0, 1]
    near_hit, far_hit = hit('hammer_near'), hit('hammer_far')
    over = lambda h, dx, dy, turn=0: [turn, round(h[1]+dx, 1), round(h[2]+dy, 1), 0, 1]
    flinch = {'body': [-2, -1, 0], 'head': [-5], 'jaw': [7], 'needle': [30], 'steam': puff(.25)}
    rig['stage'] = dict(
        contact=dict(ankle='boot', knee='knee'), seams=[], lands={'PISTON STOMP': 1, 'HAMMER': 1, 'TWIN HAMMER': 1},
        idle=[['breath', {'body': [.5, 0, .5], 'head': [-.6], 'stacks': [0, 0, -.6], 'steam': [0, 0, -1, .12]}],
              ['lag', {'jaw': [1.2], 'needle': [9], 'sleeve_far': far(1)}]],
        flinch=flinch, stagger=[[0, {}], [.2, flinch], [.7, {'head': [3], 'needle': [-12]}], [1, {}]],
        enter=[[[0, {'head': [14], 'body': [2, 0, 2], 'needle': [-50], 'steam': puff(-.8)}],
                [.6, {'head': [-4], 'jaw': [8], 'needle': [30], 'steam': puff(.3, 3)}], [1, {}]],
               # The knee seizes: the body drops onto it and the valve blows.
               [[0, {'body': [4, 2, 4], 'head': [8], 'steam': puff(-.6), 'sleeve': leg(5)}],
                [.45, {'body': [-3, -1, 0], 'head': [-9], 'jaw': [12], 'needle': [80], 'steam': puff(.9, 7), 'sleeve': leg(-3)}], [1, {}]]],
        # Pressure falls first, then the boiler sinks between its own planted feet and hammers.
        collapse=[[0, {}], [.2, {'head': [-8], 'jaw': [12], 'needle': [95], 'steam': puff(1, 8)}],
                  [.6, {'body': [4, 3, 6], 'head': [13, 2, 4], 'jaw': [16], 'needle': [-40], 'steam': puff(-.4), 'stacks': [-5]}],
                  [1, {'body': [6, 4, 11], 'head': [21, 3, 7], 'jaw': [18], 'needle': [-75], 'steam': puff(-.95), 'stacks': [-11, -1, 2]}]],
        moves={
            # The sleeve draws the rod in and lifts the boot, holds at full pressure, then drives it flat.
            'PISTON STOMP': [[0, {}],
                [.3, {'boot': [0, -1, -4], 'body': [1, 1, 1], 'head': [4], 'sleeve': leg(3), 'needle': [15]}],
                [.7, {'boot': [-7, -4, -20], 'body': [-5, -5, -2], 'head': [-7], 'jaw': [4], 'sleeve': leg(-4), 'needle': [70], 'steam': puff(-.4)}],
                [.88, {'boot': [-8, -3, -23], 'body': [-6, -5, -2], 'head': [-8], 'jaw': [8], 'sleeve': leg(-5), 'needle': [95], 'steam': puff(-.5)}],
                [1, {'boot': planted, 'body': [4, 4, 2], 'head': [7], 'jaw': [12], 'sleeve': leg(6), 'needle': [-20], 'steam': puff(.5, 4), 'stacks': [0, 0, 2]}],
                [1.2, {'boot': planted, 'body': [5, 4, 3], 'head': [8], 'jaw': [5], 'sleeve': leg(4), 'needle': [-35], 'steam': puff(.7, 7)}],
                [1.6, {'body': [1, 1, 1], 'head': [2], 'sleeve': leg(1), 'needle': [-10], 'steam': puff(.2, 2)}], [2, {}]],
            # The knee vents, then the far hammer falls alone.
            'HAMMER': [[0, {}],
                [.3, {'steam': puff(.8, 5), 'body': [1, 0, 2], 'head': [3], 'needle': [30], 'hammer_far': [0, 2, 2], 'sleeve_far': far(2)}],
                [.7, {'hammer_far': over(far_hit, 24, -36, -8), 'sleeve_far': far(-3), 'body': [-6, -5, -2], 'head': [-12, -3, -3], 'needle': [70], 'steam': puff(.4, 3)}],
                [.88, {'hammer_far': over(far_hit, 24, -39, -8), 'sleeve_far': far(-4), 'body': [-7, -5, -2], 'head': [-14, -3, -3], 'jaw': [4], 'needle': [85], 'steam': puff(.2, 1)}],
                [1, {'hammer_far': far_hit, 'sleeve_far': far(4), 'body': [-3, -4, 0], 'head': [-9, -4, -2], 'jaw': [10], 'needle': [20], 'steam': puff(-.4)}],
                [1.3, {'hammer_far': far_hit, 'body': [-2, -3, 0], 'head': [-6, -3, -2], 'steam': puff(-.4)}], [2, {}]],
            # The far hammer springs home on its own rod while the near one is already going up.
            'TWIN HAMMER': [[0, {}],
                [.18, {'hammer_far': over(far_hit, 12, -13, -5), 'sleeve_far': far(-5), 'hammer_near': [0, 1, -2], 'sleeve_near': near(4), 'body': [0, -2, 1], 'head': [-4], 'needle': [35], 'steam': puff(.7, 5)}],
                [.45, {'hammer_far': [3, 3, 3], 'sleeve_far': far(3), 'hammer_near': [-6, 14, -44], 'sleeve_near': near(-5), 'body': [-4, -4, -1], 'head': [-5], 'needle': [60], 'steam': puff(.4, 3)}],
                [.7, {'hammer_near': over(near_hit, -6, -40, -10), 'sleeve_near': near(-6), 'body': [-7, -5, -2], 'head': [-7], 'needle': [85], 'steam': puff(.1)}],
                [.88, {'hammer_near': over(near_hit, -6, -43, -10), 'sleeve_near': near(-7), 'body': [-8, -5, -2], 'head': [-8], 'jaw': [6], 'needle': [95]}],
                [1, {'hammer_near': near_hit, 'sleeve_near': near(6), 'body': [3, 3, 1], 'head': [4], 'jaw': [13], 'needle': [-30], 'steam': puff(-.3)}],
                [1.18, {'hammer_near': near_hit, 'sleeve_near': near(3), 'body': [4, 3, 2], 'head': [5], 'jaw': [6], 'needle': [-40], 'steam': puff(.9, 7)}],
                [1.42, {'hammer_near': over(near_hit, -14, -11, -6), 'sleeve_near': near(-5), 'body': [1, 1, 1], 'steam': puff(.5, 4)}],
                [1.75, {'hammer_near': [0, 2, -5], 'sleeve_near': near(2)}], [2, {}]]})
