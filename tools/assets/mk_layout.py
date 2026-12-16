import json
OY=600
OX=280
parts=[
# id, src, x,y,w, z, step, extra
dict(id="crankshaft",src="crankshaft",x=310,y=600,w=420,sk=-0.28,z=1,step=2,ex=0,ey=200),
dict(id="oil-pan",src="oil-pan",x=345,y=612,w=395,sk=-0.27,z=2,step=2,ex=0,ey=340),
dict(id="block",src="block",x=280,y=370,w=457,z=10,step=1,ex=0,ey=0),
dict(id="head-gasket",src="head-gasket-w",x=280,y=370,w=457,z=11,step=5,ex=0,ey=-370),
dict(id="intake",src="intake",x=360,y=215,w=330,flip=True,sk=-0.14,z=8,step=8,ex=430,ey=-330),
dict(id="head",src="head",x=290,y=293,w=450,z=12,step=5,ex=0,ey=-490),
dict(id="valvetrain-springs",src="springs",x=362,y=368,w=240,sk=-0.136,z=13,step=6,ex=0,ey=-560),
dict(id="valvetrain-rockers",src="rockers",x=372,y=352,w=255,sk=-0.136,z=13.5,step=6,ex=0,ey=-610),
dict(id="camshaft",src="camshaft",x=318,y=338,w=385,sk=-0.12,z=14,step=6,ex=0,ey=-670),
dict(id="valve-cover",src="valve-cover",x=318,y=258,w=452,z=16,step=11,ex=0,ey=-800),
dict(id="exhaust",src="exhaust",x=362,y=452,w=345,sk=-0.16,z=15,step=8,ex=440,ey=30),
dict(id="timing-chain",src="timing-chain",x=290,y=345,w=150,z=15,step=7,ex=-220,ey=-60,sx=0.6),
dict(id="injection-pump",src="injection-pump",x=420,y=545,w=95,z=15,step=9,ex=420,ey=240),
dict(id="water-pump",src="water-pump",x=265,y=440,w=110,z=17,step=10,ex=-290,ey=20),
dict(id="alternator",src="alternator",x=262,y=500,w=95,z=18,step=10,ex=-280,ey=150),
dict(id="pulley",src="pulley-a",x=307,y=584,w=70,sx=0.6,z=18,step=10,ex=-260,ey=260),
dict(id="fan",src="fan",x=254,y=403,w=150,sx=0.55,z=19,step=10,ex=-380,ey=-30),
]
# pistons/rods: bore centers in block-crop units
bores=[(89,84,66),(154,69,63),(217,55,61),(276,42,58),(329,31,56),(382,20,54)]
for i,(bx,by,bw) in enumerate(bores):
  pw=bw*0.86; ph=pw*73/70
  px=280+bx-pw/2; py=370+by-ph*0.18
  rw=pw*0.82; rh=rw*145/59
  parts.append(dict(id="piston-%d"%(i+1),src="piston-%d"%(i+1),x=px,y=py,w=pw,z=10.5,step=3,ex=0,ey=-280,cyl=i+1,clipY=370+by+2))
  parts.append(dict(id="rod-%d"%(i+1),src="rod-%d"%(i+1),x=280+bx-rw/2,y=py+ph*0.45,w=rw,z=10.4,step=3,ex=0,ey=-280,cyl=i+1,clipY=370+by+2))
for p in parts: p['y']+=OY; p['x']+=OX
for p in parts:
  if 'clipY' in p: p['clipY']+=OY
json.dump({"size":[1500,1800],"parts":parts},open('layout.json','w'),indent=0)
