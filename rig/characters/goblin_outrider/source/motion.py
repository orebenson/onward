"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# The badger rears and the lance swings up out of the way, then both drive forward with the point level.
PREPARE=dict(body=-13,saddle=0,tail=16,hind_far=13,hind=13,fore_far=-26,fore=-12,brock=8,jaw=16,rider=-4,cape=8,leg=-6,arm_far=8,goblin=8,plume=-6,arm_near=26,lance=-34)
MOTION=dict(body=[.8,2.5,3],saddle=[0,0,0],tail=[5,14,-20],hind_far=[0,24,26],hind=[0,-24,34],fore_far=[0,-24,-44],fore=[0,24,-34],
 brock=[1.4,-4,-7],jaw=[1.5,4,14],rider=[1,3,12],cape=[2.5,8,20],leg=[-1,-3,8],arm_far=[1,3,-10],goblin=[-1,-3,-9],plume=[2,7,14],arm_near=[-1.5,-3,-34],lance=[1,2,40])
