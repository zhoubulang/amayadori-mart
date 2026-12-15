// Canvas2D illustration textures for the store shell: glass, wall skins, roof,
// canopy, doormat, side lightboxes, AC units, vents, meters and windows.
import { makeCanvasTexture, roundRect, spacedText, verticalText } from '../../core/materials.js';
import { FONT } from '../../core/palette.js';
import { drawUmbrellaMark, BRAND } from '../../graphics/brand.js';

const TEAL = '#0f5159';
const TEAL2 = '#1a7476';
const TEAL_DEEP = '#0e454c';
const CREAM = '#fff4dc';
const CORAL = '#ff8a63';
const AMBER = '#ffc46b';
const INK = '#172531';

function seeded(n) {
  let s = n % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// ---------------------------------------------------------------------------
// Glass: translucent cyan wash with diagonal anime reflection bands (RGBA).
// ---------------------------------------------------------------------------
export function makeGlassTextures() {
  const make = (variant) => {
    return makeCanvasTexture(512, 512, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(200,238,249,0.17)');
      g.addColorStop(0.35, 'rgba(168,218,234,0.065)');
      g.addColorStop(0.72, 'rgba(150,202,222,0.035)');
      g.addColorStop(1, 'rgba(140,190,212,0.065)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // edge glints (glass thickness feel)
      const eg = ctx.createLinearGradient(0, 0, W, 0);
      eg.addColorStop(0, 'rgba(224,248,255,0.12)');
      eg.addColorStop(0.06, 'rgba(224,248,255,0)');
      eg.addColorStop(0.94, 'rgba(224,248,255,0)');
      eg.addColorStop(1, 'rgba(224,248,255,0.12)');
      ctx.fillStyle = eg; ctx.fillRect(0, 0, W, H);
      const band = (cx, cy, bw, bh, ang, alpha) => {
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(ang);
        const lg = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
        lg.addColorStop(0, 'rgba(246,253,255,0)');
        lg.addColorStop(0.42, 'rgba(246,253,255,' + alpha + ')');
        lg.addColorStop(0.58, 'rgba(246,253,255,' + alpha + ')');
        lg.addColorStop(1, 'rgba(246,253,255,0)');
        ctx.fillStyle = lg; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
        ctx.restore();
      };
      if (variant === 0) {
        band(W * 0.30, H * 0.46, W * 0.20, H * 1.7, -0.42, 0.105);
        band(W * 0.60, H * 0.50, W * 0.045, H * 1.7, -0.42, 0.17);
        band(W * 0.80, H * 0.42, W * 0.12, H * 1.7, -0.42, 0.065);
      } else {
        band(W * 0.24, H * 0.55, W * 0.24, H * 1.7, -0.46, 0.09);
        band(W * 0.74, H * 0.48, W * 0.05, H * 1.7, -0.46, 0.15);
        band(W * 0.88, H * 0.40, W * 0.10, H * 1.7, -0.46, 0.055);
      }
      // cool sky wash across the top
      const tg = ctx.createLinearGradient(0, 0, 0, H * 0.25);
      tg.addColorStop(0, 'rgba(212,242,255,0.14)');
      tg.addColorStop(1, 'rgba(212,242,255,0)');
      ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H * 0.25);
    }, { name: 'store-glass-' + variant });
  };
  return { a: make(0), b: make(1) };
}

// ---------------------------------------------------------------------------
// Kick band: deep teal brand strip repeating under the shop windows.
// ---------------------------------------------------------------------------
export function makeKickBandTexture() {
  return makeCanvasTexture(2048, 72, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1d6e72'); g.addColorStop(0.5, '#155c62'); g.addColorStop(1, '#0f4d54');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = CORAL; ctx.fillRect(0, 0, W, 5);
    ctx.fillStyle = 'rgba(255,244,220,0.88)'; ctx.fillRect(0, H - 5, W, 5);
    ctx.fillStyle = 'rgba(255,244,220,0.25)'; ctx.fillRect(0, 9, W, 2);
    for (let i = 0; i < 4; i++) {
      const x0 = i * 512;
      drawUmbrellaMark(ctx, x0 + 58, H * 0.5, 20, { badge: '#fff4dc', badgeStroke: '#155c62', canopy: '#155c62', handle: '#155c62', drop: '#ff8a63', sparkle: '#ffd76a', ring: 'rgba(21,92,98,0.3)' });
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillStyle = CREAM; ctx.font = '700 30px ' + FONT.ja;
      spacedText(ctx, 'あまやどり', x0 + 88, H * 0.5 + 1, 3, 'left');
      ctx.fillStyle = 'rgba(255,244,220,0.82)'; ctx.font = '700 17px ' + FONT.en;
      spacedText(ctx, 'AMAYADORI MART', x0 + 266, H * 0.5 + 2, 3, 'left');
      ctx.save(); ctx.translate(x0 + 488, H * 0.5); ctx.rotate(Math.PI / 4); ctx.fillStyle = CORAL; ctx.fillRect(-5, -5, 10, 10); ctx.restore();
    }
  }, { name: 'store-kick-band' });
}

// ---------------------------------------------------------------------------
// Exterior wall skins (cream, panel seams, trim stripes, wet streaks, grime).
// ---------------------------------------------------------------------------
function skinTexture(name, wM, hM, ppu, draw) {
  const W = Math.round(wM * ppu), H = Math.round(hM * ppu);
  return makeCanvasTexture(W, H, (ctx) => {
    const u = { X: (m) => m * ppu, Y: (m) => H - m * ppu, S: (m) => m * ppu, W, H };
    draw(ctx, u);
  }, { name });
}

function drawWallBase(ctx, u, seed, opts = {}) {
  const W = u.W, H = u.H;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f6e0b8');
  g.addColorStop(0.42, '#eed5a8');
  g.addColorStop(0.82, '#e0c493');
  g.addColorStop(1, '#cfb283');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rnd = seeded(seed);
  // broad soft weathering patches
  for (let i = 0; i < 16; i++) {
    const x = rnd() * W, y = rnd() * H * 0.92;
    const rx = 45 + rnd() * 130, ry = 22 + rnd() * 55;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, rx);
    rg.addColorStop(0, 'rgba(110,86,56,' + (0.04 + rnd() * 0.055) + ')');
    rg.addColorStop(1, 'rgba(110,86,56,0)');
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y);
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  // rain streaks running down from the top edge
  for (let i = 0; i < 12; i++) {
    const x = rnd() * W, y0 = rnd() * H * 0.08, len = H * (0.22 + rnd() * 0.52), wd = 3 + rnd() * 9;
    const lg = ctx.createLinearGradient(0, y0, 0, y0 + len);
    const a = 0.07 + rnd() * 0.08;
    lg.addColorStop(0, 'rgba(84,94,102,' + a + ')');
    lg.addColorStop(0.55, 'rgba(84,94,102,' + (a * 0.55) + ')');
    lg.addColorStop(1, 'rgba(84,94,102,0)');
    ctx.fillStyle = lg; ctx.fillRect(x, y0, wd, len);
  }
  // grounded grime near the bottom
  const gg = ctx.createLinearGradient(0, H, 0, H - u.S(0.75));
  gg.addColorStop(0, 'rgba(58,64,68,0.26)');
  gg.addColorStop(1, 'rgba(58,64,68,0)');
  ctx.fillStyle = gg; ctx.fillRect(0, H - u.S(0.75), W, u.S(0.75));
  // shadow under the parapet coping
  const sg = ctx.createLinearGradient(0, 0, 0, u.S(0.28));
  sg.addColorStop(0, 'rgba(42,48,58,0.30)');
  sg.addColorStop(1, 'rgba(42,48,58,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, u.S(0.28));
}

function drawSeamV(ctx, u, mFromLeft, alpha = 0.72) {
  const x = u.X(mFromLeft);
  ctx.fillStyle = 'rgba(120,100,70,' + alpha + ')'; ctx.fillRect(x - 1.6, 0, 3.2, u.H);
  ctx.fillStyle = 'rgba(255,248,232,0.55)'; ctx.fillRect(x + 1.6, 0, 2, u.H);
}

function drawTrimBands(ctx, u) {
  const W = u.W;
  // deep teal base band + coral hairline above the plinth
  ctx.fillStyle = '#14565d'; ctx.fillRect(0, u.Y(0.74), W, u.S(0.085));
  ctx.fillStyle = 'rgba(255,244,220,0.75)'; ctx.fillRect(0, u.Y(0.765), W, u.S(0.014));
  ctx.fillStyle = CORAL; ctx.fillRect(0, u.Y(0.815), W, u.S(0.022));
  // dado band under the roof line (continues the teal trim language)
  ctx.fillStyle = 'rgba(20,86,93,0.92)'; ctx.fillRect(0, u.Y(2.66), W, u.S(0.06));
  ctx.fillStyle = 'rgba(255,138,99,0.85)'; ctx.fillRect(0, u.Y(2.625), W, u.S(0.016));
}

function drawSplashGrime(ctx, u, x0m, x1m) {
  // darker damp patches near the ground at the back/alley end
  const xa = u.X(x0m), xb = u.X(x1m);
  const g = ctx.createLinearGradient(0, u.H, 0, u.H - u.S(1.5));
  g.addColorStop(0, 'rgba(48,58,62,0.36)');
  g.addColorStop(0.55, 'rgba(48,58,62,0.14)');
  g.addColorStop(1, 'rgba(48,58,62,0)');
  ctx.fillStyle = g; ctx.fillRect(Math.min(xa, xb), u.H - u.S(1.5), Math.abs(xb - xa), u.S(1.5));
}

export function makeLeftSkinTexture() {
  // left wall: z -6.6..0.8 (viewer at -X, u=0 at z=-6.6), y 0.60..3.86
  return skinTexture('store-left-skin', 7.4, 3.26, 165, (ctx, u) => {
    drawWallBase(ctx, u, 137);
    for (const z of [-5.45, -3.65, -1.85, -0.05]) drawSeamV(ctx, u, z + 6.6);
    // horizontal joint under the roof band
    ctx.fillStyle = 'rgba(120,100,70,0.55)'; ctx.fillRect(0, u.Y(2.66), u.W, 2.5);
    drawTrimBands(ctx, u);
    drawSplashGrime(ctx, u, 5.0, 7.4);
    // small stencilled bay marking near the service end
    ctx.save(); ctx.globalAlpha = 0.32; ctx.fillStyle = TEAL; ctx.font = '700 ' + u.S(0.17) + 'px ' + FONT.en;
    spacedText(ctx, 'AMAYADORI MART', u.X(5.78), u.Y(2.42), u.S(0.025), 'left');
    ctx.restore();
  });
}

export function makeRightSkinTexture() {
  // right wall: z -6.6..0.8 (viewer at +X, u=0 at z=0.8), y 0.60..3.86
  return skinTexture('store-right-skin', 7.4, 3.26, 165, (ctx, u) => {
    drawWallBase(ctx, u, 229);
    for (const z of [-0.1, -1.9, -3.7, -5.5]) drawSeamV(ctx, u, 0.8 - z);
    ctx.fillStyle = 'rgba(120,100,70,0.55)'; ctx.fillRect(0, u.Y(2.66), u.W, 2.5);
    drawTrimBands(ctx, u);
    drawSplashGrime(ctx, u, 5.6, 7.4);
    // faint painted drop decal near the back corner (small charm)
    ctx.save(); ctx.globalAlpha = 0.55;
    const dx = u.X(6.55), dy = u.Y(1.62);
    drawDrop(ctx, dx, dy, u.S(0.075), 'rgba(42,167,160,0.75)');
    drawDrop(ctx, dx + u.S(0.15), dy + u.S(0.16), u.S(0.05), 'rgba(255,138,99,0.75)');
    ctx.restore();
  });
}

function drawDrop(ctx, cx, cy, s, color) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.beginPath(); ctx.moveTo(0, -s * 1.5);
  ctx.bezierCurveTo(s * 1.05, s * 0.2, s * 0.82, s * 1.55, 0, s * 1.55);
  ctx.bezierCurveTo(-s * 0.82, s * 1.55, -s * 1.05, s * 0.2, 0, -s * 1.5);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.restore();
}

export function makeBackSkinTexture() {
  // back wall: x -7.6..2.6 (viewer at -Z, u=0 at x=2.6), y 0.60..3.86
  return skinTexture('store-back-skin', 10.2, 3.26, 160, (ctx, u) => {
    drawWallBase(ctx, u, 311);
    for (const x of [2.25, 0.55, -1.2, -3.0, -4.8, -7.0]) drawSeamV(ctx, u, 2.6 - x);
    ctx.fillStyle = 'rgba(120,100,70,0.55)'; ctx.fillRect(0, u.Y(2.66), u.W, 2.5);
    drawTrimBands(ctx, u);
    drawSplashGrime(ctx, u, 0.0, 2.4);
    drawSplashGrime(ctx, u, 8.0, 10.2);
    // painted brand stripe high on the service wall
    const by = u.Y(3.16), bh = u.S(0.15);
    ctx.fillStyle = '#15565d'; ctx.fillRect(0, by, u.W, bh);
    ctx.fillStyle = CORAL; ctx.fillRect(0, by + bh, u.W, u.S(0.025));
    ctx.save();
    ctx.font = '700 ' + u.S(0.078) + 'px ' + FONT.en;
    ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,244,220,0.9)';
    for (let i = 0; i < 5; i++) {
      const x0 = u.X(1.0 + i * 2.1);
      drawUmbrellaMark(ctx, x0, by + bh * 0.5, u.S(0.052), { badge: CREAM, badgeStroke: '#15565d', canopy: '#15565d', handle: '#15565d', drop: CORAL, sparkle: '#ffd76a', ring: 'rgba(21,86,93,0.3)' });
      spacedText(ctx, 'AMAYADORI MART', x0 + u.S(0.085), by + bh * 0.52, u.S(0.022), 'left');
    }
    ctx.restore();
  });
}

// ---------------------------------------------------------------------------
// Canopy top (deep teal standing-seam metal, wet sheen) & roof membrane.
// ---------------------------------------------------------------------------
export function makeCanopyTopTexture() {
  return makeCanvasTexture(1024, 160, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1d5962'); g.addColorStop(0.5, '#174c56'); g.addColorStop(1, '#113e48');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // standing seams along z (vertical in canvas)
    for (const x of [66, 181, 294, 407, 521, 635, 749, 863, 976]) {
      ctx.fillStyle = 'rgba(6,30,36,0.65)'; ctx.fillRect(x - 2.5, 0, 5, H);
      ctx.fillStyle = 'rgba(130,200,210,0.28)'; ctx.fillRect(x + 2.5, 0, 2, H);
    }
    // wet sheen & puddle glints
    const sheen = ctx.createLinearGradient(0, H * 0.45, 0, H);
    sheen.addColorStop(0, 'rgba(150,215,230,0)');
    sheen.addColorStop(0.75, 'rgba(150,215,230,0.14)');
    sheen.addColorStop(1, 'rgba(190,235,245,0.24)');
    ctx.fillStyle = sheen; ctx.fillRect(0, 0, W, H);
    const puddle = (cx, cy, rx, ry, a) => {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      rg.addColorStop(0, 'rgba(190,236,246,' + a + ')');
      rg.addColorStop(0.7, 'rgba(150,210,225,' + (a * 0.45) + ')');
      rg.addColorStop(1, 'rgba(150,210,225,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };
    puddle(W * 0.17, H * 0.66, 120, 26, 0.28);
    puddle(W * 0.50, H * 0.76, 160, 24, 0.24);
    puddle(W * 0.82, H * 0.62, 110, 24, 0.26);
    // ripple rings
    ctx.strokeStyle = 'rgba(220,246,252,0.35)';
    for (const [rx, ry, cx, cy] of [[26, 7, 0.2, 0.7], [16, 4, 0.52, 0.8], [20, 5, 0.83, 0.65]]) {
      ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(W * cx, H * cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // damp streaks running toward the front edge
    const rnd = seeded(77);
    for (let i = 0; i < 18; i++) {
      const x = rnd() * W, y = H * (0.35 + rnd() * 0.5), len = H * (0.15 + rnd() * 0.35);
      const lg = ctx.createLinearGradient(0, y, 0, y + len);
      lg.addColorStop(0, 'rgba(200,240,250,0)');
      lg.addColorStop(0.5, 'rgba(200,240,250,0.10)');
      lg.addColorStop(1, 'rgba(200,240,250,0)');
      ctx.fillStyle = lg; ctx.fillRect(x, y, 2 + rnd() * 3, len);
    }
    // darker edge at wall side
    const eg = ctx.createLinearGradient(0, 0, 0, 18);
    eg.addColorStop(0, 'rgba(4,22,28,0.6)'); eg.addColorStop(1, 'rgba(4,22,28,0)');
    ctx.fillStyle = eg; ctx.fillRect(0, 0, W, 18);
  }, { name: 'store-canopy-top' });
}

export function makeRoofTexture() {
  return makeCanvasTexture(1024, 736, (ctx, W, H) => {
    // canvas: top = back (z=-6.38), bottom = front (z=0.58); left = x=-7.38, right = x=2.38
    const px = (x) => (x + 7.38) / 9.76 * W;
    const py = (z) => (1 - (z + 6.38) / 6.96) * H;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#3a455e'); g.addColorStop(0.5, '#434f69'); g.addColorStop(1, '#3b4660');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const rnd = seeded(555);
    // patch repairs (slightly different tone rectangles)
    for (let i = 0; i < 9; i++) {
      const x = rnd() * W, y = rnd() * H, w = 60 + rnd() * 150, h = 40 + rnd() * 100;
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(28,34,50,0.35)' : 'rgba(92,104,130,0.20)';
      ctx.fillRect(x, y, w, h);
    }
    // membrane seams every ~1.2 m
    ctx.fillStyle = 'rgba(20,25,38,0.55)';
    for (let i = 1; i < 8; i++) ctx.fillRect(px(-7.38 + i * 1.22), 0, 3, H);
    ctx.fillStyle = 'rgba(140,156,184,0.16)';
    for (let i = 1; i < 8; i++) ctx.fillRect(px(-7.38 + i * 1.22) + 3, 0, 2, H);
    // expansion joints
    for (const z of [-5.0, -2.5]) {
      ctx.fillStyle = 'rgba(14,18,28,0.75)'; ctx.fillRect(0, py(z) - 3, W, 6);
      ctx.fillStyle = 'rgba(126,140,166,0.28)'; ctx.fillRect(0, py(z) + 3, W, 2);
    }
    for (const x of [-3.2, 0.8]) {
      ctx.fillStyle = 'rgba(14,18,28,0.75)'; ctx.fillRect(px(x) - 3, 0, 6, H);
      ctx.fillStyle = 'rgba(126,140,166,0.28)'; ctx.fillRect(px(x) + 3, 0, 2, H);
    }
    // wet puddles
    const puddle = (wx, wz, rx, a) => {
      const cx = px(wx), cy = py(wz), ry = rx * 0.48;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      rg.addColorStop(0, 'rgba(160,206,232,' + a + ')');
      rg.addColorStop(0.65, 'rgba(120,168,200,' + (a * 0.5) + ')');
      rg.addColorStop(1, 'rgba(120,168,200,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(200,232,250,0.35)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.45, rx * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
    };
    puddle(-5.6, -2.3, 75, 0.42);
    puddle(-1.3, -4.5, 62, 0.36);
    puddle(1.2, -1.2, 56, 0.40);
    puddle(-6.5, -5.5, 48, 0.34);
    // roof drain at the back-left low corner
    ctx.save(); ctx.translate(px(-6.72), py(-5.75));
    ctx.fillStyle = '#1b2230'; roundRect(ctx, -19, -19, 38, 38, 5); ctx.fill();
    ctx.strokeStyle = '#69748c'; ctx.lineWidth = 3; roundRect(ctx, -19, -19, 38, 38, 5); ctx.stroke();
    ctx.fillStyle = '#0c1018'; for (let i = -12; i <= 12; i += 6) ctx.fillRect(-11, i - 1.5, 22, 3);
    ctx.restore();
    // gravel / grit specks
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(190,200,220,0.10)' : 'rgba(10,14,22,0.16)';
      ctx.fillRect(rnd() * W, rnd() * H, 1.5 + rnd() * 2, 1.5 + rnd() * 2);
    }
    // dark edge band next to parapets
    const eg = ctx.createLinearGradient(0, 0, 0, 34);
    eg.addColorStop(0, 'rgba(8,12,20,0.62)'); eg.addColorStop(1, 'rgba(8,12,20,0)');
    ctx.fillStyle = eg; ctx.fillRect(0, 0, W, 34);
    const lg2 = ctx.createLinearGradient(0, 0, 34, 0);
    lg2.addColorStop(0, 'rgba(8,12,20,0.62)'); lg2.addColorStop(1, 'rgba(8,12,20,0)');
    ctx.fillStyle = lg2; ctx.fillRect(0, 0, 34, H);
    const rg2 = ctx.createLinearGradient(W, 0, W - 34, 0);
    rg2.addColorStop(0, 'rgba(8,12,20,0.62)'); rg2.addColorStop(1, 'rgba(8,12,20,0)');
    ctx.fillStyle = rg2; ctx.fillRect(W - 34, 0, 34, H);
  }, { name: 'store-roof' });
}

// ---------------------------------------------------------------------------
// Doormat: deep teal, cream border, umbrella badge, WELCOME.
// ---------------------------------------------------------------------------
export function makeDoormatTexture() {
  return makeCanvasTexture(1024, 780, (ctx, W, H) => {
    // rubber frame
    ctx.fillStyle = '#0a2d33'; roundRect(ctx, 0, 0, W, H, 30); ctx.fill();
    // mat body
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#135860'); g.addColorStop(0.5, '#0f4b52'); g.addColorStop(1, '#0c3f47');
    roundRect(ctx, 18, 18, W - 36, H - 36, 22); ctx.fillStyle = g; ctx.fill();
    // woven texture
    ctx.save(); roundRect(ctx, 18, 18, W - 36, H - 36, 22); ctx.clip();
    for (let y = 24; y < H; y += 7) { ctx.fillStyle = 'rgba(255,255,255,0.028)'; ctx.fillRect(18, y, W - 36, 2); }
    for (let x = 24; x < W; x += 9) { ctx.fillStyle = 'rgba(0,0,0,0.05)'; ctx.fillRect(x, 18, 2, H - 36); }
    ctx.restore();
    // cream double border
    ctx.strokeStyle = 'rgba(255,244,220,0.94)'; ctx.lineWidth = 9; roundRect(ctx, 48, 48, W - 96, H - 96, 16); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,138,99,0.92)'; ctx.lineWidth = 4; roundRect(ctx, 68, 68, W - 136, H - 136, 12); ctx.stroke();
    // corner raindrops
    drawDrop(ctx, 120, 128, 15, 'rgba(255,196,107,0.9)');
    drawDrop(ctx, W - 120, 128, 12, 'rgba(82,216,205,0.9)');
    drawDrop(ctx, 120, H - 130, 12, 'rgba(255,138,99,0.9)');
    drawDrop(ctx, W - 120, H - 130, 15, 'rgba(255,196,107,0.9)');
    // umbrella badge
    drawUmbrellaMark(ctx, W / 2, 246, 92, { badge: CORAL, badgeStroke: CREAM, canopy: CREAM, handle: CREAM, drop: TEAL_DEEP, sparkle: '#ffd76a', ring: 'rgba(255,244,220,0.45)' });
    // WELCOME
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 114px ' + FONT.en; ctx.fillStyle = 'rgba(0,0,0,0.28)';
    spacedText(ctx, 'WELCOME', W / 2 + 4, 432, 20, 'center');
    const wg = ctx.createLinearGradient(0, 380, 0, 490);
    wg.addColorStop(0, '#fffaf0'); wg.addColorStop(1, '#ffe6b8');
    ctx.fillStyle = wg; spacedText(ctx, 'WELCOME', W / 2, 428, 20, 'center');
    // divider
    ctx.strokeStyle = 'rgba(255,138,99,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(W / 2 - 210, 496); ctx.lineTo(W / 2 - 24, 496); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2 + 24, 496); ctx.lineTo(W / 2 + 210, 496); ctx.stroke();
    ctx.save(); ctx.translate(W / 2, 496); ctx.rotate(Math.PI / 4); ctx.fillStyle = CORAL; ctx.fillRect(-7, -7, 14, 14); ctx.restore();
    // brand + tagline
    ctx.font = '700 42px ' + FONT.en; ctx.fillStyle = CREAM;
    spacedText(ctx, BRAND.nameEn, W / 2, 556, 11, 'center');
    ctx.font = '700 34px ' + FONT.ja; ctx.fillStyle = '#ffd08a';
    spacedText(ctx, BRAND.tagline, W / 2, 620, 5, 'center');
    ctx.font = '700 25px ' + FONT.ja; ctx.fillStyle = 'rgba(255,244,220,0.62)';
    spacedText(ctx, '24時間営業 ・ 年中無休', W / 2, 678, 5, 'center');
    // soft edge vignette on the mat
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.save(); roundRect(ctx, 18, 18, W - 36, H - 36, 22); ctx.clip(); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.restore();
  }, { name: 'store-doormat' });
}

// ---------------------------------------------------------------------------
// Side lightbox signs (right wall large, left wall compact).
// ---------------------------------------------------------------------------
export function makeSideSignTexture(kind) {
  if (kind === 'left') {
    return makeCanvasTexture(720, 380, (ctx, W, H) => {
      drawSideSignBg(ctx, W, H);
      drawUmbrellaMark(ctx, 104, 160, 76, { badge: CORAL, badgeStroke: CREAM, canopy: CREAM, handle: CREAM, drop: TEAL_DEEP, sparkle: '#ffd76a' });
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.font = '700 80px ' + FONT.ja; spacedText(ctx, BRAND.nameJa, 206, 146, 8, 'left');
      ctx.fillStyle = CREAM; spacedText(ctx, BRAND.nameJa, 202, 142, 8, 'left');
      ctx.font = '700 30px ' + FONT.en; ctx.fillStyle = 'rgba(255,244,220,0.92)';
      spacedText(ctx, BRAND.nameEn, 208, 208, 5, 'left');
      ctx.font = '700 29px ' + FONT.ja; ctx.fillStyle = '#ffd08a';
      spacedText(ctx, BRAND.tagline, 208, 262, 3, 'left');
      // 24H chip
      roundRect(ctx, 592, 40, 100, 52, 16); ctx.fillStyle = CORAL; ctx.fill();
      ctx.strokeStyle = CREAM; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff8e8'; ctx.font = '800 32px ' + FONT.en; ctx.textAlign = 'center';
      ctx.fillText('24H', 642, 68);
      ctx.fillStyle = 'rgba(255,244,220,0.85)'; ctx.font = '700 20px ' + FONT.ja;
      ctx.fillText('年中無休', 642, 112);
      drawDrop(ctx, 650, 180, 9, 'rgba(255,196,107,0.85)');
      drawDrop(ctx, 686, 236, 6, 'rgba(82,216,205,0.8)');
    }, { name: 'store-side-sign-left' });
  }
  return makeCanvasTexture(1024, 348, (ctx, W, H) => {
    drawSideSignBg(ctx, W, H);
    drawUmbrellaMark(ctx, 126, 170, 92, { badge: CORAL, badgeStroke: CREAM, canopy: CREAM, handle: CREAM, drop: TEAL_DEEP, sparkle: '#ffd76a' });
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.font = '700 118px ' + FONT.ja; spacedText(ctx, BRAND.nameJa, 252, 152, 10, 'left');
    ctx.fillStyle = '#fff8e8'; spacedText(ctx, BRAND.nameJa, 246, 146, 10, 'left');
    ctx.font = '700 40px ' + FONT.en; ctx.fillStyle = 'rgba(255,244,220,0.94)';
    spacedText(ctx, BRAND.nameEn, 252, 238, 7, 'left');
    ctx.font = '700 32px ' + FONT.ja; ctx.fillStyle = '#ffd08a';
    spacedText(ctx, BRAND.tagline, 252, 294, 4, 'left');
    // 24H block
    roundRect(ctx, 862, 44, 122, 66, 18); ctx.fillStyle = CORAL; ctx.fill();
    ctx.strokeStyle = CREAM; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = '#fff8e8'; ctx.font = '800 44px ' + FONT.en; ctx.textAlign = 'center';
    ctx.fillText('24H', 923, 79);
    ctx.fillStyle = CREAM; ctx.font = '700 27px ' + FONT.ja;
    ctx.fillText('年中無休', 923, 146);
    ctx.fillStyle = 'rgba(255,244,220,0.62)'; ctx.font = '600 17px ' + FONT.en;
    spacedText(ctx, 'SINCE 1998', 923, 182, 3, 'center');
    drawDrop(ctx, 852, 242, 10, 'rgba(255,196,107,0.85)');
    drawDrop(ctx, 950, 272, 7, 'rgba(82,216,205,0.8)');
  }, { name: 'store-side-sign-right' });
}

function drawSideSignBg(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#1f8a8a'); g.addColorStop(0.45, '#15696c'); g.addColorStop(1, '#0e4d55');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // glassy diagonal sheen
  ctx.save(); ctx.translate(W * 0.22, H * 0.5); ctx.rotate(-0.5);
  const lg = ctx.createLinearGradient(-W * 0.15, 0, W * 0.15, 0);
  lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.10)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = lg; ctx.fillRect(-W * 0.15, -H, W * 0.3, H * 2); ctx.restore();
  ctx.strokeStyle = 'rgba(255,244,220,0.92)'; ctx.lineWidth = 9; roundRect(ctx, 10, 10, W - 20, H - 20, 18); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,138,99,0.9)'; ctx.lineWidth = 3.5; roundRect(ctx, 24, 24, W - 48, H - 48, 12); ctx.stroke();
  // top/bottom accent strips
  ctx.fillStyle = 'rgba(255,244,220,0.10)'; ctx.fillRect(30, 30, W - 60, 4);
}

// ---------------------------------------------------------------------------
// Rooftop AC condenser textures (top fan grille + louvered side).
// ---------------------------------------------------------------------------
export function makeAcTopTexture() {
  return makeCanvasTexture(512, 352, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#d9dce2'); g.addColorStop(0.5, '#c3c8d1'); g.addColorStop(1, '#a9afbb');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // bevel
    ctx.strokeStyle = 'rgba(40,46,58,0.8)'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5; ctx.strokeRect(12, 12, W - 24, H - 24);
    // fan well
    const cx = 232, cy = 180, R = 138;
    ctx.beginPath(); ctx.arc(cx, cy, R + 14, 0, Math.PI * 2); ctx.fillStyle = '#8f96a3'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, R + 8, 0, Math.PI * 2); ctx.strokeStyle = '#5a6270'; ctx.lineWidth = 5; ctx.stroke();
    const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, R);
    rg.addColorStop(0, '#343b46'); rg.addColorStop(0.7, '#222831'); rg.addColorStop(1, '#151a21');
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = rg; ctx.fill();
    // fan blades (4) with a cold sheen
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * Math.PI / 2 + 0.35);
      const bg = ctx.createLinearGradient(0, -20, 0, 90);
      bg.addColorStop(0, '#7d8697'); bg.addColorStop(1, '#4c5462');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(8, -16); ctx.bezierCurveTo(52, -78, 112, -66, 122, -16); ctx.bezierCurveTo(100, 22, 44, 30, 8, 16); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // hub
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fillStyle = '#9aa2b0'; ctx.fill();
    ctx.strokeStyle = '#4d5563'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fillStyle = '#3b424e'; ctx.fill();
    // wire guard rings + spokes
    ctx.strokeStyle = 'rgba(220,226,234,0.68)'; ctx.lineWidth = 4;
    for (const rr of [46, 82, 116]) { ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke(); }
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36); ctx.lineTo(cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4)); ctx.stroke();
    }
    // corner screws
    for (const [x, y] of [[36, 36], [W - 36, 36], [36, H - 36], [W - 36, H - 36]]) {
      ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fillStyle = '#6a7280'; ctx.fill();
      ctx.beginPath(); ctx.arc(x - 2, y - 2, 4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
    }
    // brand chip + labels on the right strip
    roundRect(ctx, 386, 44, 104, 120, 14); ctx.fillStyle = '#f3ead4'; ctx.fill();
    ctx.strokeStyle = '#1a6a6c'; ctx.lineWidth = 4; ctx.stroke();
    drawUmbrellaMark(ctx, 438, 84, 28, { badge: TEAL_DEEP, badgeStroke: CREAM, canopy: CREAM, handle: CREAM, drop: CORAL, sparkle: '#ffd76a' });
    ctx.fillStyle = TEAL_DEEP; ctx.font = '700 19px ' + FONT.ja; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('あまやどり', 438, 132);
    ctx.font = '700 14px ' + FONT.en; ctx.fillStyle = 'rgba(15,81,89,0.8)';
    ctx.fillText('24H SERVICE', 438, 152);
    // warning label
    ctx.save(); ctx.translate(438, 226);
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(26, 20); ctx.lineTo(-26, 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a2620'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#2a2620'; ctx.font = '800 26px ' + FONT.en; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 4);
    ctx.restore();
    ctx.fillStyle = 'rgba(38,44,54,0.85)'; ctx.font = '700 15px ' + FONT.en; ctx.textAlign = 'center';
    ctx.fillText('OUTDOOR UNIT', 438, 278);
    ctx.font = '600 12px ' + FONT.en; ctx.fillStyle = 'rgba(38,44,54,0.6)';
    ctx.fillText('RAS-4024A  /  100V', 438, 298);
    // condensation / wet streak
    const wg = ctx.createLinearGradient(0, 0, 0, H);
    wg.addColorStop(0, 'rgba(120,160,190,0.14)'); wg.addColorStop(0.4, 'rgba(120,160,190,0.02)'); wg.addColorStop(1, 'rgba(120,160,190,0.08)');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
  }, { name: 'store-ac-top' });
}

export function makeAcSideTexture() {
  return makeCanvasTexture(512, 128, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#cfd3da'); g.addColorStop(0.5, '#b9bfc9'); g.addColorStop(1, '#9da4b0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(36,42,52,0.8)'; ctx.lineWidth = 5; ctx.strokeRect(2, 2, W - 4, H - 4);
    // louver slats
    for (let i = 0; i < 6; i++) {
      const y = 14 + i * 17;
      ctx.fillStyle = '#252b35'; ctx.fillRect(16, y, 356, 12);
      const sg = ctx.createLinearGradient(0, y, 0, y + 12);
      sg.addColorStop(0, '#d5d9e0'); sg.addColorStop(0.55, '#8d94a1'); sg.addColorStop(1, '#5c6371');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(16, y + 9); ctx.lineTo(372, y + 9); ctx.lineTo(372, y + 7); ctx.lineTo(16, y + 7); ctx.closePath(); ctx.fill();
    }
    // brand chip
    roundRect(ctx, 390, 22, 104, 84, 10); ctx.fillStyle = '#f0e8d2'; ctx.fill();
    ctx.strokeStyle = '#1a6a6c'; ctx.lineWidth = 3; ctx.stroke();
    drawUmbrellaMark(ctx, 442, 52, 20, { badge: TEAL_DEEP, badgeStroke: CREAM, canopy: CREAM, handle: CREAM, drop: CORAL, sparkle: '#ffd76a' });
    ctx.fillStyle = TEAL_DEEP; ctx.font = '700 15px ' + FONT.ja; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('あまやどり', 442, 84);
    ctx.font = '700 11px ' + FONT.en; ctx.fillStyle = 'rgba(15,81,89,0.75)'; ctx.fillText('AMAYADORI MART', 442, 98);
  }, { name: 'store-ac-side' });
}

export function makeLouverTexture() {
  return makeCanvasTexture(256, 256, (ctx, W, H) => {
    ctx.fillStyle = '#161d26'; ctx.fillRect(0, 0, W, H);
    // slats
    for (let i = 0; i < 8; i++) {
      const y = 16 + i * 28;
      const g = ctx.createLinearGradient(0, y, 0, y + 24);
      g.addColorStop(0, '#aab2c0'); g.addColorStop(0.45, '#6f7888'); g.addColorStop(1, '#3d4452');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(14, y + 24); ctx.lineTo(W - 14, y + 24); ctx.lineTo(W - 14, y + 2); ctx.lineTo(14, y + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(14, y + 2, W - 28, 2.5);
    }
    // frame
    ctx.strokeStyle = '#5d6678'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, W - 14, H - 14);
    ctx.strokeStyle = 'rgba(10,14,20,0.9)'; ctx.lineWidth = 3; ctx.strokeRect(14, 14, W - 28, H - 28);
    // corner screws
    for (const [x, y] of [[22, 22], [W - 22, 22], [22, H - 22], [W - 22, H - 22]]) {
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fillStyle = '#2b323e'; ctx.fill();
    }
  }, { name: 'store-louver' });
}

export function makeMeterTexture() {
  return makeCanvasTexture(256, 256, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#c6cad2'); g.addColorStop(0.5, '#a8aeba'); g.addColorStop(1, '#878e9c');
    ctx.fillStyle = g; roundRect(ctx, 0, 0, W, H, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(30,36,46,0.9)'; ctx.lineWidth = 7; roundRect(ctx, 4, 4, W - 8, H - 8, 13); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; roundRect(ctx, 11, 11, W - 22, H - 22, 10); ctx.stroke();
    // display window
    roundRect(ctx, 42, 44, 172, 92, 12); ctx.fillStyle = '#1a2028'; ctx.fill();
    ctx.strokeStyle = '#4d5666'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#ffd27a'; ctx.font = '700 40px ' + FONT.mono; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('0482.1', 128, 84);
    ctx.fillStyle = 'rgba(255,210,122,0.65)'; ctx.font = '600 15px ' + FONT.en; ctx.fillText('kWh', 128, 120);
    // glass glint
    ctx.save(); roundRect(ctx, 42, 44, 172, 92, 12); ctx.clip();
    ctx.fillStyle = 'rgba(180,220,255,0.14)'; ctx.beginPath(); ctx.moveTo(42, 44); ctx.lineTo(160, 44); ctx.lineTo(100, 136); ctx.lineTo(42, 136); ctx.closePath(); ctx.fill();
    ctx.restore();
    // labels
    ctx.fillStyle = '#222a34'; ctx.font = '700 24px ' + FONT.ja; ctx.textAlign = 'center';
    ctx.fillText('電力量計', 128, 172);
    ctx.font = '600 13px ' + FONT.en; ctx.fillStyle = 'rgba(34,42,52,0.7)';
    spacedText(ctx, 'AMAYADORI ELECTRIC', 128, 196, 1.5, 'center');
    // yellow caution tag
    ctx.save(); ctx.translate(198, 198); ctx.rotate(0.12);
    ctx.fillStyle = '#ffd23f'; roundRect(ctx, -30, -15, 60, 30, 5); ctx.fill();
    ctx.strokeStyle = '#2a2620'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#2a2620'; ctx.font = '700 13px ' + FONT.ja; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('高圧注意', 0, 1);
    ctx.restore();
    // red seal
    ctx.beginPath(); ctx.arc(48, 212, 13, 0, Math.PI * 2); ctx.fillStyle = '#d94f45'; ctx.fill();
    ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 2; ctx.stroke();
    // screws
    for (const [x, y] of [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26]]) {
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fillStyle = '#5b6270'; ctx.fill();
    }
  }, { name: 'store-meter' });
}

export function makeWindowWarmTexture() {
  return makeCanvasTexture(256, 256, (ctx, W, H) => {
    // warm frosted back-room window (frame included)
    ctx.fillStyle = '#123a42'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * 0.5, H * 0.46, 10, W * 0.5, H * 0.5, W * 0.62);
    g.addColorStop(0, '#fff0c4'); g.addColorStop(0.55, '#ffd995'); g.addColorStop(1, '#d99a52');
    ctx.fillStyle = g; ctx.fillRect(18, 18, W - 36, H - 36);
    // blinds / curtain hints
    ctx.save(); ctx.beginPath(); ctx.rect(18, 18, W - 36, H - 36); ctx.clip();
    for (let y = 24; y < H - 18; y += 16) { ctx.fillStyle = 'rgba(120,70,30,0.14)'; ctx.fillRect(18, y, W - 36, 4); }
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(26, 26, 60, H - 52);
    ctx.restore();
    // mullions
    ctx.fillStyle = '#0e3138'; ctx.fillRect(W / 2 - 7, 18, 14, H - 36); ctx.fillRect(18, H * 0.44 - 7, W - 36, 14);
    ctx.strokeStyle = 'rgba(255,240,200,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.strokeStyle = '#0a272d'; ctx.lineWidth = 12; ctx.strokeRect(6, 6, W - 12, H - 12);
  }, { name: 'store-window-warm' });
}

export function makeStepWarnTexture() {
  return makeCanvasTexture(1024, 56, (ctx, W, H) => {
    ctx.fillStyle = '#f5c83a'; ctx.fillRect(0, 0, W, H);
    // hazard chevrons at both ends
    for (const side of [0, 1]) {
      ctx.save();
      if (side === 1) { ctx.translate(W, 0); ctx.scale(-1, 1); }
      ctx.beginPath(); ctx.rect(0, 0, 128, H); ctx.clip();
      ctx.fillStyle = '#1c1c22';
      for (let x = -60; x < 150; x += 34) {
        ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + 17, H); ctx.lineTo(x + 17 + 34, 0); ctx.lineTo(x + 34, 0); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle = '#1c1c22'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.font = '800 34px ' + FONT.ja;
    spacedText(ctx, '足元注意', W / 2, H * 0.48, 14, 'center');
    ctx.font = '700 16px ' + FONT.en; ctx.fillStyle = 'rgba(28,28,34,0.75)';
    spacedText(ctx, 'WATCH YOUR STEP', W / 2, H - 8, 4, 'center');
  }, { name: 'store-step-warn' });
}

export function makeCableTrayTexture() {
  return makeCanvasTexture(512, 96, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    // tray frame
    ctx.fillStyle = '#2b3342'; ctx.fillRect(0, 8, W, 80);
    ctx.fillStyle = '#8b95a8'; ctx.fillRect(0, 4, W, 8); ctx.fillRect(0, 84, W, 8);
    ctx.fillStyle = '#5c6678'; ctx.fillRect(0, 9, W, 2); ctx.fillRect(0, 85, W, 2);
    // rungs
    for (let x = 10; x < W; x += 34) {
      ctx.fillStyle = '#98a2b4'; ctx.fillRect(x, 14, 8, 68);
      ctx.fillStyle = 'rgba(10,14,20,0.55)'; ctx.fillRect(x + 8, 14, 4, 68);
    }
    // cables running along the tray
    ctx.strokeStyle = '#10151e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 32); ctx.bezierCurveTo(W * 0.3, 24, W * 0.6, 40, W, 32); ctx.stroke();
    ctx.strokeStyle = '#3b2a2c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 54); ctx.bezierCurveTo(W * 0.35, 62, W * 0.65, 48, W, 56); ctx.stroke();
    ctx.strokeStyle = '#173d44'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 72); ctx.bezierCurveTo(W * 0.4, 68, W * 0.6, 76, W, 70); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 28); ctx.bezierCurveTo(W * 0.3, 20, W * 0.6, 36, W, 28); ctx.stroke();
  }, { name: 'store-cable-tray' });
}
