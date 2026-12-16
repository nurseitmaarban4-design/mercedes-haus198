import json,cv2,numpy as np
from PIL import Image
from comp import spec,place
import comp
S=2
res=[];minx=miny=1e9;maxx=maxy=-1e9
for p in spec['parts']:
  q=dict(p); 
  for k in ('x','y','w'): q[k]=p[k]*S
  if 'clipY' in q: q['clipY']*=S
  im,x,y=place(q)
  a=np.array(im)
  rgb=a[...,:3][...,::-1].copy(); bl=cv2.GaussianBlur(rgb,(0,0),1.6); rgb=cv2.addWeighted(rgb,1.08,bl,-0.08,0)
  a[...,:3]=rgb[...,::-1]
  im=Image.fromarray(a)
  bb=im.getbbox(); im=im.crop(bb); x+=bb[0]; y+=bb[1]
  im.save('out/engine/%s.webp'%p['id'],'WEBP',quality=86,method=6)
  e=dict(id=p['id'],src='%s.webp'%p['id'],x=round(x/S,1),y=round(y/S,1),w=round(im.width/S,1),h=round(im.height/S,1),z=p['z'],step=p['step'],ex=p.get('ex',0),ey=p.get('ey',0))
  for k in ('cyl','clipY'):
    if k in p: e[k]=round(p[k],1)
  res.append(e)
  minx=min(minx,e['x']);miny=min(miny,e['y']);maxx=max(maxx,e['x']+e['w']);maxy=max(maxy,e['y']+e['h'])
print('assembled bbox',minx,miny,maxx,maxy)
json.dump({'stage':spec['size'],'parts':res},open('out/engine-layout.json','w'),indent=1)
# composites
comp.render(None,'out/assembled.png',bgc=(8,9,10)); comp.render(None,'out/exploded.png',exploded=True,bgc=(8,9,10))
