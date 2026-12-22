"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# It rears with both wings high and the jaw wide, then folds them and dives behind the skull mask.
PREPARE=dict(body=-20,head=-6,jaw=20,wing=26,wing_far=-26,foot=16,lantern=20)
MOTION=dict(body=[1.5,5,16],head=[-1.5,-3,4],jaw=[2,4,-6],wing=[9,20,-60],wing_far=[-9,-20,30],foot=[3,7,22],lantern=[4,9,18])
