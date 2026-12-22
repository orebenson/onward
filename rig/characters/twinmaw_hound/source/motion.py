"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# Both heads rear back with the jaws open, then the low one bites and the high one snaps down over it.
PREPARE=dict(tail=-16,hind_far=14,fore_far=-24,body=-12,hind=14,fore=-18,neck_far=-16,jaw_far=26,head_far=-8,neck=-20,jaw=28,head=4)
MOTION=dict(tail=[5,10,-20],hind_far=[0,28,30],fore_far=[0,-28,-50],body=[.8,2.5,6],hind=[0,-28,36],fore=[0,28,-42],neck_far=[2,-4,24],jaw_far=[3,6,4],head_far=[-2,3,10],neck=[-1.5,4,8],jaw=[1.5,4,10],head=[1,-3,-8])
