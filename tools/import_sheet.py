"""Turn a painted sheet into game-ready frames.
Usage: python tools/import_sheet.py <hero> <anim> <sheet.png> [figures]
  python tools/import_sheet.py plumb idle idle.png              every figure, in reading order
  python tools/import_sheet.py plumb combo1 punch.png 6,3,5,6   only these figures, in this order
Figures are found by their outline, so uneven spacing and drawing over the grid lines are fine.
Each row is resized to the hero's idle height and stood on the same ground line.
Writes assets/<hero>/, its atlas.json and game/sprites-<hero>.js. Needs: pip install pillow numpy scipy
Import idle first: the other animations take their size from it."""
import base64, io, json, pathlib, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
ROOT = pathlib.Path(__file__).resolve().parent.parent; CELL = 512; ORIGIN = [round(112/240*CELL), round(212/240*CELL)]
UPRIGHT = {'walk', 'run', 'combo1', 'combo2', 'combo3', 'combo5', 'combo6', 'grab'}  # standing moves: size each row by its tallest figure
STAND = {'plumb': 288, 'oboe': 303, 'tack': 320, 'relay': 275}  # standing height in pixels, hair included
def cutout(im, key):
    a = np.asarray(im.convert('RGB')).astype(np.float32); k = np.array([int(key[i:i+2], 16) for i in (1, 3, 5)], np.float32)
    al = np.clip((np.linalg.norm(a-k, axis=2)-70)/90, 0, 1)[..., None]
    rgb = np.where(al > .02, (a-k*(1-al))/np.maximum(al, .02), 0).clip(0, 255)  # un-mix the key colour from soft edges
    # remove key-colour spill from a thin band along the outline; colours inside the figure stay untouched
    solid = Image.fromarray((al[..., 0]*255).astype(np.uint8)); band = np.asarray(solid.filter(ImageFilter.MinFilter(9))) < 200
    hi = k > 127; lo = rgb[..., ~hi].max(2); spill = np.clip(rgb[..., hi].min(2)-lo-10, 0, None)*band
    for c in np.where(hi)[0]: rgb[..., c] -= spill
    return Image.fromarray(np.concatenate([rgb.clip(0, 255), al*255], 2).astype(np.uint8), 'RGBA')
solid = lambda c: np.asarray(c)[..., 3] > 128
def trim(c): y, x = np.where(solid(c)); return c.crop((x.min(), y.min(), x.max()+1, y.max()+1))
def figures(im):
    """every separate figure, trimmed, in reading order"""
    a = np.asarray(im); lab, n = ndimage.label(ndimage.binary_dilation(a[..., 3] > 60, iterations=2)); size = ndimage.sum(np.ones_like(lab), lab, range(1, n+1)); out = []
    for i in np.where(size > max(size)*.3)[0]+1:
        ys, xs = np.where(lab == i); c = a[ys.min():ys.max()+1, xs.min():xs.max()+1].copy(); c[lab[ys.min():ys.max()+1, xs.min():xs.max()+1] != i] = 0
        out.append((ys.max(), xs.min(), Image.fromarray(c, 'RGBA')))
    out.sort(key=lambda q: q[0]); rows = [[out[0]]]
    for q in out[1:]: rows[-1].append(q) if q[0]-rows[-1][-1][0] < q[2].height*.4 else rows.append([q])
    res = [trim(q[2]) for r in rows for q in sorted(r, key=lambda q: q[1])]
    for c, r in zip(res, [i for i, r in enumerate(rows) for _ in r]): c.info['row'] = r
    return res
def boots(c): x = np.where(solid(c)[round(c.height*.88):].any(0))[0]; return x[0], x[-1]+1
def pack(hero, at):
    def uri(n): b = io.BytesIO(); Image.open(ROOT/'assets'/hero/n).save(b, 'WEBP', quality=92); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    d = {**at, 'anims': {n: {**v, 'frames': [uri(x) for x in v['frames']]} for n, v in at['anims'].items()}}
    (ROOT/f'game/sprites-{hero}.js').write_text(f'SPR.{hero} = {json.dumps(d, indent=0)};\n')
def main(hero, anim, src, pick=None):
    meta = json.loads((ROOT/'art/anims.json').read_text())[hero]; out = ROOT/'assets'/hero; out.mkdir(parents=True, exist_ok=True); p = out/'atlas.json'
    at = json.loads(p.read_text()) if p.exists() else {'cell': CELL, 'origin': ORIGIN, 'unitsPerCell': 240, 'anims': {}}
    G = figures(cutout(Image.open(ROOT/f'art/guides/{hero}/{anim}.png').convert('RGB'), meta['key'])); A = figures(cutout(Image.open(src).convert('RGB'), meta['key'])); dx = meta['anims'][anim]['dx']
    print(f'{len(A)} figures found')
    tall = {r: max(a.height for a in A if a.info['row'] == r) for r in {a.info['row'] for a in A}}  # one row is drawn at one scale
    if pick: A = [A[int(i)-1] for i in pick.split(',')]
    n = len(A); H = STAND[hero]; base = ORIGIN[1]+8
    if anim == 'idle':  # feet planted: match boots, order the figures into one smooth rise and fall
        rel = lambda a: a.height/(boots(a)[1]-boots(a)[0]); o = sorted(range(n), key=lambda i: rel(A[i])); A = [A[i] for i in o[::2]+o[1::2][::-1]] if n > 4 else A
        t = max(A, key=rel); u = H/t.height*(boots(t)[1]-boots(t)[0]); S = [u/(boots(a)[1]-boots(a)[0]) for a in A]
    else:
        g = [G[i] for i in range(n)] if n == len(G) else None; ref = at['anims'].get('idle')
        if anim in UPRIGHT and ref: w = np.median(ref['h']); S = [w/tall[a.info['row']] for a in A]
        elif g: S = [((q.height*q.width)/(a.height*a.width))**.5 for q, a in zip(g, A)]
        else: sys.exit(f'{anim} needs {len(G)} figures to match its guide, or a list of figures to use.')
    heads = []
    for i, (a, s) in enumerate(zip(A, S)):
        z = a.resize((max(1, round(a.width*s)), max(1, round(a.height*s))), Image.LANCZOS); b = boots(z); f = Image.new('RGBA', (CELL, CELL))
        x = round(ORIGIN[0]-(b[0]+b[1])/2); lim = min(x, CELL-x-z.width)
        if lim < 0: print(f'! frame {i+1} is {-lim} px too wide for its cell')
        f.paste(z, (x, base-z.height)); f.save(out/f'{anim}_{i}.png'); heads.append(z.height)
    at['anims'][anim] = {'frames': [f'{anim}_{i}.png' for i in range(n)], 'dx': dx if n == len(dx) and anim not in UPRIGHT else [0]*n, 'h': heads}
    p.write_text(json.dumps(at, indent=1)); pack(hero, at); print(f'{hero}/{anim}: {n} frames saved, heights {heads}')
if __name__ == '__main__':
    if len(sys.argv) not in (4, 5): sys.exit(__doc__)
    main(*sys.argv[1:])
