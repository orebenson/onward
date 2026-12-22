"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# The wind-up swings the lid aside and heaves the headstone back, so the bare ribs are the cue.
PREPARE=dict(torso=-7,head=5,arm_far=-34,hammer=-26,hand_far=0,arm_near=92,lid=-78,hand_near=0)
MOTION=dict(torso=[1,3,9],head=[-1,-2,-5],arm_far=[-1.5,-4,20],hammer=[0,-2,46],hand_far=[0,0,0],arm_near=[1.5,4,70],lid=[-1.5,-4,-68],hand_near=[0,0,0],foot_far=[0,11,0],foot_near=[0,-11,0])
