import cv2,numpy as np
from PIL import Image
a=np.array(Image.open(__import__('os').environ.get('BOARDS','source')+'/0c8bda9c-image.png'))
mask=(a[...,3]>40).astype(np.uint8)*255
mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
n,lab,st,cen=cv2.connectedComponentsWithStats(mask)
def save(name,m):
  ys,xs=np.where(m)
  y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
  out=a[y0:y1,x0:x1].copy()
  out[...,3]=np.where(m[y0:y1,x0:x1],a[y0:y1,x0:x1,3],0)
  Image.fromarray(out).save('parts/%s.png'%name)
  print(name,x0,y0,x1-x0,y1-y0)
L=lambda i:lab==i
yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
P={'valve-cover':1,'engine-ref':2,'valve-cover-gasket':3,'head':18,'block':30,'intake':41,'exhaust':45,
 'timing-chain':34,'tensioner':42,'water-pump':28,'fan':44,'alternator':46,'oil-pan':57,'oil-pan-gasket':67,
 'head-gasket':70,'distributor':56,'plug-wires':48,'injection-pump':61,'pulley-a':62,'pulley-b':63,'pulley-c':74,
 'rockers':27,'carbs':55,'bracket':47,'oil-pickup':49,'oil-cooler':59,'coil':60}
for k,v in P.items(): save(k,L(v))
save('crankshaft',L(36)&(yy>578))
save('rod-2',L(36)&(yy<=578))
for i,l in enumerate([35,37,38,39,40]): save('rod-%d'%([1,3,4,5,6][i]),L(l))
# camshaft: top of label 12
m=L(12); save('camshaft',m&(yy<140))
# pistons split
m=L(32); cols=m.any(axis=0); 
xs=np.where(cols)[0]
# find gaps
segs=[];s=xs[0];p=xs[0]
for x in xs[1:]:
  if x>p+2: segs.append((s,p)); s=x
  p=x
segs.append((s,p)); print('piston segs',segs)
for i,(s0,s1) in enumerate(segs): save('piston-%d'%(i+1),m&(xx>=s0)&(xx<=s1))
# small components: springs and valves (y 190-320, x 1040-1530)
for i in range(1,n):
  x,y,w,h,ar=st[i]
  if 190<y<330 and x>1040 and ar>300: print('small',i,x,y,w,h,ar)
m=L(36)&(yy<=578)&(xx<980); save('rod-2',m)
m=L(32); colsum=m.sum(axis=0).astype(float)
bounds=[839]
for k in range(1,6):
  c=839+k*(1257-839)/6; lo,hi=int(c-15),int(c+15)
  bounds.append(lo+int(np.argmin(colsum[lo:hi])))
bounds.append(1257)
for i in range(6): save('piston-%d'%(i+1),m&(xx>=bounds[i])&(xx<bounds[i+1]))
reg=lambda x0,y0,x1,y1:(mask>0)&(xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)
save('springs',reg(1040,200,1250,258)); save('valves',reg(1280,190,1525,290))
