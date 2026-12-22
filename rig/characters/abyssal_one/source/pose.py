"""World five. The intermediate keys lift only the active arm.
The other end stays on the ground through the two-link solver.
"""
import json
from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'rig.json'
rig = json.loads(path.read_text())
near, far = 'limb_near_2', 'limb_far_2'
rig['limbs'] = {end: [end[:-2], end[:-2]+'_1'] for end in (near,far)}
rig['prepare'] = {'mantle':-3, 'limb_near':-8, 'limb_near_1':9, 'hood':-7, 'lid':5}
rig['motion']['eye'] = [0.6, 1, 0]
rig['motion']['mantle'] = [0.4, 1, 0]
rig['motion']['hood'] = [0,0,-5]
rig['motion']['lid'] = [0,0,4]

def lash(end, amount):
    # In phase two the inner arm is the focus of both pulses.
    return [[0, {}],
            [.32, {end:[-2,-2,-1], 'mantle':[1,1,1]}],
            [.72, {end:[4,-4,-amount], 'mantle':[-2,-1,-2], 'hood':[-6]}],
            [.89, {end:[3,-3,-amount*.8], 'mantle':[-1,0,-1]}],
            [1, {end:[0,0,0,0,1], 'mantle':[1,0,2]}],
            [1.18, {end:[0,0,-.5], 'mantle':[0,0,3]}],
            [1.55, {'mantle':[0,0,-1]}], [2, {}]]

def pulse(direction):
    return [[0,{}], [.36,{'hood':[6], 'lid':[-4], 'eye':[0,-1,-1]}],
            [.78,{'hood':[-9], 'lid':[7], 'eye':[direction*7,-2,-3,.05]}],
            [1,{'eye':[0,0,0,.1], 'hood':[-11], 'lid':[10]}],
            [1.25,{'hood':[9], 'lid':[-8], 'eye':[-3,0,1,-.04]}], [2,{}]]

flinch = {'mantle':[-1,-1,1], 'hood':[7], 'lid':[-6], 'eye':[2,-1,0]}
rig['stage'] = dict(
    contact=dict(tentacle=near,limb=far,eye='eye'), seams=[], lands={},
    idle=[['breath',{'mantle':[.4,0,.6]}],['lag',{'eye':[1,.35,0]}],
          ['blink',{'hood':[11],'lid':[-10]}]],
    flinch=flinch, stagger=[[0,{}],[.2,flinch],[.7,{'eye':[2]}],[1,{}]],
    enter=[[[0,{end:[2,-2,-5]}],[.65,{'mantle':[0,0,1]}],[1,{}]] for end in (near,far)] +
          [[[0,{'hood':[19],'lid':[-18]}],[.7,{'hood':[-5],'lid':[4]}],[1,{}]]],
    collapse=[[0,{}],[.22,{'eye':[5], 'hood':[-5]}],
              [.6,{'mantle':[-3,-2,5], 'hood':[10], 'lid':[-9]}],
              [1,{'mantle':[-4,-3,10],'hood':[22], 'lid':[-20]}]],
    moves={'LASH':lash(near,8), 'INK JET':lash(near,4),
           'FIRST LIMB':lash(far,5),'SECOND LIMB':lash(far,8),
           'SURGE':pulse(1),'WHIRLPOOL':pulse(-1)})
# The nearer tip crosses in front of the inner arm for the first beat.
# Both targets share y=176. Translate along the ground by their separation.
gap = rig['points']['limb'][0] - rig['points']['tentacle'][0]
rig['stage']['moves']['FIRST LIMB'] = [
    [0,{}], [.35,{near:[4,-4,-10]}],
    [.72,{near:[6,gap+5,-14],far:[-2,-2,-2]}],
    [1,{near:[0,gap,0,0,1],far:[0,-4,-3]}],
    [1.4,{near:[5,-12,-10]}], [2,{}]]
# Follow-up starts from the preceding contact. Lift before drawing back.
rig['stage']['moves']['SECOND LIMB'][1][1][near]=[3,gap+7,-12]
path.write_text(json.dumps(rig,indent=2)+'\n')
