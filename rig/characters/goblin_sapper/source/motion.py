"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# He leans back under the bomb, then slams it down in front of him. The far arm is solved to stay on the bomb.
PREPARE=dict(torso=-12,keg=4,head=6,arm_near=-14,wrist_near=-8,bomb=6,spark=30,arm_far=-14,wrist_far=-8)
MOTION=dict(torso=[1,3,16],keg=[-1.5,-5,-10],head=[-1,-3,-10],arm_near=[-1.5,-3,50],wrist_near=[1.5,4,14],bomb=[-1,-3,-50],spark=[14,20,-40],
 arm_far=[-1.5,-3,40],wrist_far=[1.5,4,10],foot_far=[0,16,0],foot_near=[0,-16,0])
