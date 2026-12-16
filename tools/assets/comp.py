import json,sys,math
from PIL import Image
spec=json.load(open('layout.json'))
W,H=spec['size']
def place(p,exploded=False):
  import os
  srcp='parts4x/%s.png'%p['src'] if os.path.exists('parts4x/%s.png'%p['src']) else 'parts/%s.png'%p['src']
  im=Image.open(srcp).convert('RGBA')
  w=p['w'];h=round(im.height*w/im.width*p.get('sy',1))
  ww=round(w*p.get('sx',1))
  im=im.resize((ww,h),Image.LANCZOS)
  if p.get('flip'): im=im.transpose(Image.FLIP_LEFT_RIGHT)
  x,y=p['x'],p['y']
  sk=p.get('sk',0)
  if sk:
    off=min(0,sk*ww); nh=int(h+abs(sk*ww))+1
    im=im.transform((ww,nh),Image.AFFINE,(1,0,0,-sk,1,off),resample=Image.BICUBIC)
    y+=off
  if p.get('rot'):
    cx,cy=x+im.width/2,y+im.height/2
    im=im.rotate(-p['rot'],expand=True,resample=Image.BICUBIC); x,y=cx-im.width/2,cy-im.height/2
  if exploded: x+=p.get('ex',0);y+=p.get('ey',0)
  return im,int(x),int(y)
def render(upto=None,out='comp.png',exploded=False,bgc=(14,15,17),hl=None):
  c=Image.new('RGBA',(W,H),bgc+(255,))
  for p in sorted(spec['parts'],key=lambda p:p['z']):
    if upto is not None and p['step']>upto: continue
    if 'clipY' in p and not exploded: continue
    im,x,y=place(p,exploded)
    c.alpha_composite(im,(x,y))
  c.convert('RGB').save(out)
if __name__=='__main__':
  render(int(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1]!='-' else None, exploded=len(sys.argv)>2, out=sys.argv[3] if len(sys.argv)>3 else 'comp.png')
