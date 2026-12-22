"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# The cage tips back on its hind legs with one long arm raised, then rocks forward and rakes down.
PREPARE=dict(leg_back_far=8,leg_front_far=-12,cage=-9,soul=-6,arm_far=-26,bars=0,leg_back=9,leg_front=-16,arm_near=-78)
MOTION=dict(leg_back_far=[-1,-13,-8],leg_front_far=[-1,13,-16],cage=[1,2,8],soul=[4,7,6],arm_far=[-4,-8,20],bars=[0,0,0],leg_back=[-1,13,-8],leg_front=[-1,-13,-14],arm_near=[3,8,24])
