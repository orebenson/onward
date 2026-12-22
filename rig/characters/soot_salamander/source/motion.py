"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# It rears off its front feet with the torch tail low and the jaw open, then whips forward and bites.
PREPARE=dict(tail=-20,hind_far=12,fore_far=-20,body=-12,hind=12,coals=-4,fore=-14,gills=-8,jaw=20,head=-4)
MOTION=dict(tail=[5,12,26],hind_far=[0,26,28],fore_far=[0,-26,-48],body=[.8,2.5,5],hind=[0,-26,34],coals=[.6,1.5,4],fore=[0,26,-40],gills=[2,-4,4],jaw=[1.5,4,14],head=[-1,2,-4])
