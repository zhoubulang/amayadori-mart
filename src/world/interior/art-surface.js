// Floor, ceiling, price strips and shelf-back textures for the interior.
import { FONT, makeCanvas, makeCanvasTexture, roundRect, fillRR, fitText, text, lg, rg, raindrop, drawUmbrellaMark, spacedText, verticalText } from './kit.js';
import { PLAN } from './plan.js';

const JA = FONT.ja, EN = FONT.en;

// ===========================================================================
// FLOOR: tiled cream/peach, perimeter border, entry mat, queue line, baked AO
// ===========================================================================
export function makeFloorTexture() {
  const PW = 2560, PH = 1826;
  const FX0 = -7.38, FZ0 = -6.38, FW = 9.76, FD = 6.96;
  const fx = (x) => (x - FX0) / FW * PW;
  const fz = (z) => (z - FZ0) / FD * PH;
  const sx = (m) => m / FW * PW;
  const sz = (m) => m / FD * PH;
  return makeCanvasTexture(PW, PH, (ctx) => {
    // base
    ctx.fillStyle = '#e2ceaa'; ctx.fillRect(0, 0, PW, PH);
    // tiles 0.48 m
    const tile = 0.48;
    for (let ix = 0; ix < Math.ceil(FW / tile); ix++) {
      for (let iz = 0; iz < Math.ceil(FD / tile); iz++) {
        const x = fx(FX0 + ix * tile), y = fz(FZ0 + iz * tile);
        const w = sx(tile), h = sz(tile);
        const c = (ix + iz) % 2 === 0 ? '#e8d8ba' : '#dec7a0';
        ctx.fillStyle = c; ctx.fillRect(x, y, w + 1, h + 1);
        // inner subtle bevel
        ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x + 3, y + 3, w - 6, 3);
        ctx.fillStyle = 'rgba(160,120,70,0.10)'; ctx.fillRect(x + 3, y + h - 5, w - 6, 3);
      }
    }
    // grout lines
    ctx.strokeStyle = 'rgba(120,88,48,0.68)'; ctx.lineWidth = 3;
    for (let ix = 0; ix <= Math.ceil(FW / tile); ix++) { const x = fx(FX0 + ix * tile); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, PH); ctx.stroke(); }
    for (let iz = 0; iz <= Math.ceil(FD / tile); iz++) { const y = fz(FZ0 + iz * tile); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PW, y); ctx.stroke(); }
    // grout highlight
    ctx.strokeStyle = 'rgba(255,250,236,0.55)'; ctx.lineWidth = 1.5;
    for (let ix = 0; ix <= Math.ceil(FW / tile); ix++) { const x = fx(FX0 + ix * tile) + 2.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, PH); ctx.stroke(); }
    for (let iz = 0; iz <= Math.ceil(FD / tile); iz++) { const y = fz(FZ0 + iz * tile) + 2.5; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PW, y); ctx.stroke(); }

    // glossy diagonal sheen bands
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    for (const [x0, w0, a] of [[-2.5, 1.6, 0.045], [0.4, 1.1, 0.032], [-5.6, 1.0, 0.032]]) {
      const g = ctx.createLinearGradient(fx(x0), 0, fx(x0 + w0), 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(fx(x0 + 0.9), fz(0.58)); ctx.lineTo(fx(x0 + 2.2), fz(0.58)); ctx.lineTo(fx(x0 - 1.8), fz(-1.5)); ctx.lineTo(fx(x0 - 3.1), fz(-1.5)); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // perimeter branded border
    ctx.save();
    const bx0 = fx(-7.24), bx1 = fx(2.24), bz0 = fz(-6.24), bz1 = fz(0.44);
    roundRect(ctx, bx0, bz0, bx1 - bx0, bz1 - bz0, 26);
    ctx.strokeStyle = '#2aa7a0'; ctx.lineWidth = sx(0.095); ctx.stroke();
    roundRect(ctx, bx0 + sx(0.13), bz0 + sz(0.13), bx1 - bx0 - sx(0.26), bz1 - bz0 - sz(0.26), 18);
    ctx.strokeStyle = '#ff8a63'; ctx.lineWidth = sx(0.03); ctx.stroke();
    ctx.restore();

    // baked AO helper
    const aoEllipse = (x, z, rx, rz, alpha) => {
      const px = fx(x), py = fz(z), prx = sx(rx), pry = sz(rz);
      const g = ctx.createRadialGradient(px, py, 0, px, py, 1);
      g.addColorStop(0, 'rgba(74,48,30,' + alpha + ')');
      g.addColorStop(0.55, 'rgba(74,48,30,' + alpha * 0.62 + ')');
      g.addColorStop(1, 'rgba(74,48,30,0)');
      ctx.save(); ctx.translate(px, py); ctx.scale(prx, pry); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    };
    const aoRect = (x0, x1, z0, z1, spread, alpha) => {
      // soft-edged dark rect: nested strokes/fills
      const px0 = fx(x0), px1 = fx(x1), pz0 = fz(z0), pz1 = fz(z1);
      ctx.save();
      ctx.shadowColor = 'rgba(68,44,26,' + alpha + ')';
      ctx.shadowBlur = sx(spread) * 1.8;
      ctx.fillStyle = 'rgba(68,44,26,' + alpha * 0.9 + ')';
      roundRect(ctx, px0, pz0, px1 - px0, pz1 - pz0, 14); ctx.fill();
      ctx.restore();
    };

    // AO under all fixtures (warm contact shadows)
    // magazine rack along window
    aoRect(-7.20, -2.48, 0.34, 0.575, 0.10, 0.40);
    aoEllipse(-4.8, 0.50, 2.6, 0.22, 0.22);
    // freezer + promo bin + baskets
    aoRect(-2.32, -0.92, 0.12, 0.62, 0.14, 0.42);
    aoRect(-0.86, -0.08, 0.14, 0.58, 0.11, 0.40);
    aoEllipse(0.39, 0.44, 0.36, 0.30, 0.42);
    // gondolas + endcaps
    for (const g of PLAN.gondolas) {
      aoRect(g.cx - 0.36, g.cx + 0.36, -4.98, -2.06, 0.16, 0.44);
      aoRect(g.cx - 0.44, g.cx + 0.44, -2.22, -2.06, 0.12, 0.42);
    }
    // chiller
    aoRect(-7.36, -6.62, -5.66, -1.48, 0.16, 0.44);
    // coolers
    aoRect(-5.44, -0.76, -6.36, -5.66, 0.16, 0.46);
    // back-left bar + bread shelf
    aoRect(-7.30, -5.58, -6.36, -5.76, 0.12, 0.38);
    aoRect(-0.62, 0.34, -6.36, -5.78, 0.10, 0.38);
    // lockers + staff door
    aoRect(0.40, 1.28, -6.36, -5.90, 0.10, 0.40);
    aoRect(1.34, 2.22, -6.36, -6.26, 0.07, 0.30);
    // right counter
    aoRect(1.64, 2.38, -3.96, -0.50, 0.14, 0.48);
    aoEllipse(2.02, -0.55, 0.46, 0.20, 0.34);
    // ATM + copier
    aoRect(-7.36, -6.74, -1.42, -0.06, 0.10, 0.42);
    // counter right wall area
    aoRect(2.28, 2.38, -4.10, -0.40, 0.06, 0.28);

    // soft warm pools under light rows
    for (const rx of PLAN.strips.rows) {
      for (const rz of PLAN.strips.zs) {
        aoEllipse(rx, rz - 0.1, 0.8, 0.9, -0.001); // noop (kept for symmetry)
      }
    }
    // subtle glow pools
    for (const [lx, lz] of [[-5.2, -2.2], [-1.7, -2.6], [0.95, -1.35], [1.55, -3.3]]) {
      const px = fx(lx), py = fz(lz);
      const g = ctx.createRadialGradient(px, py, 0, px, py, sx(1.9));
      g.addColorStop(0, 'rgba(255,236,194,0.06)'); g.addColorStop(0.6, 'rgba(255,236,194,0.028)'); g.addColorStop(1, 'rgba(255,236,194,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, sx(1.9), 0, Math.PI * 2); ctx.fill();
    }

    // ---- entry mat (inside door) ----
    {
      const x0 = fx(0.69), x1 = fx(2.05), y0 = fz(0.04), y1 = fz(0.545);
      fillRR(ctx, x0 + 5, y0 + 7, x1 - x0, y1 - y0, 16, 'rgba(50,35,25,0.35)');
      fillRR(ctx, x0, y0, x1 - x0, y1 - y0, 14, '#1f6f72');
      // weave texture
      ctx.save(); roundRect(ctx, x0, y0, x1 - x0, y1 - y0, 14); ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 2;
      for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 14, y0); ctx.lineTo(x0 + i * 14, y1); ctx.stroke(); }
      for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(x0, y0 + i * 14); ctx.lineTo(x1, y0 + i * 14); ctx.stroke(); }
      ctx.restore();
      roundRect(ctx, x0 + 8, y0 + 8, x1 - x0 - 16, y1 - y0 - 16, 10);
      ctx.strokeStyle = '#fff3dc'; ctx.lineWidth = 5; ctx.stroke();
      roundRect(ctx, x0 + 16, y0 + 16, x1 - x0 - 32, y1 - y0 - 32, 8);
      ctx.strokeStyle = 'rgba(255,138,99,0.95)'; ctx.lineWidth = 3; ctx.stroke();
      // mark + copy
      const cy = (y0 + y1) / 2;
      drawUmbrellaMark(ctx, x0 + 72, cy - 2, 34, { badge: '#ff8a63', badgeStroke: '#fff3dc', canopy: '#fff8ec', handle: '#fff8ec', drop: '#1f6f72', sparkle: '#ffd76a' });
      fitText(ctx, 'いらっしゃいませ', x0 + 118, cy - 21, x1 - x0 - 150, 38, { color: '#fff8e8', align: 'left', weight: 800 });
      fitText(ctx, 'WELCOME TO AMAYADORI MART', x0 + 120, cy + 14, x1 - x0 - 150, 20, { color: 'rgba(255,243,220,0.85)', align: 'left', weight: 700, family: EN, spacing: 1.5 });
      ctx.fillStyle = 'rgba(255,243,220,0.75)'; ctx.fillRect(x0 + 120, cy + 30, 70, 3);
      fitText(ctx, '雨の日も、あったか。', x0 + 200, cy + 32, 190, 20, { color: 'rgba(255,243,220,0.9)', align: 'left', weight: 700 });
    }

    // ---- queue lane + footprints + guide text ----
    {
      // dashed lane lines from mat to register
      ctx.save();
      ctx.strokeStyle = 'rgba(232,90,85,0.78)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.setLineDash([26, 22]);
      ctx.beginPath(); ctx.moveTo(fx(0.56), fz(-0.28)); ctx.lineTo(fx(0.56), fz(-2.42)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fx(1.20), fz(-0.28)); ctx.lineTo(fx(1.20), fz(-2.42)); ctx.stroke();
      ctx.restore();
      // little "start" chevron at entry
      ctx.fillStyle = 'rgba(255,138,99,0.85)';
      // footprints
      const foot = (cx, cz, side, rot) => {
        ctx.save(); ctx.translate(fx(cx), fz(cz)); ctx.rotate(rot);
        const s = sx(1) / 262; // px per metre scale ~ (use x scale)
        const w = 0.082 * sx(1) / 0.0; // not used
        // print dimensions in px
        const pw = sx(0.085), ph = sz(0.235);
        ctx.save(); ctx.translate((side * pw * 0.72), 0);
        fillRR(ctx, -pw / 2, -ph / 2, pw, ph * 0.62, pw * 0.42, 'rgba(232,90,85,0.82)');
        fillRR(ctx, -pw / 2, ph * 0.02, pw, ph * 0.42, pw * 0.42, 'rgba(232,90,85,0.82)');
        ctx.fillStyle = 'rgba(255,246,230,0.28)'; fillRR(ctx, -pw * 0.28, -ph * 0.4, pw * 0.22, ph * 0.3, pw * 0.12, 'rgba(255,246,230,0.28)');
        ctx.restore();
        ctx.restore();
      };
      for (const [cz, rot] of [[-0.76, 0.04], [-1.32, -0.03], [-1.88, 0.04]]) {
        foot(0.84, cz, -1, -rot); foot(0.96, cz, 1, rot);
      }
      // text
      ctx.save();
      ctx.translate(fx(0.88), fz(-2.62));
      fitText(ctx, 'こちらにお並びください', 0, 0, sx(1.05), 40, { color: 'rgba(22,106,107,0.92)', align: 'center', weight: 800 });
      // small coral arrow pointing to register
      ctx.fillStyle = 'rgba(255,138,99,0.95)';
      ctx.beginPath(); ctx.moveTo(sx(0.66), 0); ctx.lineTo(sx(0.56), -sx(0.05)); ctx.lineTo(sx(0.56), sx(0.05)); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // little "レジ" circle near counter front
    {
      ctx.save(); ctx.translate(fx(1.38), fz(-2.36));
      ctx.beginPath(); ctx.arc(0, 0, sx(0.16), 0, Math.PI * 2); ctx.fillStyle = 'rgba(22,106,107,0.9)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,243,220,0.9)'; ctx.lineWidth = 5; ctx.stroke();
      fitText(ctx, 'レジ', 0, 2, sx(0.24), 32, { color: '#fff8e8', align: 'center', weight: 800 });
      ctx.restore();
    }

    // subtle tile speckles / scuffs
    ctx.fillStyle = 'rgba(140,105,65,0.10)';
    for (let i = 0; i < 140; i++) { const x = (i * 373) % PW, y = (i * 199) % PH; ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill(); }
  }, { flipY: true, anisotropy: 8, name: 'interior-floor' });
}

// ===========================================================================
// CEILING: warm panel grid texture
// ===========================================================================
export function makeCeilingTexture() {
  const PW = 2048, PH = 1464;
  return makeCanvasTexture(PW, PH, (ctx) => {
    ctx.fillStyle = '#dbcdae'; ctx.fillRect(0, 0, PW, PH);
    const cw = 0.61 / 9.72 * PW, ch = 0.58 / 6.94 * PH;
    for (let ix = 0; ix < 17; ix++) {
      for (let iz = 0; iz < 13; iz++) {
        const x = ix * cw, y = iz * ch;
        const t = (ix * 7 + iz * 13) % 5;
        ctx.fillStyle = ['#dccfb0', '#d6c7a5', '#e0d4b9', '#d6c7a5', '#dccfb0'][t];
        ctx.fillRect(x, y, cw + 1, ch + 1);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 4, y + 4, cw - 8, 3);
        ctx.fillStyle = 'rgba(150,120,80,0.10)'; ctx.fillRect(x + 4, y + ch - 6, cw - 8, 3);
        // faint acoustic dots
        ctx.fillStyle = 'rgba(170,140,100,0.13)';
        for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + cw * (0.2 + (k % 3) * 0.3), y + ch * (0.3 + Math.floor(k / 3) * 0.4), 2, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    // grid
    ctx.strokeStyle = '#8f7b59'; ctx.lineWidth = 6;
    for (let ix = 0; ix <= 17; ix++) { ctx.beginPath(); ctx.moveTo(ix * cw, 0); ctx.lineTo(ix * cw, PH); ctx.stroke(); }
    for (let iz = 0; iz <= 13; iz++) { ctx.beginPath(); ctx.moveTo(0, iz * ch); ctx.lineTo(PW, iz * ch); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,250,236,0.38)'; ctx.lineWidth = 2;
    for (let ix = 0; ix <= 17; ix++) { ctx.beginPath(); ctx.moveTo(ix * cw + 4, 0); ctx.lineTo(ix * cw + 4, PH); ctx.stroke(); }
    for (let iz = 0; iz <= 13; iz++) { ctx.beginPath(); ctx.moveTo(0, iz * ch + 4); ctx.lineTo(PW, iz * ch + 4); ctx.stroke(); }
    // warm ambient shading toward the walls
    const g = ctx.createLinearGradient(0, 0, 0, PH);
    g.addColorStop(0, 'rgba(120,90,55,0.10)'); g.addColorStop(0.2, 'rgba(120,90,55,0)'); g.addColorStop(0.8, 'rgba(120,90,55,0)'); g.addColorStop(1, 'rgba(120,90,55,0.12)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  }, { flipY: true, anisotropy: 8, name: 'interior-ceiling' });
}

// ===========================================================================
// PRICE STRIPS (tileable tags)
// ===========================================================================
const STRIPS = {
  snack: [
    ['ポテトチップス うすしお', '128', ''],
    ['チョコレート', '98', 'NEW'],
    ['グミ 果汁感', '108', ''],
    ['クッキー バター', '158', ''],
    ['せんべい 醤油', '128', ''],
    ['ポップコーン', '118', ''],
    ['マシュマロ', '108', ''],
    ['プレッツェル', '138', '特価'],
  ],
  noodle: [
    ['みそラーメン', '198', ''],
    ['しょうゆラーメン', '198', ''],
    ['シーフード', '218', ''],
    ['カレーラーメン', '198', ''],
    ['きつねうどん', '218', ''],
    ['焼きそば', '198', ''],
    ['カレールウ', '248', ''],
    ['ツナ缶', '158', ''],
  ],
  daily: [
    ['ティッシュ 5箱', '298', ''],
    ['洗濯洗剤', '398', ''],
    ['ハンドソープ', '298', ''],
    ['シャンプー', '498', ''],
    ['マスク 7枚', '328', ''],
    ['乾電池 2本', '198', ''],
    ['ノート B5', '128', ''],
    ['ゴミ袋 20枚', '248', ''],
  ],
  cooler: [
    ['緑茶 500ml', '128', ''],
    ['麦茶 500ml', '128', ''],
    ['天然水 500ml', '98', ''],
    ['コーヒー 無糖', '120', ''],
    ['コーラ 500ml', '138', ''],
    ['オレンジ 100%', '148', ''],
    ['スポーツドリンク', '138', ''],
    ['エナジー', '158', 'NEW'],
  ],
  deli: [
    ['おにぎり 鮭', '130', ''],
    ['おにぎり ツナ', '120', '人気'],
    ['焼鮭弁当', '498', ''],
    ['からあげ弁当', '498', ''],
    ['たまごサンド', '298', ''],
    ['グリーンサラダ', '258', ''],
    ['とろけるプリン', '198', ''],
    ['いちごケーキ', '298', ''],
  ],
};

export function makePriceStrip(kind) {
  const tags = STRIPS[kind] || STRIPS.snack;
  const W = 2048, H = 64;
  return makeCanvasTexture(W, H, (ctx) => {
    const tw = W / tags.length;
    for (let i = 0; i < tags.length; i++) {
      const [name, price, badge] = tags[i];
      const x = i * tw;
      ctx.fillStyle = i % 2 ? '#fffaf0' : '#fff6e2';
      ctx.fillRect(x, 0, tw, H);
      ctx.fillStyle = 'rgba(160,120,70,0.22)'; ctx.fillRect(x, 0, 2, H);
      // top colour bar
      ctx.fillStyle = badge === '特価' ? '#ffd23f' : badge === 'NEW' ? '#ff8a63' : '#2aa7a0';
      ctx.fillRect(x + 6, 0, tw - 12, 7);
      fitText(ctx, name, x + 14, 24, tw - 62, 22, { color: '#4a3a2a', align: 'left', weight: 700 });
      fitText(ctx, '¥', x + tw - 76, 44, 16, 22, { color: '#d83a2a', align: 'left', weight: 800, family: EN });
      fitText(ctx, price, x + tw - 62, 40, 44, 36, { color: '#d83a2a', align: 'left', weight: 800, family: EN });
      fitText(ctx, '税込', x + 14, 48, 40, 15, { color: '#9a8a72', align: 'left', weight: 600 });
      if (badge) {
        fillRR(ctx, x + tw - 64, 13, 42, 22, 5, badge === '特価' ? '#e8453c' : badge === 'NEW' ? '#e8453c' : '#f09a3e');
        fitText(ctx, badge, x + tw - 43, 25, 36, 15, { color: '#fff8ec', align: 'center', weight: 800 });
      }
    }
  }, { flipY: true, anisotropy: 8, name: 'strip-' + kind });
}

// ===========================================================================
// SHELF BACK (warm recessed backing behind product cards)
// ===========================================================================
export function makeShelfBackTexture() {
  const W = 512, H = 256;
  return makeCanvasTexture(W, H, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#b0956a'); g.addColorStop(0.25, '#c0a67c'); g.addColorStop(0.7, '#cdb58d'); g.addColorStop(1, '#d8c29d');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // pegboard dots
    ctx.fillStyle = 'rgba(140,105,65,0.20)';
    for (let ix = 0; ix < 16; ix++) for (let iy = 0; iy < 8; iy++) { ctx.beginPath(); ctx.arc(16 + ix * 32, 20 + iy * 32, 2.4, 0, Math.PI * 2); ctx.fill(); }
    // vertical seam
    ctx.fillStyle = 'rgba(130,95,55,0.20)'; ctx.fillRect(0, 0, 3, H);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(3, 0, 2, H);
  }, { flipY: true, anisotropy: 8, name: 'shelf-back' });
}

// ===========================================================================
// GLASS / RAIN OVERLAY for freezer lid & cooler doors
// ===========================================================================
export function makeGlassStreakTexture() {
  const W = 512, H = 512;
  return makeCanvasTexture(W, H, (ctx) => {
    ctx.clearRect(0, 0, W, H);
    // soft cool tint
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, 'rgba(210,240,255,0.22)'); g.addColorStop(0.45, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(170,220,255,0.16)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // diagonal sheen streaks
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.5); ctx.translate(-W, -H);
    for (const [x, w, a] of [[W * 0.55, W * 0.18, 0.26], [W * 0.82, W * 0.07, 0.20], [W * 1.12, W * 0.1, 0.13]]) {
      const sg = ctx.createLinearGradient(x, 0, x + w, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg; ctx.fillRect(x, 0, w, H * 2);
    }
    ctx.restore();
    // frost at edges
    const eg = ctx.createLinearGradient(0, 0, 0, H);
    eg.addColorStop(0, 'rgba(230,248,255,0.35)'); eg.addColorStop(0.12, 'rgba(230,248,255,0)'); eg.addColorStop(0.88, 'rgba(230,248,255,0)'); eg.addColorStop(1, 'rgba(230,248,255,0.3)');
    ctx.fillStyle = eg; ctx.fillRect(0, 0, W, H);
  }, { flipY: true, anisotropy: 8, name: 'glass-streaks' });
}
