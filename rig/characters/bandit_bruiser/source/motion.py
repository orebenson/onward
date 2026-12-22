"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# The wind-up swings the wheel aside and lifts the club overhead, so the open belly is the cue.
PREPARE=dict(torso=-7,sack=5,head=5,pot=0,beard=6,scarf=0,arm_far=-58,hand_far=40,club=-5,arm_near=60,vambrace_near=-40,wheel=16,lid=-14)
MOTION=dict(torso=[1,3,9],sack=[-1.5,-5,-8],head=[-1,-2,-6],pot=[.6,1.5,5],beard=[1.5,4,9],scarf=[1,2,5],
 arm_far=[-1.5,-5,26],hand_far=[-2,-4,38],club=[0,0,16],arm_near=[1.5,4,40],vambrace_near=[-1.5,-4,-25],wheel=[0,0,-8],lid=[0,0,-6],
 boot_far=[0,12,0],boot_near=[0,-12,0])
