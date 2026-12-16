import json, os, sys, cv2, numpy as np
sys.path.insert(0, '/home/claude/work/upscale'); sys.path.insert(0, '/home/claude/work')
from upscale import load, run
U = '/mnt/user-data/uploads/%s-image.png'
jobs = {}
for f in ['jobs1.json', 'jobs2.json', 'jobs3.json']:
    for j in json.load(open('/home/claude/work/' + f)): jobs[j['name']] = j
jobs['ext-profile'] = {'board': '8e2a32de', 'box': [858, 838, 1427, 985], 'name': 'ext-profile'}
used = sys.argv[1].split(',')
OUT = '/home/claude/work/hq'; os.makedirs(OUT, exist_ok=True)
sess = load('/home/claude/work/upscale/standard.onnx')
def crop1x(j):
    im = cv2.imread(U % j['board']); x0, y0, x1, y1 = j['box']; c = im[y0:y1, x0:x1].copy()
    if j.get('text'):
        g = cv2.cvtColor(c, cv2.COLOR_BGR2GRAY); med = cv2.medianBlur(g, 21); m = np.zeros_like(g)
        for (a, b, cc, d) in j['text']:
            a -= x0; cc -= x0; b -= y0; d -= y0
            a, b = max(a, 0), max(b, 0)
            sub = ((g.astype(int) - med.astype(int)) > 18); m[b:d, a:cc] = sub[b:d, a:cc] * 255
        m = cv2.dilate(m, np.ones((5, 5), np.uint8), iterations=2); c = cv2.inpaint(c, m, 7, cv2.INPAINT_TELEA)
    return c
for n in used:
    dst = f'{OUT}/{n}.png'
    if os.path.exists(dst): continue
    c = crop1x(jobs[n]); o = run(sess, c); cv2.imwrite(dst, o); print(n, c.shape[:2], '->', o.shape[:2], flush=True)
