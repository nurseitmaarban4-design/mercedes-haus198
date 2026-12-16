import cv2,numpy as np,sys,json
import os
U=os.environ.get('BOARDS','source')+'/%s-image.png'
def crop(board,box,name,text=[],up=2,sharpen=True):
  im=cv2.imread(U%board)
  x0,y0,x1,y1=box; c=im[y0:y1,x0:x1].copy()
  if text:
    g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)
    med=cv2.medianBlur(g,21)
    m=np.zeros_like(g)
    for (a,b,cc,d) in text:
      a-=x0;cc-=x0;b-=y0;d-=y0
      sub=((g.astype(int)-med.astype(int))>18)
      m[b:d,a:cc]=sub[b:d,a:cc]*255
    m=cv2.dilate(m,np.ones((5,5),np.uint8),iterations=2)
    c=cv2.inpaint(c,m,7,cv2.INPAINT_TELEA)
  if up!=1:
    c=cv2.resize(c,None,fx=up,fy=up,interpolation=cv2.INTER_LANCZOS4)
    if sharpen:
      bl=cv2.GaussianBlur(c,(0,0),2.0); c=cv2.addWeighted(c,1.35,bl,-0.35,0)
  cv2.imwrite('scenes/%s.png'%name,c)
  return c
if __name__=='__main__':
  for job in json.load(open(sys.argv[1])): crop(**job)
