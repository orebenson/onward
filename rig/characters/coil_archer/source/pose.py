"""Run after build.py. The arrow has left the grip at beat one."""
from pathlib import Path
import json

path=Path(__file__).resolve().parents[1]/'rig.json'
c=json.loads(path.read_text())
c['tension']={'cord_upper':dict(bone='upper',tip=[191,56]),'cord_lower':dict(bone='lower',tip=[110,174]),'arrow':dict(bone='bow',tip=[166,143],rigid=True)}
c['motion'].update(hood=[1.6,3,0],torso=[.6,1,0],elbow=[-1,2,0])
c['prepare']=dict(upper=-8,lower=6,elbow=20,draw=-10)
c['acts']=dict(
    idle=dict(lag=dict(hood=.5,elbow=.7),breath={},track=dict(hood=.32)),
    loose=dict(rests='bow',release='arrow',track={'hood':.3},swell={},
               at=[0,.27,.62,.84,.96,1,1.16,1.39,1.85,2],
               turn=dict(torso=[0,3,-3,-4,-3,0,2,1,0,0],
                         hood=[0,-5,3,5,4,0,-4,-2,0,0],
                         elbow=[0,-5,14,21,20,0,4,-5,0,0],
                         draw=[0,4,-11,-17,-16,0,-9,-4,0,0],
                         fingers=[0,2,-3,-4,-4,0,9,8,0,0],
                         bow=[0,-5,1,4,3,0,3,-2,0,0],
                         upper=[0,2,-6,-9,-9,0,4,-1,0,0],
                         lower=[0,-2,5,8,8,0,-3,1,0,0])),
    stagger=dict(at=[0,.28,.7,1],turn=dict(torso=[0,-9,3,0],hood=[0,-9,4,0],elbow=[0,12,3,0]),swell={}),
    defeat=dict(at=[0,.2,.75,1],turn=dict(torso=[0,-6,12,19],hood=[0,-8,15,22],bow=[0,4,-21,-33],elbow=[0,-2,9,17]),swell={}))
path.write_text(json.dumps(c,indent=2)+'\n')
