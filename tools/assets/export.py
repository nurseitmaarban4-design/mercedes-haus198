import os, json, glob
from PIL import Image
R = 'site/public/assets/'
cat = {'environments': ['hero-', 'banner-', 'divider-', 'showroom-'], 'cars': ['ext-', 'detail-ornament', 'thumb-', 'gal-engine', 'engine-'],
       'interiors': ['detail-interior', 'detail-leather', 'gal-seat', 'spec-wheel'], 'textures': ['tex-'], 'restoration': ['rs-', 'ba-']}
MAXW = {'environments': 2560, 'cars': 1800, 'interiors': 1600, 'textures': 600, 'restoration': 1600}
# remove old scene exports (engine stays)
for d in cat:
    for f in glob.glob(R + d + '/*.webp'): os.remove(f)
man = {}
for f in sorted(glob.glob('hq/*.png')):
    n = os.path.basename(f)[:-4]
    d = next(k for k, v in cat.items() if any(n.startswith(p) for p in v))
    if n.startswith('thumb-'): mw = 1000
    elif n.startswith('ba-'): mw = 600
    else: mw = MAXW[d]
    im = Image.open(f).convert('RGB')
    if im.width > mw: im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
    os.makedirs(R + d, exist_ok=True)
    im.save(R + d + '/' + n + '.webp', 'WEBP', quality=84, method=6)
    e = {'w': im.width, 'h': im.height}
    if im.width > 1100:
        sm = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        sm.save(R + d + '/' + n + '-sm.webp', 'WEBP', quality=80, method=6); e['sm'] = sm.width
    man[f'{d}/{n}.webp'] = e
for f in glob.glob(R + 'engine/*.webp'):
    im = Image.open(f); man['engine/' + os.path.basename(f)] = {'w': im.width, 'h': im.height}
json.dump(man, open('site/src/data/images.json', 'w'), indent=1)
print(len(man))
