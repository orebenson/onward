"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# It rears back on its heels with the jaws wide, then throws itself forward and bites.
PREPARE=dict(tail=-16,leg_far=10,fin_far=-34,body=-15,dorsal=-6,leg_near=14,jaw=26,head=-9,kelp=10,fin_near=-40)
MOTION=dict(tail=[7,13,20],leg_far=[0,30,-34],fin_far=[6,14,46],body=[1,3,9],dorsal=[1,2,5],leg_near=[0,-30,30],jaw=[2,5,-24],head=[-1,-2,5],kelp=[3,7,-14],fin_near=[-6,-14,52])
