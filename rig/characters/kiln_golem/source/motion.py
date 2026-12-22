"""Joint angles in degrees. prepare is the full wind-up, motion lists idle, walk and strike (contact at full strike)."""
# Only the anvil goes up, over the chimney, while the tongs reach out for balance. Then it drops on the hero.
PREPARE=dict(body=-10,arm_far=-44,tongs=-20,arm_near=-136,anvil=-28,grate=-14,chimney=6,leg_far=0,leg_near=0)
MOTION=dict(body=[1,3,16],arm_far=[-1.5,-10,14],tongs=[1.5,-6,12],arm_near=[1.5,12,-62],anvil=[-1.5,-10,-12],grate=[1.5,5,-16],chimney=[-1,-3,-10],leg_far=[0,14,0],leg_near=[0,-14,0])
