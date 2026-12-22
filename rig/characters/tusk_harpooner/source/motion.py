"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# He leans back with the point high and the float out for balance, then his whole weight follows the harpoon.
PREPARE=dict(body=-10,arm_far=-26,float=-14,foot_far=0,foot_near=0,fish=10,hood=2,head=6,tusks=0,arm_near=28,harpoon=-32)
MOTION=dict(body=[1,3,13],arm_far=[-1.5,-6,-22],float=[2.5,9,-14],foot_far=[0,15,0],foot_near=[0,-15,0],fish=[2.5,9,-20],hood=[0,0,2],head=[-1,-2,-10],tusks=[0,0,0],arm_near=[1.5,4,-46],harpoon=[-1,-3,44])
