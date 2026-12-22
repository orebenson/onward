"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# Both ice fists go up over the horns, the chest opens, then everything drops on the hero.
PREPARE=dict(body=-10,arm_far=-104,fist_far=-26,arm_near=-128,fist_near=-34,shield=60,head=-6,jaw=18,leg_far=0,leg_near=0)
MOTION=dict(body=[1,3,16],arm_far=[-1.5,-10,-24],fist_far=[1.5,-6,-10],arm_near=[1.5,12,-52],fist_near=[-1.5,-10,-14],shield=[0,-4,36],head=[-1,-2,-10],jaw=[1.5,3,16],leg_far=[0,14,0],leg_near=[0,-14,0])
