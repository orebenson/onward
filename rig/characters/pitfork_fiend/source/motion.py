"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# He heaves the trident up over his shoulder, wings flapping, then stabs down past his own feet.
PREPARE=dict(wing_far=-14,tail=-18,arm_far=-40,leg_far=0,leg_near=0,wing=16,body=-12,head=4,trident=-34,arm_near=-34)
MOTION=dict(wing_far=[-4,-10,12],tail=[5,10,20],arm_far=[-1.5,-10,10],leg_far=[0,20,0],leg_near=[0,-20,0],wing=[4,10,-14],body=[1,3,17],head=[-1.2,-3,-8],trident=[-1.5,-3,62],arm_near=[1.5,5,-68])
