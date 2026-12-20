"""Builds Plumb's hurt frames (flinch, knocked into the air, on the ground, getting up) from art/painted/plumb/hurt.png.
Moves the winch to her rear hip in the flinch. Usage: python tools/build_plumb_hurt.py"""
import sys, pathlib, json; sys.path.insert(0, str(pathlib.Path(__file__).parent))
import import_sheet as I, numpy as np, cv2
from PIL import Image
D = I.ROOT/'art/painted/plumb'; im = cv2.imread(str(D/'hurt.png')); X, Y, W, H, K = 180, 290, 110, 80, 8
big = cv2.resize(im[Y:Y+H, X:X+W], None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); P = lambda q: np.round((np.array(q, float)-(X, Y))*K).astype(int); mask = np.zeros(big.shape[:2], np.uint8)
def poly(q, c): cv2.fillPoly(big, [P(q)], c, cv2.LINE_AA); cv2.fillPoly(mask, [P(q)], 255)
def pen(q, c, t): cv2.polylines(big, [P(q)], False, c, round(t*K), cv2.LINE_AA); cv2.polylines(mask, [P(q)], False, 255, round(t*K))
INK = (34, 12, 24); edge = [(248.5,300), (251,306), (255,312), (261,320), (269,330), (272,335)]
hole = np.array([(254+17*np.cos(t), 321.5+17.5*np.sin(t)) for t in np.linspace(0, 6.283, 60)]); clip = np.zeros_like(mask); cv2.fillPoly(clip, [P(hole)], 255)
poly(hole, (255, 0, 255)); keep = big.copy()
poly([(236,318)]+edge[2:]+[(236,345)], (150, 205, 229)); poly([(236,300)]+edge[:3]+[(236,316)], (238, 244, 250)); poly([(236,314), (254,309.5), (261,319.5), (236,324.5)], (42, 100, 225))
pen([(236,314.5), (246,311.8), (254,309.8)], INK, 1.5); pen([(236,324.5), (248,322), (261.5,319.3)], INK, 1.5); big[clip == 0] = keep[clip == 0]; mask[clip == 0] = 0; pen(edge, INK, 2)
s4 = cv2.imread(str(D/'combo4.png')); w = cv2.resize(s4[328:367, 716:756], None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); m = np.zeros(w.shape[:2], np.uint8); cv2.circle(m, (int(19.5*K), int(18.8*K)), int(16.6*K), 255, -1)
x, y = P((214-19.5, 328-18.8)); sl = np.s_[y:y+w.shape[0], x:x+w.shape[1]]; big[sl][m > 0] = w[m > 0]; mask[sl][m > 0] = 255
a = cv2.resize(mask, (W, H), interpolation=cv2.INTER_AREA)[..., None]/255.; s = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA); im[Y:Y+H, X:X+W] = (im[Y:Y+H, X:X+W]*(1-a)+s*a).astype(np.uint8)
cv2.imwrite(str(D/'hurt-fixed.png'), im); A = I.figures(I.cutout(Image.fromarray(im[..., ::-1]), '#ff00ff')); assert len(A) == 4
dx = [0, 44, 72, 0]; u = I.CELL/240; out = I.ROOT/'assets/plumb'; base = I.ORIGIN[1]
for i, c in enumerate(A):
    c = c.resize((round(c.width*1.04), round(c.height*1.04)), Image.LANCZOS); g = Image.new('RGBA', (512, 512))
    if i in (0, 3): b = I.boots(c); x = round(I.ORIGIN[0]-(b[0]+b[1])/2)          # standing: feet under her
    elif i == 1: x = 256-c.width//2+12                                            # in the air
    else: x = round(I.ORIGIN[0]+dx[i]*u-c.width+28)                               # on her back, feet where she stood
    g.paste(c, (max(0, x), base+(12 if i == 2 else 8)-c.height)); g.save(out/f'hurt_{i}.png'); print(i, c.size, x)
p = out/'atlas.json'; at = json.loads(p.read_text()); at['anims']['hurt'] = {'frames': [f'hurt_{i}.png' for i in range(4)], 'dx': dx}
at['hands'] = {'combo1': {'1': [395, 272]}, 'combo2': {'2': [390, 262], '3': [385, 265]}, 'combo4': {'0': [230, 161], '1': [378, 335], '2': [377, 345]}}  # where the cable leaves her fist, in cell pixels
p.write_text(json.dumps(at, indent=1)); I.pack('plumb', at); print('plumb/hurt: 4 frames')
