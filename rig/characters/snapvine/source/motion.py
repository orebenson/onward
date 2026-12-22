"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# The neck coils back and the trap gapes, then the whole stalk whips forward and it shuts on the hero.
PREPARE=dict(bulb=-6,neck=-16,nape=-10,head=8,jaw=26,tongue=-10,crest=-14,leaf_near=-18,leaf_back=12,leaf_far=-14,root_far_back=6,root_near_back=6,root_far_front=6,root_near_front=6)
MOTION=dict(bulb=[.7,2,8],neck=[-1.6,-3,40],nape=[1.4,3,-14],head=[-1.2,-2,-20],jaw=[2.5,5,-7],tongue=[3,6,4],crest=[2,5,16],leaf_near=[2,8,26],leaf_back=[-2,-6,-18],leaf_far=[2,6,-20],
 root_far_back=[0,12,-8],root_far_front=[0,-12,-8],root_near_back=[0,-13,-8],root_near_front=[0,13,-8])
