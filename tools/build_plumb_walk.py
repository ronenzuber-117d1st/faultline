"""Builds Plumb's 8-frame walk from art/painted/plumb/walk-v5.png.
Figures are only cut out and lined up by her upper body (feet move in a walk, so they can't be the anchor).
In frames 1, 2 and 8 the far leg is darkened to match the other frames. Usage: python tools/build_plumb_walk.py"""
import sys, pathlib, json; sys.path.insert(0, str(pathlib.Path(__file__).parent))
import import_sheet as I, numpy as np, cv2
from PIL import Image
A = I.figures(I.cutout(Image.open(I.ROOT/'art/painted/plumb/walk-v5.png').convert('RGB'), '#ff00ff')); assert len(A) == 8
out = I.ROOT/'assets/plumb'; p = out/'atlas.json'; at = json.loads(p.read_text()); s = np.median(at['anims']['idle']['h'])/np.median([a.height for a in A]); Q = []
for a in A:
    z = a.resize((round(a.width*s), round(a.height*s)), Image.LANCZOS); g = Image.new('RGBA', (512, 512)); g.paste(z, (130, I.ORIGIN[1]+8-z.height)); Q.append(np.asarray(g).astype(np.float32))
flat = lambda q: (q[..., :3]*q[..., 3:]/255+60*(1-q[..., 3:]/255)).astype(np.float32)
x0 = int(np.median(np.where(Q[2][180:300, :, 3] > 128)[1]))-80; T = flat(Q[2])[180:300, x0:x0+150]; tx = I.ORIGIN[0]-np.median(np.where(Q[2][300:330, :, 3] > 128)[1]); G = []
for q in Q:
    r = cv2.matchTemplate(flat(q), T, cv2.TM_CCOEFF_NORMED); G.append(cv2.warpAffine(q, np.float32([[1, 0, x0-cv2.minMaxLoc(r)[3][0]+tx], [0, 1, 0]]), (512, 512)))
FAR = {0: ((222,345), (242,356), 250), 1: ((220,347), (240,356), 246), 7: ((220,346), (244,355), 250)}  # winch, crotch, gap between the legs
for i, (w, c, gap) in FAR.items():
    m = np.zeros((512, 512), np.uint8); cv2.fillPoly(m, [np.array([(90,w[1]-6), (w[0]-6,w[1]-6), w, c, (gap,c[1]+8), (gap,475), (90,475)])], 255)
    k = np.zeros_like(m); cv2.circle(k, (w[0]-3, 332), 17, 255, -1); m[k > 0] = 0; m = cv2.GaussianBlur(m, (3, 3), 0)[..., None]/255.
    G[i][..., :3] *= 1-m*(1-np.array([.70, .68, .80])); e = cv2.line(np.zeros((512, 512), np.uint8), w, c, 255, 2, cv2.LINE_AA)[..., None]/255.; G[i][..., :3] = G[i][..., :3]*(1-e)+np.array([26, 14, 34])*e
for i, g in enumerate(G): Image.fromarray(g.clip(0, 255).astype(np.uint8), 'RGBA').save(out/f'walk_{i}.png')
at['anims']['walk'] = {'frames': [f'walk_{i}.png' for i in range(8)], 'dx': [0]*8, 'h': [round(a.height*s, 1) for a in A], 'travel': [30, 34, 28, 24, 35, 38, 27, 24]}  # travel: how far she walks while each frame shows
p.write_text(json.dumps(at, indent=1)); I.pack('plumb', at); print('plumb/walk: 8 frames')
