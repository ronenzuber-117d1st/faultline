"""Builds Plumb's Combo 4 (overhead slam) from art/painted/plumb/combo4.png.
Moves the winch to her rear hip in the wind-up, keeps the front boot planted, and returns to guard with two
Combo 2 frames. Run after combo2 is imported. Usage: python tools/build_plumb_slam.py"""
import sys, pathlib, json; sys.path.insert(0, str(pathlib.Path(__file__).parent))
import import_sheet as I, numpy as np, cv2
from PIL import Image
D = I.ROOT/'art/painted/plumb'; im = cv2.imread(str(D/'combo4.png')); X, Y, W, H, K = 180, 290, 110, 80, 8
big = cv2.resize(im[Y:Y+H, X:X+W], None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); P = lambda q: np.round((np.array(q, float)-(X, Y))*K).astype(int); mask = np.zeros(big.shape[:2], np.uint8)
def poly(q, c): cv2.fillPoly(big, [P(q)], c, cv2.LINE_AA); cv2.fillPoly(mask, [P(q)], 255)
def pen(q, c, t): cv2.polylines(big, [P(q)], False, c, round(t*K), cv2.LINE_AA); cv2.polylines(mask, [P(q)], False, 255, round(t*K))
INK = (34, 12, 24); edge = [(252,296), (255,304), (259,313), (264,322), (271,333), (274,340)]
hole = np.array([(256.5+16.5*np.cos(t), 320+17.5*np.sin(t)) for t in np.linspace(0, 6.283, 60)])
poly(hole, (255, 0, 255))                                                   # old winch out
clip = np.zeros_like(mask); cv2.fillPoly(clip, [P(hole)], 255); keep = big.copy()
poly([(238,300)]+edge+[(238,345)], (150, 205, 229)); poly([(238,296)]+edge[:3]+[(259,313), (238,315)], (238, 244, 250)); poly([(238,315), (259,312), (264,321), (238,324)], (42, 118, 250))
pen([(238,314.5), (250,314), (260,312)], INK, 1.5); pen([(238,324.3), (252,323.6), (264.5,321)], INK, 1.5); big[clip == 0] = keep[clip == 0]; mask[clip == 0] = 0
pen(edge, INK, 2)
w = cv2.resize(im[328:367, 716:756], None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); m = np.zeros(w.shape[:2], np.uint8); cv2.circle(m, (int(19.5*K), int(18.8*K)), int(16.6*K), 255, -1)   # new winch, from the slam figure
x, y = P((213.5-19.5, 319-18.8)); y0 = max(0, y); sl = np.s_[y0:y+w.shape[0], x:x+w.shape[1]]; m = m[y0-y:]; w = w[y0-y:]; big[sl][m > 0] = w[m > 0]; mask[sl][m > 0] = 255
a = cv2.resize(mask, (W, H), interpolation=cv2.INTER_AREA)[..., None]/255.; s = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA); im[Y:Y+H, X:X+W] = (im[Y:Y+H, X:X+W]*(1-a)+s*a).astype(np.uint8)
cv2.imwrite(str(D/'combo4-fixed.png'), im)
A = I.figures(I.cutout(Image.fromarray(im[..., ::-1]), '#ff00ff')); assert len(A) == 4; out = I.ROOT/'assets/plumb'; F = []
def toe(c): m = I.solid(c); x = np.where(m[round(m.shape[0]*.97):].any(0))[0]; return x[-1]
for c, z in zip(A[:3], (1.05, 1.02, 1.02)):
    c = c.resize((round(c.width*z), round(c.height*z)), Image.LANCZOS); al = I.solid(c); band = al[:, c.width//2 if c is not None else 0:]
    g = Image.new('RGBA', (512, 512)); right = np.where(al[round(c.height*.86):, :].any(0))[0][-1]; low = np.where(al[:, right-25:right].any(1))[0][-1]   # front boot: right edge and sole
    g.paste(c, (322-right, I.ORIGIN[1]+6-low)); F.append(g)
for i in (4, 5): F.append(Image.open(out/f'combo2_{i}.png'))
for i, g in enumerate(F): g.save(out/f'combo4_{i}.png')
p = out/'atlas.json'; at = json.loads(p.read_text()); at['anims']['combo4'] = {'frames': [f'combo4_{i}.png' for i in range(5)], 'dx': [0]*5, 'hit': 1}
p.write_text(json.dumps(at, indent=1)); I.pack('plumb', at); print('plumb/combo4: 5 frames, hit on frame 1')
