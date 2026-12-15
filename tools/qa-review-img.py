import sys, json
from PIL import Image, ImageChops, ImageStat

def stats(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    st = ImageStat.Stat(im)
    g = im.convert('L')
    hist = g.histogram()
    n = w * h
    dark = sum(hist[:8]) / n
    bright = sum(hist[240:]) / n
    # non-background estimate: stddev of luminance + mean
    gs = ImageStat.Stat(g)
    return {'file': path, 'size': [w, h], 'meanRGB': [round(v,1) for v in st.mean], 'meanL': round(gs.mean[0],1), 'stdL': round(gs.stddev[0],1), 'frac<8': round(dark,4), 'frac>240': round(bright,4)}

def diff(a, b, roi=None, step=1):
    A = Image.open(a).convert('RGB'); B = Image.open(b).convert('RGB')
    if A.size != B.size: return {'error': 'size mismatch', 'a': A.size, 'b': B.size}
    if roi:
        x, y, w, h = roi; A = A.crop((x, y, x+w, y+h)); B = B.crop((x, y, x+w, y+h))
    d = ImageChops.difference(A, B)
    st = ImageStat.Stat(d)
    g = d.convert('L')
    hist = g.histogram(); n = g.size[0]*g.size[1]
    changed = sum(hist[9:]) / n      # > 8/255 in any channel max
    changed20 = sum(hist[25:]) / n
    bbox = d.getbbox()
    return {'a': a, 'b': b, 'meanAbs': [round(v,2) for v in st.mean], 'changed>8': round(changed,4), 'changed>25': round(changed20,4), 'bbox': bbox}

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'stats':
        print(json.dumps(stats(sys.argv[2])))
    elif cmd == 'diff':
        roi = None
        if '--roi' in sys.argv:
            i = sys.argv.index('--roi'); roi = tuple(int(v) for v in sys.argv[i+1].split(','))
        print(json.dumps(diff(sys.argv[2], sys.argv[3], roi)))
    elif cmd == 'diffmany':
        # diffmany base a,b,c...
        base = sys.argv[2]
        for p in sys.argv[3:]:
            print(p, json.dumps(diff(base, p)))