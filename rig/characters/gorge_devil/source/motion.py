"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# The cleaver goes up behind the horns while the stomach opens wide, then the chop lands and the stomach snaps shut.
PREPARE=dict(arm_far=-30,leg_far=0,leg_near=0,body=-9,belly_jaw=14,head=4,cleaver=184,arm_near=-172)
MOTION=dict(arm_far=[-1.5,-8,18],leg_far=[0,15,0],leg_near=[0,-15,0],body=[1,3,12],belly_jaw=[2.5,4,-3],head=[-1.5,-3,-6],cleaver=[-1.5,-4,222],arm_near=[1.5,8,-90])
