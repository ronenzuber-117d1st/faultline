"""Paints Plumb's trouser pocket out of the first sheets, which were made before the no-pocket decision.
Reads art/painted/plumb/<sheet>.png, writes <sheet>-np.png beside it. Usage: python tools/remove_pockets.py"""
import pathlib, numpy as np, cv2
D = pathlib.Path(__file__).resolve().parent.parent/'art/painted/plumb'
# winch centre x, y, figure scale, then the pocket corners (top left, top right, bottom right, bottom left) measured from the winch
I1 = [(-25,18), (-7.5,24.5), (-17,52.5), (-32,48)]; G = [(-26.5,20), (-5.5,27), (-15.5,59), (-32.5,56)]
def near(q, dx, dy): return [(x+dx, y+dy) for x, y in q]
SHEETS = {
 'idle-8-v2': [(806.5,212,0,I1), (470.5,213.5,0,I1), (133.5,215.5,0,I1), (1139.5,216.5,0,I1), (801.5,590,0,near(I1,2,0)), (1141,593.5,0,I1), (130,595.5,0,near(I1,1,0)), (465,599.5,0,I1)],
 'combo1-try1': [(474,329.5,0,[(-25,10), (-9.5,17.5), (-23,40.7), (-36,34.5)]), (488.5,777.5,0,[(-28,19.5), (-7,26.7), (-17,58), (-34,55)]), (767,778,0,[(-25.5,19), (-5.5,26.7), (-15,58), (-32.5,55)]),
                 (733,331,.86,[(-30.6,10), (-14,21.3), (-28.7,45), (-42.2,37.8)])],
 'combo2': [(766,777,0,[(-25.5,21), (-5,28.7), (-15,60.5), (-31,56)]), (487,780,0,[(-27,20), (-6,26.7), (-15,59), (-32.5,56)]), (184.5,782,0,[(-29.5,20.5), (-8,27.5), (-19,61), (-39,56)]),
            (219,332,.86,[(-25,13.3), (-5.3,20), (-14.5,44.5), (-30.3,39.7)]), (459,328,.86,[(-24,12.5), (-9,20), (-22.5,45), (-33.7,39)]), (735,333,.86,[(-30,13.3), (-12,25), (-27.8,48), (-41,40)])]}
def patch(im, x, y, u, q, bg):
    h, w = im.shape[:2]; q = np.array(q, np.float32)*u+(x, y); tl, tr, br, bl = q; K = 3; big = lambda p: np.round(np.array(p)*8).astype(int)
    def lay(im, pts, c, soft=.5):
        m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [big(pts)], 255, cv2.LINE_AA, 3); a = m[..., None]/255.; return im*(1-a)+np.array(c)*a
    def pen(im, pts, c, t): m = cv2.polylines(np.zeros((h*2, w*2), np.uint8), [np.round(np.array(pts)*16).astype(int)], False, 255, max(1, round(t*2)), cv2.LINE_AA, 3); a = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA)[..., None]/255.; return im*(1-a)+np.array(c)*a
    med = lambda p: np.median(im[int(p[1])-1:int(p[1])+2, int(p[0])-1:int(p[0])+2].reshape(-1, 3), 0)
    down = (bl-tl)/np.linalg.norm(bl-tl); out = np.array([-down[1], down[0]]); out = out if out[0] < 0 else -out
    light = med((tr+br)/2+(tr-tl)*.35); shade = light*np.array([.80, .70, .70]); rim = np.array([200, 178, 182.])
    f = im.astype(np.float64); g = 2.4*u
    f = lay(f, [tl-down*g, tr-down*g+(tr-tl)*.12, br+down*g+(br-bl)*.16, bl+down*g], light)
    a0, a1 = tl+(tr-tl)*.62-down*g, bl+(br-bl)*.5+down*g; f = lay(f, [tl-down*g, a0, a1, bl+down*g], shade)
    f = lay(f, [tl-down*2*u, bl+down*2*u, bl+down*2*u+out*6*u, tl-down*2*u+out*6*u], bg)                       # nothing sticks out past the leg
    f = pen(f, [tl-down*g-out*2.1*u, bl+down*g-out*2.1*u], rim, 1.5*u); f = pen(f, [tl-down*3.5*u, bl+down*3.5*u], (28, 14, 20), 2.3*u); return f.clip(0, 255).astype(np.uint8)
def main():
    for name, figs in SHEETS.items():
        im = cv2.imread(str(D/f'{name}.png')); bg = im[8, 8].tolist()
        for x, y, u, q in figs:
            if q: im = patch(im, x, y, u or {'idle-8-v2': .988, 'combo1-try1': .921, 'combo2': .915}[name], q, bg)
        cv2.imwrite(str(D/f'{name}-np.png'), im)
if __name__ == '__main__': main()
