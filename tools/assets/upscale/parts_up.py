import os, sys, cv2, numpy as np
sys.path.insert(0, '/home/claude/work/upscale')
from upscale import load, run
from PIL import Image
sess = load('/home/claude/work/upscale/standard.onnx')
os.makedirs('parts4x', exist_ok=True)
for f in sorted(os.listdir('parts')):
    dst = 'parts4x/' + f
    if os.path.exists(dst) or f in ('engine-ref.png', 'carbs.png', 'head-gasket-w.png'): continue
    a = np.array(Image.open('parts/' + f).convert('RGBA'))
    rgb = a[..., :3][..., ::-1].copy(); al = a[..., 3]
    # bleed edge colours into transparent pixels so the model sees no dark halo
    mask = (al < 8).astype(np.uint8)
    bled = cv2.inpaint(rgb, mask, 3, cv2.INPAINT_TELEA) if mask.any() else rgb
    pad = 8
    bled = cv2.copyMakeBorder(bled, pad, pad, pad, pad, cv2.BORDER_REPLICATE)
    alp = cv2.copyMakeBorder(al, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=0)
    up = run(sess, bled)
    aup = run(sess, cv2.merge([alp, alp, alp]))[..., 0]
    up = up[pad*4:-pad*4, pad*4:-pad*4]; aup = aup[pad*4:-pad*4, pad*4:-pad*4]
    out = np.dstack([up[..., ::-1], aup])
    Image.fromarray(out).save(dst)
    print(f, a.shape[:2], '->', out.shape[:2], flush=True)
