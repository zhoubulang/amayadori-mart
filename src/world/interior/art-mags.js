// Magazine cover atlas for the front-left window rack (covers face OUT toward the street).
import { FONT, roundRect, buildAtlas, fitText, text, fillRR, lg, rg, raindrop, drawUmbrellaMark } from './kit.js';

const JA = FONT.ja, EN = FONT.en, SERIF = FONT.serif;

function sp(ctx, color, lw) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }

function starShape(ctx, x, y, r, n = 5, inner = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n; const rr = i % 2 ? r * inner : r; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// COVER MOTIFS (drawn around cx, cy with radius R)
// ---------------------------------------------------------------------------
function motifRain(ctx, cx, cy, R, m) {
  ctx.fillStyle = m.soft || 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.arc(cx, cy - R * 0.1, R * 0.9, 0, Math.PI * 2); ctx.fill();
  // puddle
  ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.78, R * 0.86, R * 0.16, 0, 0, Math.PI * 2); ctx.fillStyle = m.m2; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.78, R * 0.5, R * 0.08, 0, 0, Math.PI * 2); ctx.stroke();
  // umbrella canopy
  const uy = cy - R * 0.08, uw = R * 0.82;
  ctx.beginPath(); ctx.moveTo(cx - uw, uy);
  ctx.bezierCurveTo(cx - uw, uy - R * 0.86, cx + uw, uy - R * 0.86, cx + uw, uy);
  const n = 5;
  for (let i = 0; i < n; i++) { const x1 = cx + uw - (i * uw * 2) / n, x2 = cx + uw - ((i + 1) * uw * 2) / n; ctx.quadraticCurveTo((x1 + x2) / 2, uy + R * 0.16, x2, uy); }
  ctx.closePath(); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 3);
  // ribs
  ctx.strokeStyle = m.ink; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.5;
  ctx.beginPath(); ctx.moveTo(cx, uy - R * 0.56); ctx.lineTo(cx - uw * 0.5, uy); ctx.moveTo(cx, uy - R * 0.56); ctx.lineTo(cx + uw * 0.5, uy); ctx.moveTo(cx, uy - R * 0.56); ctx.lineTo(cx, uy); ctx.stroke(); ctx.globalAlpha = 1;
  // handle
  ctx.strokeStyle = m.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, uy - R * 0.58); ctx.lineTo(cx, uy + R * 0.42); ctx.quadraticCurveTo(cx, uy + R * 0.62, cx + R * 0.18, uy + R * 0.62); ctx.stroke();
  // drops
  for (const [dx, dy, s] of [[-R * 0.9, -R * 0.62, 8], [R * 0.86, -R * 0.5, 9], [-R * 0.72, R * 0.18, 6], [R * 0.7, R * 0.12, 7], [R * 0.2, -R * 0.82, 6]]) raindrop(ctx, cx + dx, cy + dy, s, m.m3);
}
function motifCat(ctx, cx, cy, R, m) {
  // cushion
  ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.62, R * 0.88, R * 0.22, 0, 0, Math.PI * 2); ctx.fillStyle = m.m2; ctx.fill(); sp(ctx, m.ink, 3);
  // tail
  ctx.strokeStyle = m.m1; ctx.lineWidth = R * 0.15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + R * 0.4, cy + R * 0.48); ctx.bezierCurveTo(cx + R * 0.86, cy + R * 0.46, cx + R * 0.92, cy + R * 0.05, cx + R * 0.66, cy + R * 0.06); ctx.stroke();
  ctx.strokeStyle = m.ink; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.25; ctx.stroke(); ctx.globalAlpha = 1;
  // body
  ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.38, R * 0.5, R * 0.34, 0, 0, Math.PI * 2); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 3);
  // head
  ctx.beginPath(); ctx.arc(cx, cy - R * 0.12, R * 0.42, 0, Math.PI * 2); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 3);
  // ears
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * R * 0.38, cy - R * 0.3); ctx.lineTo(cx + s * R * 0.48, cy - R * 0.68); ctx.lineTo(cx + s * R * 0.12, cy - R * 0.48); ctx.closePath(); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 3); ctx.beginPath(); ctx.moveTo(cx + s * R * 0.36, cy - R * 0.36); ctx.lineTo(cx + s * R * 0.42, cy - R * 0.58); ctx.lineTo(cx + s * R * 0.2, cy - R * 0.46); ctx.closePath(); ctx.fillStyle = m.m3; ctx.fill(); }
  // closed happy eyes
  ctx.strokeStyle = m.ink; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(cx - R * 0.17, cy - R * 0.1, R * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + R * 0.17, cy - R * 0.1, R * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // nose + mouth
  ctx.fillStyle = m.m3; ctx.beginPath(); ctx.moveTo(cx, cy - R * 0.01); ctx.lineTo(cx - R * 0.055, cy + R * 0.055); ctx.lineTo(cx + R * 0.055, cy + R * 0.055); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = m.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy + R * 0.07); ctx.lineTo(cx, cy + R * 0.12); ctx.moveTo(cx, cy + R * 0.12); ctx.quadraticCurveTo(cx - R * 0.08, cy + R * 0.2, cx - R * 0.15, cy + R * 0.11); ctx.moveTo(cx, cy + R * 0.12); ctx.quadraticCurveTo(cx + R * 0.08, cy + R * 0.2, cx + R * 0.15, cy + R * 0.11); ctx.stroke();
  // whiskers
  ctx.strokeStyle = 'rgba(40,32,40,0.55)'; ctx.lineWidth = 2.2;
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(cx + s * R * 0.26, cy + R * 0.08 + i * R * 0.08); ctx.lineTo(cx + s * R * 0.56, cy + R * (0.03 + i * 0.14)); ctx.stroke(); }
  // paws
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * R * 0.28, cy + R * 0.62, R * 0.15, R * 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 2.5); }
  // stripes
  ctx.fillStyle = m.m3; ctx.beginPath(); ctx.ellipse(cx, cy - R * 0.46, R * 0.07, R * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - R * 0.46, cy + R * 0.28, R * 0.1, R * 0.05, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + R * 0.44, cy + R * 0.34, R * 0.1, R * 0.05, -0.5, 0, Math.PI * 2); ctx.fill();
}
function motifRamen(ctx, cx, cy, R, m) {
  // steam
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - R * 0.3 + i * R * 0.3, cy - R * 0.22); ctx.bezierCurveTo(cx - R * 0.44 + i * R * 0.3, cy - R * 0.5, cx - R * 0.14 + i * R * 0.3, cy - R * 0.6, cx - R * 0.26 + i * R * 0.3, cy - R * 0.9); ctx.stroke(); }
  // bowl
  ctx.beginPath(); ctx.moveTo(cx - R * 0.86, cy + R * 0.0); ctx.quadraticCurveTo(cx - R * 0.8, cy + R * 0.68, cx, cy + R * 0.7); ctx.quadraticCurveTo(cx + R * 0.8, cy + R * 0.68, cx + R * 0.86, cy + R * 0.0); ctx.closePath(); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 3.5);
  ctx.fillStyle = m.m2; ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.34, R * 0.56, R * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  // rim
  ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.86, R * 0.2, 0, 0, Math.PI * 2); ctx.fillStyle = m.m3; ctx.fill(); sp(ctx, m.ink, 3.5);
  ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.02, R * 0.72, R * 0.15, 0, 0, Math.PI * 2); ctx.fillStyle = '#c97a2a'; ctx.fill();
  // noodles
  ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx - R * 0.5 + i * R * 0.1, cy + R * 0.02); ctx.bezierCurveTo(cx - R * 0.34 + i * R * 0.16, cy - R * 0.16, cx - R * 0.1 + i * R * 0.14, cy + R * 0.16, cx + R * 0.06 + i * R * 0.14, cy - R * 0.02); ctx.stroke(); }
  // egg half
  ctx.beginPath(); ctx.ellipse(cx - R * 0.36, cy - R * 0.04, R * 0.22, R * 0.16, -0.2, 0, Math.PI * 2); ctx.fillStyle = '#fff8ec'; ctx.fill(); sp(ctx, m.ink, 2.6); ctx.beginPath(); ctx.ellipse(cx - R * 0.36, cy - R * 0.04, R * 0.11, R * 0.085, -0.2, 0, Math.PI * 2); ctx.fillStyle = '#ffb02e'; ctx.fill();
  // naruto
  ctx.beginPath(); ctx.arc(cx + R * 0.4, cy + R * 0.0, R * 0.16, 0, Math.PI * 2); ctx.fillStyle = '#fff8ec'; ctx.fill(); sp(ctx, m.ink, 2.4); ctx.strokeStyle = '#ff7fa4'; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(cx + R * 0.4, cy + R * 0.0, R * 0.08, 0, Math.PI * 2); ctx.stroke();
  // greens
  ctx.fillStyle = '#5f9a3a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(cx + R * 0.02 + i * R * 0.12, cy - R * 0.08, R * 0.12, R * 0.06, i * 0.7, 0, Math.PI * 2); ctx.fill(); }
  // chopsticks
  ctx.strokeStyle = m.ink; ctx.lineWidth = R * 0.055; ctx.beginPath(); ctx.moveTo(cx + R * 0.5, cy - R * 0.36); ctx.lineTo(cx + R * 1.0, cy - R * 0.72); ctx.moveTo(cx + R * 0.58, cy - R * 0.28); ctx.lineTo(cx + R * 1.04, cy - R * 0.58); ctx.stroke();
}
function motifParfait(ctx, cx, cy, R, m) {
  // glass
  ctx.beginPath(); ctx.moveTo(cx - R * 0.46, cy - R * 0.44); ctx.lineTo(cx - R * 0.26, cy + R * 0.72); ctx.quadraticCurveTo(cx - R * 0.24, cy + R * 0.8, cx - R * 0.12, cy + R * 0.8); ctx.lineTo(cx + R * 0.12, cy + R * 0.8); ctx.quadraticCurveTo(cx + R * 0.24, cy + R * 0.8, cx + R * 0.26, cy + R * 0.72); ctx.lineTo(cx + R * 0.46, cy - R * 0.44); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(); sp(ctx, m.ink, 3.2);
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx - R * 0.4, cy - R * 0.3); ctx.lineTo(cx - R * 0.24, cy + R * 0.72); ctx.lineTo(cx + R * 0.24, cy + R * 0.72); ctx.lineTo(cx + R * 0.4, cy - R * 0.3); ctx.closePath(); ctx.clip();
  const layers = [[0.42, m.m1], [0.58, m.m2], [0.72, m.m3], [0.84, '#8a5a3a']];
  for (const [yy, c] of layers) { ctx.fillStyle = c; ctx.fillRect(cx - R, cy - R * 0.5 + R * yy, R * 2, R * 0.22); }
  ctx.restore();
  // whipped cream
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(cx - R * 0.36 + i * R * 0.18, cy - R * 0.46 - (i % 2) * R * 0.07, R * 0.18, 0, Math.PI * 2); ctx.fillStyle = '#fffaf0'; ctx.fill(); sp(ctx, 'rgba(120,90,70,0.55)', 2.4); }
  ctx.beginPath(); ctx.arc(cx + R * 0.28, cy - R * 0.72, R * 0.16, 0, Math.PI * 2); ctx.fillStyle = '#e8453c'; ctx.fill(); sp(ctx, m.ink, 2.6);
  ctx.beginPath(); ctx.ellipse(cx + R * 0.26, cy - R * 0.76, R * 0.05, R * 0.035, -0.4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
  // wafer
  ctx.save(); ctx.translate(cx + R * 0.5, cy - R * 0.64); ctx.rotate(0.55); fillRR(ctx, -R * 0.09, -R * 0.44, R * 0.18, R * 0.86, R * 0.04, '#f2c94c', m.ink, 2.6); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = R * 0.055; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - R * 0.3, cy - R * 0.18); ctx.lineTo(cx - R * 0.2, cy + R * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.86, R * 0.5, R * 0.08, 0, 0, Math.PI * 2); ctx.fillStyle = m.soft || 'rgba(255,255,255,0.4)'; ctx.fill();
}
function motifMountain(ctx, cx, cy, R, m) {
  ctx.fillStyle = m.m3; ctx.beginPath(); ctx.arc(cx + R * 0.46, cy - R * 0.5, R * 0.3, 0, Math.PI * 2); ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [dx, dy, s] of [[-R * 0.56, -R * 0.34, 0.24], [R * 0.58, -R * 0.1, 0.2], [-R * 0.2, -R * 0.62, 0.18]]) { ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, R * s, R * s * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx + dx + R * s * 0.6, cy + dy + R * s * 0.08, R * s * 0.7, R * s * 0.42, 0, 0, Math.PI * 2); ctx.fill(); }
  // mountain
  ctx.beginPath(); ctx.moveTo(cx - R * 0.96, cy + R * 0.66); ctx.lineTo(cx - R * 0.1, cy - R * 0.52); ctx.lineTo(cx + R * 0.08, cy - R * 0.32); ctx.lineTo(cx + R * 0.3, cy - R * 0.5); ctx.lineTo(cx + R * 0.98, cy + R * 0.66); ctx.closePath(); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 3.2);
  // snow cap
  ctx.beginPath(); ctx.moveTo(cx - R * 0.38, cy - R * 0.26); ctx.lineTo(cx - R * 0.1, cy - R * 0.52); ctx.lineTo(cx + R * 0.08, cy - R * 0.32); ctx.lineTo(cx + R * 0.3, cy - R * 0.5); ctx.lineTo(cx + R * 0.52, cy - R * 0.2); ctx.lineTo(cx + R * 0.32, cy - R * 0.28); ctx.lineTo(cx + R * 0.2, cy - R * 0.14); ctx.lineTo(cx + R * 0.04, cy - R * 0.3); ctx.lineTo(cx - R * 0.14, cy - R * 0.16); ctx.lineTo(cx - R * 0.24, cy - R * 0.3); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill();
  // foreground hills
  ctx.beginPath(); ctx.moveTo(cx - R, cy + R * 0.7); ctx.quadraticCurveTo(cx - R * 0.3, cy + R * 0.4, cx + R * 0.2, cy + R * 0.68); ctx.quadraticCurveTo(cx + R * 0.6, cy + R * 0.52, cx + R, cy + R * 0.72); ctx.lineTo(cx + R, cy + R * 0.9); ctx.lineTo(cx - R, cy + R * 0.9); ctx.closePath(); ctx.fillStyle = m.m2; ctx.fill(); sp(ctx, m.ink, 2.6);
  // birds
  ctx.strokeStyle = m.ink; ctx.lineWidth = 2.6; for (const [dx, dy] of [[-R * 0.5, -R * 0.06], [-R * 0.34, -R * 0.16], [R * 0.42, -R * 0.42]]) { ctx.beginPath(); ctx.moveTo(cx + dx - 8, cy + dy); ctx.quadraticCurveTo(cx + dx - 3, cy + dy - 6, cx + dx, cy + dy); ctx.quadraticCurveTo(cx + dx + 3, cy + dy - 6, cx + dx + 8, cy + dy); ctx.stroke(); }
}
function motifFlowers(ctx, cx, cy, R, m) {
  ctx.fillStyle = m.soft || 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.9, 0, Math.PI * 2); ctx.fill();
  // leaves
  for (const [dx, dy, a, s] of [[-R * 0.5, R * 0.32, -0.6, 0.3], [R * 0.48, R * 0.36, 0.5, 0.32], [-R * 0.1, R * 0.54, 0.1, 0.28], [R * 0.3, -R * 0.4, -1.0, 0.22]]) {
    ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, R * s, R * s * 0.45, 0, 0, Math.PI * 2); ctx.fillStyle = m.m2; ctx.fill(); sp(ctx, m.ink, 2.6); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-R * s * 0.7, 0); ctx.lineTo(R * s * 0.7, 0); ctx.stroke(); ctx.restore();
  }
  const flower = (fx, fy, fr, c1, c2) => {
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * fr * 0.62, fy + Math.sin(a) * fr * 0.62, fr * 0.5, fr * 0.36, a, 0, Math.PI * 2); ctx.fillStyle = c1; ctx.fill(); sp(ctx, m.ink, 2.8); }
    ctx.beginPath(); ctx.arc(fx, fy, fr * 0.32, 0, Math.PI * 2); ctx.fillStyle = c2; ctx.fill(); sp(ctx, m.ink, 2.6);
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; for (let i = 0; i < 5; i++) { const a = i * 1.3; ctx.beginPath(); ctx.arc(fx + Math.cos(a) * fr * 0.14, fy + Math.sin(a) * fr * 0.14, 2.4, 0, Math.PI * 2); ctx.fill(); }
  };
  flower(cx - R * 0.16, cy - R * 0.16, R * 0.44, m.m1, m.m3);
  flower(cx + R * 0.5, cy + R * 0.16, R * 0.28, m.m3, m.m1);
  flower(cx - R * 0.52, cy + R * 0.4, R * 0.24, m.m1, m.m3);
}
function motifCar(ctx, cx, cy, R, m) {
  // sun + hills
  ctx.fillStyle = m.m3; ctx.beginPath(); ctx.arc(cx + R * 0.56, cy - R * 0.54, R * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = m.m2; ctx.beginPath(); ctx.moveTo(cx - R, cy + R * 0.24); ctx.quadraticCurveTo(cx - R * 0.4, cy - R * 0.12, cx + R * 0.1, cy + R * 0.22); ctx.quadraticCurveTo(cx + R * 0.6, cy + R * 0.04, cx + R, cy + R * 0.2); ctx.lineTo(cx + R, cy + R * 0.5); ctx.lineTo(cx - R, cy + R * 0.5); ctx.closePath(); ctx.fill();
  // road
  ctx.fillStyle = m.ink; ctx.beginPath(); ctx.moveTo(cx - R * 0.98, cy + R * 0.76); ctx.lineTo(cx + R * 0.98, cy + R * 0.76); ctx.lineTo(cx + R * 0.78, cy + R * 0.42); ctx.lineTo(cx - R * 0.78, cy + R * 0.42); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 4; ctx.setLineDash([R * 0.14, R * 0.12]); ctx.beginPath(); ctx.moveTo(cx - R * 0.7, cy + R * 0.6); ctx.lineTo(cx + R * 0.7, cy + R * 0.6); ctx.stroke(); ctx.setLineDash([]);
  // car body
  ctx.beginPath(); ctx.moveTo(cx - R * 0.7, cy + R * 0.3); ctx.quadraticCurveTo(cx - R * 0.74, cy - R * 0.02, cx - R * 0.44, cy - R * 0.06); ctx.quadraticCurveTo(cx - R * 0.3, cy - R * 0.42, cx + R * 0.06, cy - R * 0.42); ctx.quadraticCurveTo(cx + R * 0.48, cy - R * 0.42, cx + R * 0.58, cy - R * 0.04); ctx.quadraticCurveTo(cx + R * 0.78, cy + R * 0.02, cx + R * 0.74, cy + R * 0.3); ctx.closePath(); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 3.4);
  // windows
  ctx.beginPath(); ctx.moveTo(cx - R * 0.34, cy - R * 0.1); ctx.quadraticCurveTo(cx - R * 0.24, cy - R * 0.34, cx + R * 0.02, cy - R * 0.34); ctx.lineTo(cx + R * 0.08, cy - R * 0.1); ctx.closePath(); ctx.fillStyle = '#cfeaf5'; ctx.fill(); sp(ctx, m.ink, 2.6);
  ctx.beginPath(); ctx.moveTo(cx + R * 0.14, cy - R * 0.1); ctx.lineTo(cx + R * 0.1, cy - R * 0.34); ctx.quadraticCurveTo(cx + R * 0.36, cy - R * 0.32, cx + R * 0.46, cy - R * 0.08); ctx.closePath(); ctx.fillStyle = '#cfeaf5'; ctx.fill(); sp(ctx, m.ink, 2.6);
  // headlights + wheels
  ctx.beginPath(); ctx.arc(cx - R * 0.56, cy + R * 0.14, R * 0.1, 0, Math.PI * 2); ctx.fillStyle = '#fff3c0'; ctx.fill(); sp(ctx, m.ink, 2.4);
  ctx.beginPath(); ctx.arc(cx + R * 0.6, cy + R * 0.14, R * 0.1, 0, Math.PI * 2); ctx.fillStyle = '#fff3c0'; ctx.fill(); sp(ctx, m.ink, 2.4);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * R * 0.44, cy + R * 0.38, R * 0.17, 0, Math.PI * 2); ctx.fillStyle = '#2a2530'; ctx.fill(); sp(ctx, m.ink, 3); ctx.beginPath(); ctx.arc(cx + s * R * 0.44, cy + R * 0.38, R * 0.07, 0, Math.PI * 2); ctx.fillStyle = '#d9d2c0'; ctx.fill(); }
  // heart puff
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (const [dx, dy] of [[-R * 0.84, cy + R * 0.24], [-R * 0.96, cy + R * 0.12]]) { ctx.beginPath(); ctx.arc(cx + dx, dy, R * 0.1, 0, Math.PI * 2); ctx.fill(); }
}
function motifCoffee(ctx, cx, cy, R, m) {
  // saucer
  ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.56, R * 0.82, R * 0.17, 0, 0, Math.PI * 2); ctx.fillStyle = m.m2; ctx.fill(); sp(ctx, m.ink, 3.2);
  // cup
  ctx.beginPath(); ctx.moveTo(cx - R * 0.56, cy - R * 0.1); ctx.quadraticCurveTo(cx - R * 0.52, cy + R * 0.44, cx - R * 0.24, cy + R * 0.46); ctx.lineTo(cx + R * 0.24, cy + R * 0.46); ctx.quadraticCurveTo(cx + R * 0.52, cy + R * 0.44, cx + R * 0.56, cy - R * 0.1); ctx.closePath(); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 3.4);
  // handle
  ctx.beginPath(); ctx.arc(cx + R * 0.62, cy + R * 0.1, R * 0.22, -Math.PI * 0.5, Math.PI * 0.5); ctx.strokeStyle = m.m1; ctx.lineWidth = R * 0.13; ctx.stroke(); ctx.strokeStyle = m.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + R * 0.62, cy + R * 0.12, R * 0.26, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + R * 0.62, cy + R * 0.12, R * 0.14, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  // coffee surface
  ctx.beginPath(); ctx.ellipse(cx, cy - R * 0.1, R * 0.56, R * 0.14, 0, 0, Math.PI * 2); ctx.fillStyle = '#6a3f27'; ctx.fill(); sp(ctx, m.ink, 3);
  // latte heart
  ctx.save(); ctx.translate(cx, cy - R * 0.12); ctx.fillStyle = '#fff3dc'; ctx.beginPath(); ctx.moveTo(0, R * 0.1); ctx.bezierCurveTo(-R * 0.28, -R * 0.08, -R * 0.16, -R * 0.24, 0, -R * 0.1); ctx.bezierCurveTo(R * 0.16, -R * 0.24, R * 0.28, -R * 0.08, 0, R * 0.1); ctx.fill(); ctx.restore();
  // steam
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - R * 0.3 + i * R * 0.3, cy - R * 0.44); ctx.bezierCurveTo(cx - R * 0.44 + i * R * 0.3, cy - R * 0.68, cx - R * 0.16 + i * R * 0.3, cy - R * 0.76, cx - R * 0.28 + i * R * 0.3, cy - R * 0.98); ctx.stroke(); }
  // beans
  for (const [dx, dy, a] of [[-R * 0.74, cy + R * 0.74, 0.4], [R * 0.72, cy + R * 0.76, -0.3], [R * 0.34, cy + R * 0.88, 0.8]]) { ctx.save(); ctx.translate(cx + dx, dy); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, R * 0.13, R * 0.09, 0, 0, Math.PI * 2); ctx.fillStyle = '#6a3f27'; ctx.fill(); sp(ctx, m.ink, 2.2); ctx.beginPath(); ctx.moveTo(-R * 0.08, 0); ctx.quadraticCurveTo(0, R * 0.05, R * 0.08, 0); ctx.strokeStyle = '#f3d9a8'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
}
function motifStars(ctx, cx, cy, R, m) {
  // crescent moon
  ctx.beginPath(); ctx.arc(cx, cy - R * 0.08, R * 0.58, 0, Math.PI * 2); ctx.fillStyle = m.m1; ctx.fill();
  ctx.beginPath(); ctx.arc(cx + R * 0.26, cy - R * 0.24, R * 0.5, 0, Math.PI * 2); ctx.fillStyle = m.bg; ctx.fill();
  // stars
  const pts = [[-R * 0.72, -R * 0.62, 0.14], [R * 0.62, -R * 0.4, 0.18], [R * 0.78, R * 0.22, 0.11], [-R * 0.6, R * 0.2, 0.1], [R * 0.2, R * 0.42, 0.12], [-R * 0.2, -R * 0.8, 0.09], [R * 0.5, -R * 0.78, 0.09]];
  for (const [dx, dy, s] of pts) { starShape(ctx, cx + dx, cy + dy, R * s, 5, 0.42); ctx.fillStyle = m.m2; ctx.fill(); sp(ctx, m.ink, 1.8); }
  // constellation lines
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(cx - R * 0.72, cy - R * 0.62); ctx.lineTo(cx - R * 0.2, cy - R * 0.8); ctx.lineTo(cx + R * 0.5, cy - R * 0.78); ctx.stroke(); ctx.setLineDash([]);
  // ring
  ctx.strokeStyle = m.m3; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.66, R * 0.66, R * 0.15, 0, 0, Math.PI * 2); ctx.stroke();
}
function motifPuzzle(ctx, cx, cy, R, m) {
  // sudoku grid
  const g = R * 1.48, cell = g / 9, gx = cx - g / 2, gy = cy - g / 2;
  fillRR(ctx, gx, gy, g, g, 10, '#fffaf0', m.ink, 3.2);
  ctx.strokeStyle = 'rgba(40,35,50,0.28)'; ctx.lineWidth = 1.4;
  for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.moveTo(gx + i * cell, gy); ctx.lineTo(gx + i * cell, gy + g); ctx.moveTo(gx, gy + i * cell); ctx.lineTo(gx + g, gy + i * cell); ctx.stroke(); }
  ctx.strokeStyle = m.ink; ctx.lineWidth = 3;
  for (let i = 0; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(gx + i * 3 * cell, gy); ctx.lineTo(gx + i * 3 * cell, gy + g); ctx.moveTo(gx, gy + i * 3 * cell); ctx.lineTo(gx + g, gy + i * 3 * cell); ctx.stroke(); }
  const nums = [[0, 0, '5'], [0, 2, '3'], [0, 4, '7'], [1, 1, '6'], [1, 5, '1'], [2, 3, '9'], [3, 0, '8'], [3, 6, '4'], [4, 2, '2'], [4, 4, '5'], [4, 8, '1'], [5, 7, '7'], [6, 1, '9'], [6, 5, '3'], [7, 3, '2'], [7, 8, '6'], [8, 0, '4'], [8, 6, '8']];
  for (const [r, c, v] of nums) fitText(ctx, v, gx + c * cell + cell / 2, gy + r * cell + cell / 2 + 1, cell * 0.8, cell * 0.78, { color: m.m1, align: 'center', weight: 800, family: EN });
  // pencil
  ctx.save(); ctx.translate(cx + R * 0.68, cy + R * 0.62); ctx.rotate(0.7);
  fillRR(ctx, -R * 0.7, -R * 0.09, R * 1.0, R * 0.18, R * 0.03, m.m2, m.ink, 2.4);
  ctx.beginPath(); ctx.moveTo(R * 0.3, -R * 0.09); ctx.lineTo(R * 0.56, 0); ctx.lineTo(R * 0.3, R * 0.09); ctx.closePath(); ctx.fillStyle = '#ffe9c0'; ctx.fill(); sp(ctx, m.ink, 2.2);
  fillRR(ctx, -R * 0.82, -R * 0.09, R * 0.16, R * 0.18, R * 0.03, '#ff8fa8', m.ink, 2.2);
  ctx.restore();
}
function motifGame(ctx, cx, cy, R, m) {
  // handheld console
  fillRR(ctx, cx - R * 0.54, cy - R * 0.4, R * 1.08, R * 1.62, R * 0.2, m.m2, m.ink, 3.4);
  fillRR(ctx, cx - R * 0.44, cy - R * 0.3, R * 0.88, R * 0.66, R * 0.08, '#bff0e8', m.ink, 2.8);
  // screen heart + blocks
  ctx.save(); roundRect(ctx, cx - R * 0.44, cy - R * 0.3, R * 0.88, R * 0.66, R * 0.08); ctx.clip();
  ctx.fillStyle = m.m3; ctx.fillRect(cx - R * 0.44, cy + R * 0.1, R * 0.88, R * 0.3);
  ctx.fillStyle = m.m1; ctx.fillRect(cx - R * 0.44, cy + R * 0.16, R * 0.3, R * 0.16);
  ctx.fillStyle = m.ink; ctx.fillRect(cx + R * 0.12, cy - R * 0.08, R * 0.16, R * 0.16);
  ctx.beginPath(); ctx.arc(cx + R * 0.04, cy - R * 0.06, R * 0.09, 0, Math.PI * 2); ctx.fillStyle = '#ffd23f'; ctx.fill();
  // pixel heart
  const heart = (hx, hy, s) => { ctx.fillStyle = '#e8453c'; for (const [px, py] of [[-1, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) ctx.fillRect(hx + px * s, hy + py * s, s, s); };
  heart(cx - R * 0.24, cy - R * 0.2, R * 0.06);
  ctx.restore();
  // dpad
  fillRR(ctx, cx - R * 0.44, cy + R * 0.52, R * 0.42, R * 0.14, 4, m.ink);
  fillRR(ctx, cx - R * 0.3, cy + R * 0.38, R * 0.14, R * 0.42, 4, m.ink);
  // buttons
  for (const [dx, dy, c] of [[R * 0.28, cy + R * 0.52, '#e8453c'], [R * 0.46, cy + R * 0.44, '#ffd23f']]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, R * 0.1, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); sp(ctx, m.ink, 2.4); }
  // sparkles
  for (const [dx, dy] of [[-R * 0.9, -R * 0.7], [R * 0.86, -R * 0.72], [R * 0.94, R * 0.86]]) { starShape(ctx, cx + dx, cy + dy, R * 0.16, 4, 0.35); ctx.fillStyle = m.m3; ctx.fill(); }
}
function motifMusic(ctx, cx, cy, R, m) {
  // headphones
  ctx.beginPath(); ctx.arc(cx, cy - R * 0.05, R * 0.72, Math.PI * 1.08, Math.PI * 1.92); ctx.strokeStyle = m.ink; ctx.lineWidth = R * 0.24; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy - R * 0.05, R * 0.72, Math.PI * 1.08, Math.PI * 1.92); ctx.strokeStyle = m.m1; ctx.lineWidth = R * 0.14; ctx.stroke();
  for (const s of [-1, 1]) { fillRR(ctx, cx + s * R * 0.72 - R * 0.22, cy - R * 0.1, R * 0.44, R * 0.72, R * 0.2, m.m2, m.ink, 3.4); fillRR(ctx, cx + s * R * 0.72 - R * 0.12, cy + R * 0.02, R * 0.24, R * 0.48, R * 0.12, m.m1, m.ink, 2.4); }
  // notes
  for (const [dx, dy, sc] of [[-R * 0.34, cy + R * 0.46, 1], [R * 0.16, cy + R * 0.66, 0.8], [R * 0.5, cy + R * 0.36, 1.1]]) {
    ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.scale(sc, sc);
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.16, R * 0.12, -0.35, 0, Math.PI * 2); ctx.fillStyle = m.m3; ctx.fill(); sp(ctx, m.ink, 2.6);
    ctx.strokeStyle = m.m3; ctx.lineWidth = R * 0.075; ctx.beginPath(); ctx.moveTo(R * 0.13, 0); ctx.lineTo(R * 0.13, -R * 0.52); ctx.quadraticCurveTo(R * 0.4, -R * 0.5, R * 0.42, -R * 0.28); ctx.stroke();
    ctx.restore();
  }
}
function motifOnigiri(ctx, cx, cy, R, m) {
  // kawaii onigiri
  ctx.beginPath(); ctx.moveTo(cx, cy - R * 0.72); ctx.quadraticCurveTo(cx + R * 0.14, cy - R * 0.74, cx + R * 0.24, cy - R * 0.54); ctx.lineTo(cx + R * 0.8, cy + R * 0.52); ctx.quadraticCurveTo(cx + R * 0.92, cy + R * 0.78, cx + R * 0.62, cy + R * 0.78); ctx.lineTo(cx - R * 0.62, cy + R * 0.78); ctx.quadraticCurveTo(cx - R * 0.92, cy + R * 0.78, cx - R * 0.8, cy + R * 0.52); ctx.lineTo(cx - R * 0.24, cy - R * 0.54); ctx.quadraticCurveTo(cx - R * 0.14, cy - R * 0.74, cx, cy - R * 0.72); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill(); sp(ctx, m.ink, 3.6);
  // nori
  fillRR(ctx, cx - R * 0.34, cy + R * 0.2, R * 0.68, R * 0.58, 6, '#243a30', m.ink, 2.8);
  // face
  ctx.fillStyle = m.ink; ctx.beginPath(); ctx.arc(cx - R * 0.19, cy - R * 0.08, R * 0.075, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(cx + R * 0.19, cy - R * 0.08, R * 0.075, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(cx - R * 0.22, cy - R * 0.11, R * 0.024, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(cx + R * 0.16, cy - R * 0.11, R * 0.024, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = m.m3; ctx.beginPath(); ctx.ellipse(cx - R * 0.32, cy + R * 0.06, R * 0.10, R * 0.06, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx + R * 0.32, cy + R * 0.06, R * 0.10, R * 0.06, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = m.ink; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(cx - R * 0.08, cy + R * 0.07); ctx.quadraticCurveTo(cx, cy + R * 0.16, cx + R * 0.08, cy + R * 0.07); ctx.stroke();
  // sparkle + heart
  starShape(ctx, cx + R * 0.72, cy - R * 0.58, R * 0.16, 4, 0.35); ctx.fillStyle = m.m3; ctx.fill();
  ctx.fillStyle = '#ff8a9a'; ctx.beginPath(); ctx.moveTo(cx - R * 0.78, cy - R * 0.46); ctx.bezierCurveTo(cx - R * 0.94, cy - R * 0.62, cx - R * 0.8, cy - R * 0.76, cx - R * 0.7, cy - R * 0.64); ctx.bezierCurveTo(cx - R * 0.6, cy - R * 0.76, cx - R * 0.46, cy - R * 0.62, cx - R * 0.78, cy - R * 0.46); ctx.fill();
  // steam
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = R * 0.06; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * R * 0.36, cy - R * 0.82); ctx.bezierCurveTo(cx + s * R * 0.5, cy - R * 0.94, cx + s * R * 0.22, cy - R * 1.0, cx + s * R * 0.34, cy - R * 1.12); ctx.stroke(); }
}
function motifTrain(ctx, cx, cy, R, m) {
  // hills + sun
  ctx.fillStyle = m.m3; ctx.beginPath(); ctx.arc(cx - R * 0.56, cy - R * 0.5, R * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = m.m2; ctx.beginPath(); ctx.moveTo(cx - R, cy + R * 0.48); ctx.quadraticCurveTo(cx - R * 0.4, cy - R * 0.06, cx + R * 0.14, cy + R * 0.44); ctx.quadraticCurveTo(cx + R * 0.58, cy + R * 0.2, cx + R, cy + R * 0.46); ctx.lineTo(cx + R, cy + R * 0.72); ctx.lineTo(cx - R, cy + R * 0.72); ctx.closePath(); ctx.fill();
  // track
  ctx.fillStyle = m.ink; ctx.fillRect(cx - R, cy + R * 0.72, R * 2, R * 0.1);
  ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 3; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(cx + i * R * 0.24, cy + R * 0.6); ctx.lineTo(cx + i * R * 0.24, cy + R * 0.84); ctx.stroke(); }
  // train
  fillRR(ctx, cx - R * 0.78, cy + R * 0.02, R * 1.56, R * 0.64, R * 0.18, m.m1, m.ink, 3.4);
  fillRR(ctx, cx - R * 0.66, cy + R * 0.12, R * 0.44, R * 0.28, R * 0.08, '#cfeaf5', m.ink, 2.6);
  fillRR(ctx, cx + R * 0.06, cy + R * 0.12, R * 0.5, R * 0.28, R * 0.08, '#cfeaf5', m.ink, 2.6);
  ctx.fillStyle = m.m3; ctx.fillRect(cx - R * 0.78, cy + R * 0.48, R * 1.56, R * 0.08);
  // wheels
  for (const dx of [-R * 0.44, R * 0.4]) { ctx.beginPath(); ctx.arc(cx + dx, cy + R * 0.7, R * 0.11, 0, Math.PI * 2); ctx.fillStyle = '#2a2530'; ctx.fill(); sp(ctx, m.ink, 2.4); }
  // window face
  ctx.fillStyle = m.ink; ctx.beginPath(); ctx.arc(cx - R * 0.52, cy + R * 0.24, R * 0.035, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(cx - R * 0.36, cy + R * 0.24, R * 0.035, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = m.ink; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(cx - R * 0.44, cy + R * 0.29, R * 0.06, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
}
function motifCamera(ctx, cx, cy, R, m) {
  // body
  fillRR(ctx, cx - R * 0.86, cy - R * 0.36, R * 1.72, R * 1.06, R * 0.16, m.m1, m.ink, 3.6);
  fillRR(ctx, cx - R * 0.86, cy - R * 0.36, R * 1.72, R * 0.3, R * 0.16, m.m2, m.ink, 3.4);
  // viewfinder hump
  fillRR(ctx, cx - R * 0.26, cy - R * 0.56, R * 0.52, R * 0.26, R * 0.08, m.m2, m.ink, 3.2);
  // lens
  ctx.beginPath(); ctx.arc(cx, cy + R * 0.18, R * 0.44, 0, Math.PI * 2); ctx.fillStyle = '#2a2a3a'; ctx.fill(); sp(ctx, m.ink, 3.4);
  ctx.beginPath(); ctx.arc(cx, cy + R * 0.18, R * 0.32, 0, Math.PI * 2); ctx.fillStyle = '#3f6a9a'; ctx.fill(); sp(ctx, m.ink, 2.6);
  ctx.beginPath(); ctx.arc(cx, cy + R * 0.18, R * 0.2, 0, Math.PI * 2); ctx.fillStyle = '#1f2a3a'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx - R * 0.1, cy + R * 0.08, R * 0.08, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx + R * 0.12, cy + R * 0.28, R * 0.035, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
  // flash + button
  fillRR(ctx, cx + R * 0.42, cy - R * 0.22, R * 0.32, R * 0.18, 4, m.m3, m.ink, 2.4);
  ctx.beginPath(); ctx.arc(cx - R * 0.56, cy - R * 0.52, R * 0.1, 0, Math.PI * 2); ctx.fillStyle = m.m3; ctx.fill(); sp(ctx, m.ink, 2.6);
  // strap
  ctx.strokeStyle = m.m1; ctx.lineWidth = R * 0.1; ctx.beginPath(); ctx.moveTo(cx - R * 0.82, cy - R * 0.3); ctx.quadraticCurveTo(cx - R * 1.2, cy - R * 0.8, cx - R * 0.8, cy - R * 1.0); ctx.stroke();
  // sparkle
  starShape(ctx, cx + R * 0.78, cy - R * 0.66, R * 0.18, 4, 0.35); ctx.fillStyle = m.m3; ctx.fill();
}
function motifPlants(ctx, cx, cy, R, m) {
  // monstera-ish leaves in a pot
  ctx.fillStyle = m.m2;
  for (const [dx, dy, a, s] of [[-R * 0.44, -R * 0.34, -0.5, 0.92], [R * 0.42, -R * 0.38, 0.45, 0.92], [0, -R * 0.62, 0.02, 1.0], [-R * 0.3, -R * 0.02, -1.1, 0.7], [R * 0.34, -R * 0.04, 1.1, 0.7]]) {
    ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.44 * s, R * 0.3 * s, 0, 0, Math.PI * 2); ctx.fillStyle = m.m1; ctx.fill(); sp(ctx, m.ink, 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, R * 0.28 * s); ctx.lineTo(0, -R * 0.28 * s); ctx.stroke();
    ctx.restore();
  }
  // stems
  // pot
  ctx.beginPath(); ctx.moveTo(cx - R * 0.5, cy + R * 0.42); ctx.lineTo(cx + R * 0.5, cy + R * 0.42); ctx.lineTo(cx + R * 0.38, cy + R * 0.96); ctx.lineTo(cx - R * 0.38, cy + R * 0.96); ctx.closePath(); ctx.fillStyle = m.m3; ctx.fill(); sp(ctx, m.ink, 3.4);
  fillRR(ctx, cx - R * 0.56, cy + R * 0.32, R * 1.12, R * 0.2, R * 0.08, m.m3, m.ink, 3.2);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(cx - R * 0.42, cy + R * 0.56, R * 0.14, R * 0.34);
  // sparkles
  for (const [dx, dy] of [[-R * 0.84, cy - R * 0.76], [R * 0.84, cy - R * 0.82]]) { starShape(ctx, cx + dx, dy, R * 0.14, 4, 0.35); ctx.fillStyle = m.m3; ctx.fill(); }
}
function motifBooks(ctx, cx, cy, R, m) {
  // stacked books
  const bks = [[-R * 0.74, cy + R * 0.24, R * 1.5, R * 0.34, m.m1], [-R * 0.6, cy - R * 0.06, R * 1.28, R * 0.3, m.m2], [-R * 0.42, cy - R * 0.36, R * 0.98, R * 0.34, m.m3]];
  for (const [bx, by, bw, bh, c] of bks) {
    fillRR(ctx, cx + bx, cy + by, bw, bh, 6, c, m.ink, 3.2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(cx + bx + bw - R * 0.16, cy + by + 5, R * 0.07, bh - 10);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(cx + bx + R * 0.1, cy + by + 6, bw * 0.5, 4);
  }
  // cup on top
  fillRR(ctx, cx - R * 0.04, cy - R * 0.88, R * 0.42, R * 0.44, R * 0.1, '#fff3dc', m.ink, 3);
  ctx.strokeStyle = m.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + R * 0.4, cy - R * 0.68, R * 0.13, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = R * 0.055; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + R * 0.08, cy - R * 0.94); ctx.bezierCurveTo(cx - R * 0.04, cy - R * 1.08, cx + R * 0.2, cy - R * 1.12, cx + R * 0.08, cy - R * 1.26); ctx.stroke();
  // glasses
  ctx.strokeStyle = m.ink; ctx.lineWidth = 3;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + R * 0.62, cy + R * 0.66, R * 0.16, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(); ctx.stroke(); }
}
function motifLighthouse(ctx, cx, cy, R, m) {
  // moon
  ctx.fillStyle = m.m2; ctx.beginPath(); ctx.arc(cx - R * 0.56, cy - R * 0.56, R * 0.26, 0, Math.PI * 2); ctx.fill();
  // sea
  ctx.fillStyle = m.m2; ctx.beginPath(); ctx.moveTo(cx - R, cy + R * 0.42); ctx.quadraticCurveTo(cx - R * 0.5, cy + R * 0.26, cx, cy + R * 0.42); ctx.quadraticCurveTo(cx + R * 0.5, cy + R * 0.58, cx + R, cy + R * 0.42); ctx.lineTo(cx + R, cy + R); ctx.lineTo(cx - R, cy + R); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx - R * 0.8 + i * R * 0.5, cy + R * 0.64 + (i % 2) * R * 0.14); ctx.quadraticCurveTo(cx - R * 0.6 + i * R * 0.5, cy + R * 0.56 + (i % 2) * R * 0.14, cx - R * 0.4 + i * R * 0.5, cy + R * 0.64 + (i % 2) * R * 0.14); ctx.stroke(); }
  // rock
  ctx.beginPath(); ctx.moveTo(cx - R * 0.36, cy + R * 0.46); ctx.quadraticCurveTo(cx - R * 0.2, cy + R * 0.12, cx + R * 0.1, cy + R * 0.16); ctx.quadraticCurveTo(cx + R * 0.36, cy + R * 0.18, cx + R * 0.42, cy + R * 0.46); ctx.closePath(); ctx.fillStyle = m.m3; ctx.fill(); sp(ctx, m.ink, 3);
  // tower
  ctx.beginPath(); ctx.moveTo(cx - R * 0.2, cy + R * 0.18); ctx.lineTo(cx - R * 0.12, cy - R * 0.5); ctx.lineTo(cx + R * 0.12, cy - R * 0.5); ctx.lineTo(cx + R * 0.2, cy + R * 0.18); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill(); sp(ctx, m.ink, 3.2);
  ctx.fillStyle = '#e8453c'; ctx.fillRect(cx - R * 0.17, cy - R * 0.22, R * 0.34, R * 0.14);
  ctx.fillRect(cx - R * 0.145, cy - R * 0.46, R * 0.29, R * 0.1);
  // lamp room
  fillRR(ctx, cx - R * 0.18, cy - R * 0.72, R * 0.36, R * 0.24, 4, '#ffd76a', m.ink, 3);
  ctx.beginPath(); ctx.moveTo(cx - R * 0.24, cy - R * 0.74); ctx.lineTo(cx, cy - R * 0.94); ctx.lineTo(cx + R * 0.24, cy - R * 0.74); ctx.closePath(); ctx.fillStyle = '#e8453c'; ctx.fill(); sp(ctx, m.ink, 3);
  // beam
  ctx.fillStyle = 'rgba(255,230,150,0.35)'; ctx.beginPath(); ctx.moveTo(cx + R * 0.16, cy - R * 0.64); ctx.lineTo(cx + R * 1.0, cy - R * 0.9); ctx.lineTo(cx + R * 1.0, cy - R * 0.34); ctx.closePath(); ctx.fill();
}
function motifSweets(ctx, cx, cy, R, m) {
  // donut + macarons + candy
  ctx.beginPath(); ctx.arc(cx - R * 0.12, cy + R * 0.06, R * 0.6, 0, Math.PI * 2); ctx.fillStyle = '#f2c98a'; ctx.fill(); sp(ctx, m.ink, 3.4);
  ctx.beginPath(); ctx.arc(cx - R * 0.12, cy + R * 0.06, R * 0.6, 0, Math.PI * 2); ctx.fillStyle = m.m1; ctx.fill();
  ctx.beginPath(); ctx.arc(cx - R * 0.12, cy + R * 0.06, R * 0.22, 0, Math.PI * 2); ctx.fillStyle = '#fff3dc'; ctx.fill(); sp(ctx, m.ink, 3);
  ctx.fillStyle = '#fff8e8'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx - R * 0.12 + Math.cos(i * 0.9) * R * 0.4, cy + R * 0.06 + Math.sin(i * 0.9) * R * 0.4, R * 0.035, 0, Math.PI * 2); ctx.fill(); }
  // macarons
  for (const [dx, dy, c] of [[R * 0.56, cy - R * 0.4, m.m2], [R * 0.7, cy + R * 0.46, m.m3]]) {
    ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy - R * 0.1, R * 0.19, R * 0.13, 0, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); sp(ctx, m.ink, 2.8);
    ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy + R * 0.1, R * 0.19, R * 0.13, 0, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); sp(ctx, m.ink, 2.8);
    fillRR(ctx, cx + dx - R * 0.17, cy + dy - R * 0.055, R * 0.34, R * 0.11, 4, '#fff8ec', m.ink, 2);
  }
  starShape(ctx, cx - R * 0.72, cy - R * 0.54, R * 0.18, 4, 0.35); ctx.fillStyle = m.m3; ctx.fill();
}

const MOTIFS = { rain: motifRain, cat: motifCat, ramen: motifRamen, parfait: motifParfait, mountain: motifMountain, flowers: motifFlowers, car: motifCar, coffee: motifCoffee, stars: motifStars, puzzle: motifPuzzle, game: motifGame, music: motifMusic, onigiri: motifOnigiri, train: motifTrain, camera: motifCamera, plants: motifPlants, books: motifBooks, lighthouse: motifLighthouse, sweets: motifSweets };

// ---------------------------------------------------------------------------
// COVER COMPOSITION
// ---------------------------------------------------------------------------
function drawCover(ctx, x, y, w, h, o) {
  const m = { m1: o.m1, m2: o.m2, m3: o.m3, ink: '#221d2c', bg: o.bg2, soft: o.soft };
  // background
  ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, o.bg1], [1, o.bg2]]);
  ctx.fillRect(x, y, w, h);
  // pattern
  if (o.pat === 'dots') {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.arc(x + ((i * 53) % w), y + ((i * 89) % h), 4 + (i % 3) * 2, 0, Math.PI * 2); ctx.fill(); }
  } else if (o.pat === 'stripes') {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = -8; i < 14; i++) { ctx.beginPath(); ctx.moveTo(x + i * 34, y); ctx.lineTo(x + i * 34 + 16, y); ctx.lineTo(x + i * 34 - 60, y + h); ctx.lineTo(x + i * 34 - 76, y + h); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  } else if (o.pat === 'rays') {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(x + w * 0.5, y + h * 0.62); ctx.lineTo(x + w * 0.5 + Math.cos(i * 0.48) * w * 1.2, y + h * 0.62 + Math.sin(i * 0.48) * w * 1.2); ctx.lineTo(x + w * 0.5 + Math.cos(i * 0.48 + 0.16) * w * 1.2, y + h * 0.62 + Math.sin(i * 0.48 + 0.16) * w * 1.2); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  // motif
  const fn = MOTIFS[o.motif] || motifCat;
  const mx = x + w * (o.mx ?? 0.5), my = y + h * (o.my ?? 0.58), mr = w * (o.ms ?? 0.58);
  ctx.save();
  if (o.motif === 'rain') { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(mx, my, mr * 1.25, 0, Math.PI * 2); ctx.fill(); }
  fn(ctx, mx, my, mr, m);
  ctx.restore();

  // masthead
  const title = o.title;
  const tY = y + h * 0.16;
  if (o.tstyle === 'band') {
    // coloured band behind title
    ctx.save();
    const bh = h * 0.19;
    fillRR(ctx, x + w * 0.07, y + h * 0.055, w * 0.86, bh, 8, o.tband || o.accent, 'rgba(30,25,40,0.35)', 2);
    fitText(ctx, title, x + w * 0.5, y + h * 0.055 + bh * 0.52, w * 0.78, h * 0.155, { color: o.tcolor || '#fff8e8', align: 'center', weight: 800 });
    ctx.restore();
  } else {
    fitText(ctx, title, x + w * 0.5, tY, w * 0.9, h * 0.19, { color: o.tcolor || '#fff8e8', align: 'center', weight: 800, stroke: o.tstroke || 'rgba(25,20,35,0.85)', strokeW: Math.max(4, w * 0.035) });
  }
  // kicker
  if (o.kicker) {
    const kw = w * 0.34, kh = h * 0.09;
    fillRR(ctx, x + w * 0.055, y + h * 0.045, kw, kh, 6, o.kband || '#fff3dc', 'rgba(30,25,40,0.45)', 1.6);
    fitText(ctx, o.kicker, x + w * 0.055 + kw / 2, y + h * 0.045 + kh * 0.54, kw * 0.86, h * 0.06, { color: o.kcolor || '#3a2a25', align: 'center', weight: 800 });
  }
  // cover lines
  const lines = o.lines || [];
  lines.forEach((ln, i) => {
    const ly = y + h * (0.32 + i * 0.095);
    const side = ln.side || (i % 2 === 0 ? 'l' : 'r');
    const lw = Math.min(w * 0.62, ln.t.length * w * 0.072 + w * 0.09);
    const lx = side === 'l' ? x + w * 0.045 : x + w * 0.955 - lw;
    ctx.save();
    fillRR(ctx, lx, ly - h * 0.042, lw, h * 0.084, 5, ln.bg || 'rgba(255,248,232,0.94)', 'rgba(30,25,40,0.35)', 1.4);
    fitText(ctx, ln.t, lx + lw / 2, ly + 1, lw * 0.88, h * 0.062, { color: ln.c || '#3a2a25', align: 'center', weight: 800 });
    ctx.restore();
  });
  // footer strip
  ctx.fillStyle = 'rgba(25,20,35,0.62)'; ctx.fillRect(x, y + h * 0.915, w, h * 0.085);
  fitText(ctx, o.issue || '10月号', x + w * 0.06, y + h * 0.958, w * 0.36, h * 0.05, { color: '#fff3dc', align: 'left', weight: 700 });
  fitText(ctx, o.price || '定価 580円', x + w * 0.95, y + h * 0.958, w * 0.36, h * 0.05, { color: '#fff3dc', align: 'right', weight: 700 });
  // barcode
  const bx = x + w * 0.78, by = y + h * 0.855, bw = w * 0.18, bh = h * 0.052;
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = '#221d2c';
  for (let i = 0; i < 12; i++) ctx.fillRect(bx + 3 + i * (bw - 6) / 12, by + 2, ((i * 7) % 3 === 0) ? 2 : 1, bh - 4);
  // spine sheen + edge
  ctx.fillStyle = lg(ctx, x, 0, x + w * 0.16, 0, [[0, 'rgba(0,0,0,0.22)'], [0.5, 'rgba(255,255,255,0.16)'], [1, 'rgba(0,0,0,0)']]);
  ctx.fillRect(x, y, w * 0.16, h);
  ctx.strokeStyle = 'rgba(25,20,35,0.55)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

// ---------------------------------------------------------------------------
// 36 COVER SPECS
// ---------------------------------------------------------------------------
const C = [];
const m = (title, o) => C.push({
  title, kicker: '10月号', issue: '2026 10月号', price: '定価 580円',
  bg1: '#2aa7a0', bg2: '#166a6b', accent: '#ffd76a', tcolor: '#fff8e8', tstroke: '#123c44', tstyle: 'plain',
  m1: '#ffd76a', m2: '#ff8a63', m3: '#fff4dc', pat: 'dots', motif: 'cat', lines: [], ...o,
});

m('雨音', { motif: 'rain', bg1: '#3f8fd8', bg2: '#1f3f8a', m1: '#ff8a63', m2: '#7fb8e8', m3: '#bfe3ff', pat: 'dots', tcolor: '#fff8e8', kicker: '雨の日特集', lines: [{ t: '雨の日は、家でゆっくり。', bg: '#fff3dc', c: '#1f3f6a' }, { t: '付録 あまやどりエコバッグ', side: 'r', bg: '#ffd76a', c: '#3a2a1a' }] });
m('ねこ日和', { motif: 'cat', bg1: '#ffe9c4', bg2: '#ffc98a', m1: '#f2a25a', m2: '#fff3dc', m3: '#ff8a63', tcolor: '#7a3a1a', tstroke: '#fff8ec', kicker: '特集 雨の日の猫', pat: 'dots', lines: [{ t: 'うちの子がいちばん', bg: '#e8664a', c: '#fff8e8' }, { t: '保護ねこカレンダー付き', side: 'r', bg: '#fff8ec', c: '#7a3a1a' }] });
m('おうちごはん', { motif: 'ramen', bg1: '#fff1d0', bg2: '#ffd9a0', m1: '#e8453c', m2: '#fff3dc', m3: '#ffd23f', tcolor: '#c93a2a', tstroke: '#fff8ec', kicker: '保存版 秋のレシピ', pat: 'stripes', lines: [{ t: '深夜の一杯、あったか。', bg: '#c93a2a', c: '#fff8e8' }, { t: '10分でできる 汁なし麺', side: 'r', bg: '#fff8ec', c: '#7a2a1a' }] });
m('旅と雨', { motif: 'mountain', bg1: '#2a3f7a', bg2: '#1a2450', m1: '#5a8fd8', m2: '#3f8a6a', m3: '#ffd76a', tcolor: '#fff8e8', kicker: '秋の温泉特集', pat: 'rays', lines: [{ t: '雨の日こそ、遠出しよう', bg: '#ffd76a', c: '#2a2a4a' }, { t: 'ローカル線で行く 小さな旅', side: 'r', bg: '#fff3dc', c: '#2a3f7a' }] });
m('暮らしノート', { motif: 'plants', bg1: '#f2f0dc', bg2: '#d9e8c4', m1: '#5f9a4a', m2: '#8fbf6a', m3: '#e8a23a', tcolor: '#3a5a2a', tstroke: '#fff8ec', kicker: 'すっきり収納', pat: 'dots', lines: [{ t: '部屋を整える、小さな習慣', bg: '#3a5a2a', c: '#fff8e8' }, { t: '100均で見つけた名品', side: 'r', bg: '#fff8ec', c: '#3a5a2a' }] });
m('週刊あまやどり', { motif: 'onigiri', bg1: '#e8453c', bg2: '#b53a41', m1: '#fff8ec', m2: '#ffd23f', m3: '#ff8a9a', tcolor: '#fff8e8', kicker: '創刊25周年', pat: 'rays', tstyle: 'band', tband: '#b53a41', lines: [{ t: '街のいまを、まるごと。', bg: '#fff3dc', c: '#8a2a2a' }, { t: '雨の日ポイント2倍', side: 'r', bg: '#ffd23f', c: '#5a2a1a' }] });
m('星と占い', { motif: 'stars', bg1: '#262a5a', bg2: '#14173a', m1: '#ffd76a', m2: '#ffd76a', m3: '#ff8a9a', tcolor: '#ffe9a0', kicker: '2026 下半期', pat: 'dots', lines: [{ t: '12星座の恋と金運', bg: '#ffd76a', c: '#2a2a4a' }, { t: '月のリズムで整える', side: 'r', bg: '#fff3dc', c: '#2a2a5a' }] });
m('パズル通信', { motif: 'puzzle', bg1: '#ffd23f', bg2: '#ffb347', m1: '#2a7f9a', m2: '#e8664a', m3: '#fff8ec', tcolor: '#2a2a3a', tstroke: '#fff8ec', kicker: '全100問', pat: 'stripes', barcode: false, lines: [{ t: '脳トレ ナンプレ特大号', bg: '#2a7f9a', c: '#fff8e8' }, { t: '懸賞 旅行券プレゼント', side: 'r', bg: '#fff8ec', c: '#2a2a3a' }] });
m('ゲーム日和', { motif: 'game', bg1: '#6a4ad8', bg2: '#3a2a8a', m1: '#ffd23f', m2: '#ff8a63', m3: '#7bd4cb', tcolor: '#fff8e8', kicker: '最新作ガイド', pat: 'rays', lines: [{ t: '秋の新作 全部見せます', bg: '#ffd23f', c: '#2a2a4a' }, { t: '名作RPG もう一度', side: 'r', bg: '#fff3dc', c: '#3a2a6a' }] });
m('音楽ノート', { motif: 'music', bg1: '#ff8a63', bg2: '#e8664a', m1: '#fff3dc', m2: '#2a2a4a', m3: '#ffd23f', tcolor: '#fff8e8', kicker: '秋のうた', pat: 'stripes', lines: [{ t: '雨の日に聴きたい10曲', bg: '#2a2a4a', c: '#fff8e8' }, { t: '付録 CD スペシャル', side: 'r', bg: '#fff3dc', c: '#8a2a2a' }] });
m('ドライブ', { motif: 'car', bg1: '#bfe3ff', bg2: '#7fb8e8', m1: '#ffd23f', m2: '#5f9a4a', m3: '#ff8a63', tcolor: '#1f3f6a', tstroke: '#fff8ec', kicker: '秋の遠出', pat: 'dots', lines: [{ t: '海沿いの道、走ろう', bg: '#2a5a8a', c: '#fff8e8' }, { t: '最新14モデル比較', side: 'r', bg: '#fff8ec', c: '#1f3f6a' }] });
m('おやつ時間', { motif: 'parfait', bg1: '#ffb7c8', bg2: '#ff8fa8', m1: '#e8453c', m2: '#ffd23f', m3: '#fff3dc', tcolor: '#7a2a45', tstroke: '#fff8ec', kicker: '秋の新作スイーツ', pat: 'dots', lines: [{ t: 'とろける、ごほうび', bg: '#7a2a45', c: '#fff8e8' }, { t: 'コンビニスイーツ 20選', side: 'r', bg: '#fff8ec', c: '#7a2a45' }] });
m('コーヒーと本', { motif: 'coffee', bg1: '#f3e6cc', bg2: '#d9b88a', m1: '#fff8ec', m2: '#c98a3a', m3: '#e8664a', tcolor: '#5a3218', tstroke: '#fff8ec', kicker: '雨の日カフェ', pat: 'stripes', lines: [{ t: '一杯と一冊、ゆっくり', bg: '#5a3218', c: '#fff8e8' }, { t: '街の小さな喫茶店', side: 'r', bg: '#fff8ec', c: '#5a3218' }] });
m('ガーデニング', { motif: 'flowers', bg1: '#d9f0c4', bg2: '#a8d88a', m1: '#ff8fa8', m2: '#4d8a4a', m3: '#fff3dc', tcolor: '#2f5a2a', tstroke: '#fff8ec', kicker: '秋の寄せ植え', pat: 'dots', lines: [{ t: 'ベランダに小さな庭', bg: '#2f5a2a', c: '#fff8e8' }, { t: '冬に咲く花の育て方', side: 'r', bg: '#fff8ec', c: '#2f5a2a' }] });
m('カメラ日和', { motif: 'camera', bg1: '#7bd4cb', bg2: '#2aa7a0', m1: '#fff3dc', m2: '#ffd23f', m3: '#ff8a63', tcolor: '#fff8e8', kicker: '雨の日スナップ', pat: 'stripes', lines: [{ t: '雨音を撮る、午後。', bg: '#0e454c', c: '#fff8e8' }, { t: 'スマホでOK 写真のコツ', side: 'r', bg: '#fff8ec', c: '#0e454c' }] });
m('鉄道の旅', { motif: 'train', bg1: '#fff1d0', bg2: '#ffd9a0', m1: '#3f8a6a', m2: '#8fd05a', m3: '#ffd23f', tcolor: '#2f5a3a', tstroke: '#fff8ec', kicker: '秋のローカル線', pat: 'stripes', lines: [{ t: '各駅停車で行く、秋', bg: '#2f5a3a', c: '#fff8e8' }, { t: '車窓からの絶景100', side: 'r', bg: '#fff8ec', c: '#2f5a3a' }] });
m('雨の日特集', { motif: 'rain', bg1: '#ffc46b', bg2: '#ff9a4a', m1: '#2aa7a0', m2: '#fff3dc', m3: '#fff8ec', tcolor: '#fff8e8', tstroke: '#8a3a1a', kicker: '保存版', pat: 'rays', lines: [{ t: '雨の日も、あったか。', bg: '#fff8ec', c: '#7a3a1a' }, { t: 'おでん はじめました', side: 'r', bg: '#2aa7a0', c: '#fff8e8' }] });
m('夜ふかし', { motif: 'stars', bg1: '#1a1f3f', bg2: '#0e1228', m1: '#ffd76a', m2: '#bfe3ff', m3: '#ff8a9a', tcolor: '#fff3dc', tstroke: '#0a1020', kicker: '深夜の過ごし方', pat: 'dots', lines: [{ t: '眠れない夜の小さな楽しみ', bg: '#ff8a63', c: '#fff8e8' }, { t: '深夜ラジオとおやつ', side: 'r', bg: '#fff3dc', c: '#1a1f3f' }] });
m('手芸ノート', { motif: 'flowers', bg1: '#ffe0e8', bg2: '#ffb7c8', m1: '#fff3dc', m2: '#5f9a4a', m3: '#ffd23f', tcolor: '#b83a5e', tstroke: '#fff8ec', kicker: 'はじめての編み物', pat: 'dots', lines: [{ t: '雨の日に、ちくちく。', bg: '#b83a5e', c: '#fff8e8' }, { t: '毛糸の小物 12点', side: 'r', bg: '#fff8ec', c: '#b83a5e' }] });
m('からだ整う', { motif: 'plants', bg1: '#e8f6d8', bg2: '#bfe3a0', m1: '#5f9a4a', m2: '#8fbf6a', m3: '#ff8a63', tcolor: '#2f5a2a', tstroke: '#fff8ec', kicker: '秋の温活', pat: 'stripes', lines: [{ t: '湯船に、ゆっくり。', bg: '#2f5a2a', c: '#fff8e8' }, { t: '朝の白湯とストレッチ', side: 'r', bg: '#fff8ec', c: '#2f5a2a' }] });
m('旅する猫', { motif: 'cat', bg1: '#fff3dc', bg2: '#ffe0a0', m1: '#ffb347', m2: '#2aa7a0', m3: '#e8664a', tcolor: '#1f6a6a', tstroke: '#fff8ec', kicker: '全国ねこ散歩', pat: 'dots', lines: [{ t: '看板ねこに会いに行く', bg: '#2aa7a0', c: '#fff8e8' }, { t: '猫と泊まれる宿', side: 'r', bg: '#fff8ec', c: '#1f6a6a' }] });
m('おにぎり通信', { motif: 'onigiri', bg1: '#fff8e8', bg2: '#ffe9c4', m1: '#fff8ec', m2: '#ffd23f', m3: '#e8664a', tcolor: '#c93a2a', tstroke: '#fff8ec', kicker: '保存版', pat: 'dots', lines: [{ t: '具だくさん、全部おいしい', bg: '#c93a2a', c: '#fff8e8' }, { t: '雨の日は、おにぎり。', side: 'r', bg: '#ffd23f', c: '#5a2a1a' }] });
m('スイーツ手帖', { motif: 'sweets', bg1: '#ffe9c4', bg2: '#ffc98a', m1: '#ff8fa8', m2: '#fff3dc', m3: '#7cc142', tcolor: '#7a2a45', tstroke: '#fff8ec', kicker: '秋のごほうび', pat: 'stripes', lines: [{ t: 'あまい幸せ、見つけた。', bg: '#7a2a45', c: '#fff8e8' }, { t: '新作スイーツ 20選', side: 'r', bg: '#fff8ec', c: '#7a2a45' }] });
m('インテリア', { motif: 'books', bg1: '#f3e6cc', bg2: '#e0c49a', m1: '#e8664a', m2: '#2aa7a0', m3: '#ffd23f', tcolor: '#5a3a22', tstroke: '#fff8ec', kicker: '小さな部屋づくり', pat: 'dots', lines: [{ t: '雨の日は、部屋を整えて', bg: '#e8664a', c: '#fff8e8' }, { t: '照明と布で、あったかく', side: 'r', bg: '#fff8ec', c: '#5a3a22' }] });
m('カメラ散歩', { motif: 'camera', bg1: '#e8e0c8', bg2: '#c9b88a', m1: '#5a4a3a', m2: '#e8664a', m3: '#ffd23f', tcolor: '#3a2e22', tstroke: '#fff8ec', kicker: '雨の日さんぽ', pat: 'stripes', lines: [{ t: '雨の街、ひとり歩き', bg: '#3a2e22', c: '#fff8e8' }, { t: 'フィルムカメラ入門', side: 'r', bg: '#fff8ec', c: '#3a2e22' }] });
m('海と灯台', { motif: 'lighthouse', bg1: '#bfe3ff', bg2: '#5aa7d6', m1: '#e8453c', m2: '#2a7f9a', m3: '#ffd23f', tcolor: '#fff8e8', tstroke: '#1a3a5a', kicker: '秋の海へ', pat: 'rays', lines: [{ t: '灯台のある風景', bg: '#1a3a5a', c: '#fff8e8' }, { t: '海沿いの車窓', side: 'r', bg: '#ffd23f', c: '#1a3a5a' }] });
m('週刊チャレンジャー', { motif: 'game', bg1: '#ffd23f', bg2: '#ff8a2e', m1: '#e8453c', m2: '#2a2a4a', m3: '#fff8ec', tcolor: '#e8453c', tstroke: '#fff8ec', kicker: '合併号', pat: 'rays', tstyle: 'band', tband: '#fff3dc', lines: [{ t: '新連載、一挙4本!', bg: '#2a2a4a', c: '#fff8e8' }, { t: '付録 ラバーストラップ', side: 'r', bg: '#e8453c', c: '#fff8e8' }] });
m('ひなた', { motif: 'flowers', bg1: '#fff3dc', bg2: '#ffe0c4', m1: '#ffc46b', m2: '#7cc142', m3: '#ff8fa8', tcolor: '#e8664a', tstroke: '#fff8ec', kicker: '秋のおしゃれ', pat: 'dots', lines: [{ t: '雨の日も、お気に入りを。', bg: '#e8664a', c: '#fff8e8' }, { t: '秋色コーデ 30日', side: 'r', bg: '#fff8ec', c: '#8a3a2a' }] });
m('月刊マンガ王', { motif: 'onigiri', bg1: '#e8453c', bg2: '#ff8a3a', m1: '#fff8ec', m2: '#ffd23f', m3: '#ffd23f', tcolor: '#fff8e8', kicker: '新連載スタート', pat: 'rays', tstyle: 'band', tband: '#2a2a4a', lines: [{ t: '雨の日の大冒険!', bg: '#ffd23f', c: '#2a2a4a' }, { t: '人気キャラ 総選挙', side: 'r', bg: '#fff8ec', c: '#b53a41' }] });
m('おいしい季節', { motif: 'ramen', bg1: '#d9f0c4', bg2: '#a8d88a', m1: '#e8a23a', m2: '#fff3dc', m3: '#e8664a', tcolor: '#2f5a2a', tstroke: '#fff8ec', kicker: '秋の味覚', pat: 'dots', lines: [{ t: '実りの秋、いただきます', bg: '#2f5a2a', c: '#fff8e8' }, { t: 'きのこ・栗・さつまいも', side: 'r', bg: '#fff8ec', c: '#2f5a2a' }] });
m('ホビーライフ', { motif: 'camera', bg1: '#7bd4cb', bg2: '#3f8fd8', m1: '#fff3dc', m2: '#ffd23f', m3: '#ff8a63', tcolor: '#fff8e8', kicker: '秋の新製品', pat: 'rays', lines: [{ t: '夢中になれる、週末。', bg: '#0e454c', c: '#fff8e8' }, { t: 'プラモデル 入門', side: 'r', bg: '#fff8ec', c: '#1a3a5a' }] });
m('猫と暮らす', { motif: 'cat', bg1: '#f3e6cc', bg2: '#e8c98a', m1: '#8a5a3a', m2: '#e8664a', m3: '#ffd23f', tcolor: '#5a3218', tstroke: '#fff8ec', kicker: '保存版', pat: 'stripes', lines: [{ t: '雨の日は、ねこといっしょ', bg: '#5a3218', c: '#fff8e8' }, { t: '手作りごはんとおもちゃ', side: 'r', bg: '#fff8ec', c: '#5a3218' }] });
m('週末カフェ', { motif: 'coffee', bg1: '#ffc98a', bg2: '#e8a05a', m1: '#fff8ec', m2: '#c98a3a', m3: '#e8664a', tcolor: '#fff8e8', tstroke: '#7a3a1a', kicker: '街の喫茶店', pat: 'dots', lines: [{ t: '雨の日は、喫茶店で。', bg: '#5a2a12', c: '#fff8e8' }, { t: '自家焙煎の店 12軒', side: 'r', bg: '#fff8ec', c: '#5a3218' }] });
m('雨宿り', { motif: 'rain', bg1: '#166a6b', bg2: '#0e454c', m1: '#ff8a63', m2: '#2aa7a0', m3: '#ffd76a', tcolor: '#fff8e8', tstroke: '#0a2a30', kicker: 'あまやどり 特別号', pat: 'dots', tstyle: 'band', tband: '#ff8a63', lines: [{ t: '雨の日も、あったか。', bg: '#fff3dc', c: '#166a6b' }, { t: 'おでん・肉まん はじめました', side: 'r', bg: '#ffd76a', c: '#5a2a1a' }] });
m('星のカーニバル', { motif: 'stars', bg1: '#4a3a8a', bg2: '#262a5a', m1: '#ffd76a', m2: '#ffd76a', m3: '#7bd4cb', tcolor: '#ffe9a0', kicker: '冬の大三角', pat: 'dots', lines: [{ t: '今夜、空を見上げよう', bg: '#7bd4cb', c: '#1a2a4a' }, { t: '流星群カレンダー', side: 'r', bg: '#fff3dc', c: '#2a2a5a' }] });
m('パズル王', { motif: 'puzzle', bg1: '#7bd4a8', bg2: '#2aa7a0', m1: '#2a5a8a', m2: '#ffd23f', m3: '#fff8ec', tcolor: '#fff8e8', kicker: '全120問', pat: 'dots', lines: [{ t: '秋の夜長のナンプレ', bg: '#fff8ec', c: '#1f5a5a' }, { t: 'クロスワード無料', side: 'r', bg: '#ffd23f', c: '#2a2a3a' }] });
m('旅する猫', { motif: 'cat', bg1: '#ffe9c4', bg2: '#ffc98a', m1: '#fff3dc', m2: '#e8453c', m3: '#7cc142', tcolor: '#1f6a6a', kicker: '全国ねこ散歩', pat: 'dots', lines: [{ t: '看板ねこに会いに行く', bg: '#1f6a6a', c: '#fff8e8' }, { t: '猫と泊まれる宿', side: 'r', bg: '#fff8ec', c: '#1f6a6a' }] });
m('夜カフェ', { motif: 'coffee', bg1: '#2a2a4a', bg2: '#14172e', m1: '#fff3dc', m2: '#c98a3a', m3: '#ffd76a', tcolor: '#ffe9a0', kicker: '深夜営業', pat: 'dots', lines: [{ t: '雨の夜の、ひとやすみ', bg: '#ff8a63', c: '#fff8e8' }, { t: '深夜0時の甘いもの', side: 'r', bg: '#fff3dc', c: '#2a2a4a' }] });

export function buildMags() {
  const W = 1500, H = 2180, cw = 240, ch = 300;
  const items = C.map((o, i) => ({ name: 'm' + i, w: cw, h: ch, draw: (ctx, x, y, w, h) => drawCover(ctx, x, y, w, h, o) }));
  const atlas = buildAtlas(W, H, items, { name: 'mags-atlas', pad: 6 });
  const covers = C.map((o, i) => ({ region: atlas.regions['m' + i], title: o.title, index: i, worldW: 0.208, worldH: 0.26 }));
  return { tex: atlas.tex, covers, canvas: atlas.canvas };
}
