"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# It draws the censer back while the crown flares, then flings the chain forward and the fire leaves the bowl.
PREPARE=dict(robe=-9,hem=9,head=-4,flames=8,arm_far=-30,censer=62,hand_far=0,arm_near=30,hand_near=10)
MOTION=dict(robe=[1.2,3,11],hem=[-1.2,1,-11],head=[-1,-2,-5],flames=[4,-7,-14],arm_far=[-2,-3,-8],censer=[5,11,-58],hand_far=[0,0,0],arm_near=[2,5,-22],hand_near=[1,3,-8])
