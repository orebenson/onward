"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# It sinks onto its haunches with the tail mace high, then springs with claws and sabres first.
PREPARE=dict(tail=22,hind_far=14,fore_far=-22,body=-11,hind=12,ridge=-4,fore=-8,ruff=4,jaw=18,head=8)
MOTION=dict(tail=[6,12,-30],hind_far=[0,24,30],fore_far=[0,-24,-52],body=[.8,2.5,4],hind=[0,-24,38],ridge=[.4,1,4],fore=[0,24,-42],ruff=[1,-3,-4],jaw=[1.5,3,20],head=[1,-2,-8])
