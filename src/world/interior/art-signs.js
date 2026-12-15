// Canvas2D signage, posters, headers, station UI & package art.
import { FONT, makeCanvasTexture, roundRect, fillRR, fitText, text, lg, rg, raindrop, drawUmbrellaMark, spacedText, verticalText } from './kit.js';
import { BRAND } from '../../graphics/brand.js';
const fitText2 = fitText;

  var JA5 = FONT.ja;
  var EN5 = FONT.en;
  var SERIF2 = FONT.serif;
  function sp3(ctx, color, lw) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }
  function T(w, h, draw, name) {
    return makeCanvasTexture(w, h, (ctx) => draw(ctx, w, h), { flipY: true, anisotropy: 8, name });
  }
  function iconOnigiri(ctx, x, y, s, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.62);
    ctx.quadraticCurveTo(s * 0.56, -s * 0.1, s * 0.5, s * 0.48);
    ctx.lineTo(-s * 0.5, s * 0.48);
    ctx.quadraticCurveTo(-s * 0.56, -s * 0.1, 0, -s * 0.62);
    ctx.closePath();
    ctx.fillStyle = "#fffaf0";
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.07);
    fillRR(ctx, -s * 0.24, s * 0.02, s * 0.48, s * 0.46, s * 0.05, "#26382f");
    ctx.fillStyle = "#2a2430";
    ctx.beginPath();
    ctx.arc(-s * 0.14, s * 0.12, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.14, s * 0.12, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function iconCup(ctx, x, y, s, color = "#e8453c") {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-s * 0.52, -s * 0.25);
    ctx.lineTo(-s * 0.36, s * 0.5);
    ctx.lineTo(s * 0.36, s * 0.5);
    ctx.lineTo(s * 0.52, -s * 0.25);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.07);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.25, s * 0.52, s * 0.14, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd76a";
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.07);
    fitText2(ctx, "\u9EBA", 0, s * 0.14, s * 0.6, s * 0.42, { color: "#fff8ec", align: "center", weight: 800 });
    ctx.restore();
  }
  function iconSnack(ctx, x, y, s, color = "#ffd23f") {
    ctx.save();
    ctx.translate(x, y);
    fillRR(ctx, -s * 0.44, -s * 0.56, s * 0.88, s * 1.12, s * 0.12, color, "#2a2430", s * 0.07);
    ctx.fillStyle = "#e8453c";
    ctx.beginPath();
    ctx.ellipse(0, s * 0.06, s * 0.26, s * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff8ec";
    ctx.beginPath();
    ctx.ellipse(-s * 0.08, s * 0, s * 0.08, s * 0.05, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a2430";
    ctx.fillRect(-s * 0.3, -s * 0.36, s * 0.6, s * 0.08);
    ctx.fillStyle = "#2a2430";
    ctx.fillRect(-s * 0.3, -s * 0.22, s * 0.4, s * 0.06);
    ctx.restore();
  }
  function iconCoffee(ctx, x, y, s, color = "#166a6b") {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-s * 0.44, -s * 0.16);
    ctx.lineTo(-s * 0.36, s * 0.44);
    ctx.quadraticCurveTo(-s * 0.3, s * 0.56, 0, s * 0.56);
    ctx.quadraticCurveTo(s * 0.3, s * 0.56, s * 0.36, s * 0.44);
    ctx.lineTo(s * 0.44, -s * 0.16);
    ctx.closePath();
    ctx.fillStyle = "#fff8ec";
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.07);
    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.12, s * 0.2, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.strokeStyle = "#fff8ec";
    ctx.lineWidth = s * 0.12;
    ctx.stroke();
    ctx.strokeStyle = "#2a2430";
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.12, s * 0.25, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.16, s * 0.44, s * 0.12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#6a3f27";
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.07);
    ctx.strokeStyle = color;
    ctx.lineWidth = s * 0.08;
    ctx.lineCap = "round";
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.22, -s * 0.36);
      ctx.bezierCurveTo(i * s * 0.22 - s * 0.14, -s * 0.54, i * s * 0.22 + s * 0.14, -s * 0.66, i * s * 0.22, -s * 0.84);
      ctx.stroke();
    }
    ctx.restore();
  }
  function iconOden(ctx, x, y, s, color = "#166a6b") {
    ctx.save();
    ctx.translate(x, y);
    fillRR(ctx, -s * 0.62, -s * 0.08, s * 1.24, s * 0.62, s * 0.12, "#c9d0da", "#2a2430", s * 0.07);
    ctx.fillStyle = "#d9a04a";
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.06, s * 0.56, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRR(ctx, -s * 0.42, -s * 0.3, s * 0.28, s * 0.32, s * 0.08, "#fff3d0", "#2a2430", s * 0.06);
    ctx.beginPath();
    ctx.ellipse(-s * 0.04, -s * 0.24, s * 0.17, s * 0.14, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f0d3a4";
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.06);
    ctx.beginPath();
    ctx.moveTo(s * 0.16, -s * 0.05);
    ctx.lineTo(s * 0.28, -s * 0.36);
    ctx.lineTo(s * 0.42, -s * 0.05);
    ctx.closePath();
    ctx.fillStyle = "#6a6158";
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.06);
    ctx.beginPath();
    ctx.ellipse(s * 0.54, -s * 0.14, s * 0.16, s * 0.13, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = "#fff8ec";
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.06);
    ctx.beginPath();
    ctx.arc(s * 0.54, -s * 0.14, s * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = "#ff8fa8";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = s * 0.07;
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.3, -s * 0.5);
      ctx.bezierCurveTo(i * s * 0.3 - s * 0.12, -s * 0.68, i * s * 0.3 + s * 0.12, -s * 0.8, i * s * 0.3, -s * 0.98);
      ctx.stroke();
    }
    ctx.restore();
  }
  function iconRegister(ctx, x, y, s, color = "#2aa7a0") {
    ctx.save();
    ctx.translate(x, y);
    fillRR(ctx, -s * 0.56, -s * 0.4, s * 1.12, s * 0.8, s * 0.1, "#2b2a3d", "#2a2430", s * 0.07);
    fillRR(ctx, -s * 0.42, -s * 0.28, s * 0.84, s * 0.42, s * 0.05, "#bff0e8");
    fitText2(ctx, "\xA5648", 0, -s * 0.06, s * 0.7, s * 0.34, { color: "#123c44", align: "center", weight: 800, family: EN5 });
    ctx.fillStyle = color;
    ctx.fillRect(-s * 0.42, s * 0.22, s * 0.84, s * 0.08);
    ctx.restore();
  }
  function iconBottle(ctx, x, y, s, color = "#7cc142", rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    fillRR(ctx, -s * 0.14, -s * 0.7, s * 0.28, s * 0.16, s * 0.04, "#fff8ec", "#2a2430", s * 0.05);
    fillRR(ctx, -s * 0.3, -s * 0.54, s * 0.6, s * 1.24, s * 0.16, color, "#2a2430", s * 0.07);
    fillRR(ctx, -s * 0.3, -s * 0.22, s * 0.6, s * 0.56, 0, "#fff8ec");
    fitText2(ctx, "\u8336", 0, s * 0.06, s * 0.42, s * 0.34, { color: "#245a22", align: "center", weight: 800 });
    ctx.restore();
  }
  function iconIce(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-s * 0.24, s * 0.06);
    ctx.lineTo(0, s * 0.72);
    ctx.lineTo(s * 0.24, s * 0.06);
    ctx.closePath();
    ctx.fillStyle = "#f2c98a";
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.07);
    for (const [dx, dy, c] of [[-s * 0.2, -s * 0.06, "#ffb7c8"], [s * 0.2, -s * 0.08, "#fff3dc"], [0, -s * 0.32, "#8a5a3a"]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, s * 0.26, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
      sp3(ctx, "#2a2430", s * 0.07);
    }
    ctx.beginPath();
    ctx.arc(s * 0.06, -s * 0.56, s * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = "#e8453c";
    ctx.fill();
    ctx.restore();
  }
  function iconBasket(ctx, x, y, s, color = "#ff8a63") {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-s * 0.54, -s * 0.14);
    ctx.lineTo(-s * 0.42, s * 0.5);
    ctx.lineTo(s * 0.42, s * 0.5);
    ctx.lineTo(s * 0.54, -s * 0.14);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    sp3(ctx, "#2a2430", s * 0.07);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let i = -2; i <= 2; i++) ctx.fillRect(i * s * 0.16 - s * 0.03, -s * 0.14, s * 0.06, s * 0.6);
    ctx.strokeStyle = "#2a2430";
    ctx.lineWidth = s * 0.08;
    ctx.beginPath();
    ctx.arc(0, -s * 0.14, s * 0.4, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  function iconBag(ctx, x, y, s, color = "#2aa7a0") {
    ctx.save();
    ctx.translate(x, y);
    fillRR(ctx, -s * 0.42, -s * 0.4, s * 0.84, s * 0.98, s * 0.1, color, "#2a2430", s * 0.07);
    ctx.strokeStyle = "#2a2430";
    ctx.lineWidth = s * 0.08;
    ctx.beginPath();
    ctx.arc(0, -s * 0.38, s * 0.26, Math.PI, Math.PI * 2);
    ctx.stroke();
    drawUmbrellaMark(ctx, 0, s * 0.12, s * 0.26, { badge: "#fff3dc", badgeStroke: color, canopy: color, handle: color, drop: "#e8453c", sparkle: "#ffd23f" });
    ctx.restore();
  }
  export function makeCoolerHeader() {
    return T(2048, 184, (ctx, W2, H) => {
      const g2 = lg(ctx, 0, 0, W2, H, [[0, "#0f4f5a"], [0.35, "#1c7f82"], [0.62, "#176d73"], [1, "#0d414b"]]);
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W2, H);
      ctx.fillStyle = "rgba(255,255,255,0.10)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W2, 0);
      ctx.lineTo(W2, 44);
      ctx.lineTo(0, 70);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      for (let i = 0; i < 7; i++) ctx.fillRect(120 + i * 270, 0, 30, H);
      ctx.strokeStyle = "#fff3dc";
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, W2 - 12, H - 12);
      ctx.strokeStyle = "rgba(255,138,99,0.9)";
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 18, W2 - 36, H - 36);
      drawUmbrellaMark(ctx, 118, 92, 58, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
      ctx.save();
      fitText2(ctx, "DRINK", 196, 100, 560, 126, { color: "rgba(0,0,0,0.35)", align: "left", weight: 800, family: EN5 });
      fitText2(ctx, "DRINK", 190, 94, 560, 126, { color: "#fff8ec", align: "left", weight: 800, family: EN5 });
      ctx.restore();
      fitText2(ctx, "ドリンク", 772, 98, 360, 92, { color: "#ffd76a", align: "left", weight: 800 });
      ctx.save();
      ctx.translate(1338, 92);
      ctx.rotate(-0.045);
      fillRR(ctx, -124, -44, 248, 88, 24, "#ff8a63", "#fff3dc", 5);
      fitText2(ctx, "つめた〜い", 0, 2, 200, 48, { color: "#fff8ec", align: "center", weight: 800 });
      ctx.restore();
      fitText2(ctx, "COLD DRINKS", 1764, 64, 280, 28, { color: "rgba(255,248,236,0.9)", align: "center", weight: 700, family: EN5, spacing: 3 });
      fitText2(ctx, "AMAYADORI MART", 1764, 110, 280, 24, { color: "rgba(255,248,236,0.72)", align: "center", weight: 600, family: EN5, spacing: 2 });
      for (const [dx, dy, s] of [[1500, 38, 8], [1880, 146, 7], [742, 150, 8], [1560, 150, 7]]) raindrop(ctx, dx, dy, s, "#bfe8ff");
    }, "cooler-header");
  }
  export function makeDeliHeader() {
    return T(2048, 190, (ctx, W2, H) => {
      ctx.fillStyle = lg(ctx, 0, 0, W2, 0, [[0, "#166a6b"], [0.5, "#1f8482"], [1, "#125a60"]]);
      ctx.fillRect(0, 0, W2, 62);
      drawUmbrellaMark(ctx, 44, 31, 22, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
      fitText2(ctx, "AMAYADORI DELI", 80, 33, 330, 32, { color: "#fff8ec", align: "left", weight: 800, family: EN5, spacing: 2 });
      fitText2(ctx, "\u3067\u304D\u305F\u3066\u3001\u304A\u3044\u3057\u3044\u3002", 480, 33, 420, 34, { color: "#ffe9b8", align: "left", weight: 800 });
      fitText2(ctx, "FRESH EVERY DAY", W2 - 40, 33, 320, 26, { color: "rgba(255,248,236,0.8)", align: "right", weight: 700, family: EN5, spacing: 3 });
      const bays = [
        ["\u304A\u306B\u304E\u308A", "ONIGIRI", "#ff8a63"],
        ["\u304A\u306B\u304E\u308A", "ONIGIRI", "#ffb347"],
        ["\u304A\u5F01\u5F53", "BENTO", "#2aa7a0"],
        ["\u30B5\u30F3\u30C9", "SANDWICH", "#8fbf4a"],
        ["\u30B5\u30E9\u30C0", "SALAD", "#56c98e"],
        ["\u30C7\u30B6\u30FC\u30C8", "DESSERT", "#ff8fa8"]
      ];
      const cw = W2 / 6;
      for (let i = 0; i < 6; i++) {
        const x = i * cw;
        ctx.fillStyle = i % 2 ? "#fffaf0" : "#fff4e0";
        ctx.fillRect(x, 62, cw, H - 62);
        ctx.fillStyle = bays[i][2];
        ctx.fillRect(x, 62, cw, 10);
        ctx.fillStyle = "rgba(120,85,45,0.22)";
        ctx.fillRect(x, 62, 3, H - 62);
        fitText2(ctx, bays[i][0], x + cw / 2, 116, cw - 36, 58, { color: "#3a2a20", align: "center", weight: 800 });
        ctx.fillStyle = bays[i][2];
        roundRect(ctx, x + cw / 2 - 66, 148, 14, 14, 4);
        ctx.fill();
        fitText2(ctx, bays[i][1], x + cw / 2 + 8, 157, cw - 90, 22, { color: "#7a5a3a", align: "center", weight: 700, family: EN5, spacing: 2 });
      }
      ctx.fillStyle = "#ff8a63";
      ctx.fillRect(0, H - 8, W2, 8);
      ctx.strokeStyle = "rgba(130,95,55,0.45)";
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, W2 - 3, H - 3);
    }, "deli-header");
  }
  export function makeDeliBillboard() {
    return T(2048, 330, (ctx, W2, H) => {
      ctx.fillStyle = lg(ctx, 0, 0, W2, H, [[0, "#fff8e8"], [0.55, "#fff0d2"], [1, "#ffe4b8"]]);
      ctx.fillRect(0, 0, W2, H);
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = "#ffe6b0";
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(1350, 250);
        ctx.lineTo(1500 + i * 90, 0);
        ctx.lineTo(1540 + i * 90, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = "#2aa7a0";
      ctx.lineWidth = 9;
      ctx.strokeRect(5, 5, W2 - 10, H - 10);
      ctx.strokeStyle = "#ff8a63";
      ctx.lineWidth = 4;
      ctx.strokeRect(19, 19, W2 - 38, H - 38);
      drawUmbrellaMark(ctx, 112, 108, 62, { badge: "#166a6b", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#ff8a63", sparkle: "#ffd76a" });
      fitText2(ctx, "\u3067\u304D\u305F\u3066\u3001\u304A\u3044\u3057\u3044\u3002", 208, 100, 900, 104, { color: "#166a6b", align: "left", weight: 800 });
      fitText2(ctx, "\u304A\u306B\u304E\u308A\u30FB\u304A\u5F01\u5F53\u30FB\u30B5\u30F3\u30C9\u30A4\u30C3\u30C1\u30FB\u30B5\u30E9\u30C0", 212, 186, 860, 44, { color: "#e8664a", align: "left", weight: 800 });
      fillRR(ctx, 212, 232, 330, 54, 27, "#ff8a63");
      fitText2(ctx, "\u96E8\u306E\u65E5\u3082\u3001\u3042\u3063\u305F\u304B\u3002", 377, 261, 290, 32, { color: "#fff8ec", align: "center", weight: 800 });
      fitText2(ctx, "AMAYADORI DELI", 588, 260, 360, 30, { color: "#2f6d6a", align: "left", weight: 800, family: EN5, spacing: 3 });
      iconOnigiri(ctx, 1430, 190, 130, -0.06);
      iconOnigiri(ctx, 1570, 204, 112, 0.1);
      ctx.save();
      ctx.translate(1750, 178);
      ctx.rotate(-0.04);
      fillRR(ctx, -118, -74, 236, 148, 14, "#2a2530", "#2a2430", 8);
      fillRR(ctx, -108, -64, 108, 128, 8, "#fffaf0");
      fillRR(ctx, 8, -64, 100, 122, 8, "#f6ecd2");
      ctx.fillStyle = "#d83a4a";
      ctx.beginPath();
      ctx.arc(-52, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8a6a";
      ctx.beginPath();
      ctx.ellipse(56, -18, 38, 24, 0.2, 0, Math.PI * 2);
      ctx.fill();
      sp3(ctx, "#7a3a22", 4);
      ctx.fillStyle = "#ffd24a";
      ctx.fillRect(16, 28, 38, 26);
      ctx.fillStyle = "#7cc142";
      ctx.beginPath();
      ctx.ellipse(78, 38, 26, 16, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(1960, 200);
      ctx.rotate(0.08);
      ctx.beginPath();
      ctx.moveTo(0, -84);
      ctx.lineTo(96, 76);
      ctx.lineTo(-96, 76);
      ctx.closePath();
      ctx.fillStyle = "#f7e6bd";
      ctx.fill();
      sp3(ctx, "#2a2430", 7);
      ctx.fillStyle = "#ffd86a";
      ctx.beginPath();
      ctx.moveTo(-52, 8);
      ctx.lineTo(52, 8);
      ctx.lineTo(70, 60);
      ctx.lineTo(-70, 60);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#7cc142";
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(-44 + i * 22, 8, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(22,106,107,0.35)";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      for (const [sx, sy] of [[1650, 70], [1850, 58], [1330, 80]]) {
        ctx.beginPath();
        ctx.moveTo(sx, sy + 34);
        ctx.bezierCurveTo(sx - 20, sy + 14, sx + 20, sy, sx, sy - 22);
        ctx.stroke();
      }
    }, "deli-billboard");
  }
  export function makeDeliBase() {
    return T(2048, 230, (ctx, W2, H) => {
      ctx.fillStyle = lg(ctx, 0, 0, W2, H, [[0, "#1f8482"], [0.5, "#166a6b"], [1, "#125a60"]]);
      ctx.fillRect(0, 0, W2, H);
      ctx.fillStyle = "#fff3dc";
      ctx.fillRect(0, 0, W2, 46);
      ctx.fillStyle = "#ff8a63";
      ctx.fillRect(0, 46, W2, 12);
      fitText2(ctx, "AMAYADORI DELI \u30FB \u3067\u304D\u305F\u3066\u3001\u304A\u3044\u3057\u3044\u3002", W2 * 0.5, 25, 900, 28, { color: "#166a6b", align: "center", weight: 800 });
      drawUmbrellaMark(ctx, 130, 140, 46, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
      fitText2(ctx, "\u304A\u306B\u304E\u308A\u30FB\u304A\u5F01\u5F53\u30FB\u30B5\u30F3\u30C9\u30A4\u30C3\u30C1", 200, 126, 860, 66, { color: "#fff8ec", align: "left", weight: 800 });
      fitText2(ctx, "\u306B\u304E\u308A\u305F\u3066\u3001\u3064\u304F\u308A\u305F\u3066\u3002\u6BCE\u65E5\u304A\u3044\u3057\u3044\u3002", 204, 184, 760, 34, { color: "#ffe2b8", align: "left", weight: 700 });
      ctx.save();
      ctx.translate(1760, 138);
      ctx.rotate(-0.04);
      fillRR(ctx, -150, -60, 300, 120, 22, "#ffd76a", "#fff3dc", 6);
      fitText2(ctx, "\u3067\u304D\u305F\u3066", 0, -26, 220, 44, { color: "#166a6b", align: "center", weight: 800 });
      fitText2(ctx, "FRESH", 0, 24, 200, 42, { color: "#e8664a", align: "center", weight: 800, family: EN5, spacing: 4 });
      ctx.restore();
      ctx.fillStyle = "rgba(8,40,44,0.55)";
      for (let i = 0; i < 22; i++) fillRR(ctx, 40 + i * 90, 204, 62, 10, 5, "rgba(8,40,44,0.6)");
      ctx.strokeStyle = "rgba(8,40,44,0.5)";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, W2 - 4, H - 4);
    }, "deli-base");
  }
  export function makeCounterFront() {
    return T(2048, 500, (ctx, W2, H) => {
      ctx.fillStyle = "#fff4e0";
      ctx.fillRect(0, 0, W2, H);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = "rgba(150,110,65,0.18)";
        ctx.fillRect(i * 341 + 170, 0, 3, H);
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.fillRect(i * 341 + 173, 0, 2, H);
      }
      ctx.fillStyle = "#2aa7a0";
      ctx.fillRect(0, 0, W2, 26);
      ctx.fillStyle = "#ff8a63";
      ctx.fillRect(0, 26, W2, 12);
      ctx.fillStyle = "#1c7c7c";
      ctx.fillRect(0, 368, W2, 132);
      ctx.fillStyle = "#125a60";
      ctx.fillRect(0, 480, W2, 20);
      ctx.fillStyle = "#ff8a63";
      ctx.fillRect(0, 368, W2, 9);
      const gl = rg(ctx, 760, 190, 20, 760, 190, 560, [[0, "rgba(255,240,200,0.55)"], [1, "rgba(255,240,200,0)"]]);
      ctx.fillStyle = gl;
      ctx.fillRect(0, 0, W2, H);
      ctx.save();
      fillRR(ctx, 46, 64, 510, 282, 22, "#166a6b", "#0e454c", 5);
      fillRR(ctx, 60, 78, 482, 254, 16, null, "rgba(255,243,220,0.35)", 2);
      iconCoffee(ctx, 146, 208, 74, "#ffd76a");
      fitText2(ctx, "AMAYADORI", 232, 126, 290, 44, { color: "#fff8ec", align: "left", weight: 800, family: EN5, spacing: 2 });
      fitText2(ctx, "CAFE", 232, 172, 200, 56, { color: "#ffd76a", align: "left", weight: 800, family: EN5, spacing: 4 });
      fitText2(ctx, "\u3044\u308C\u305F\u3066\u30B3\u30FC\u30D2\u30FC", 232, 240, 280, 38, { color: "#fff8ec", align: "left", weight: 800 });
      fitText2(ctx, "S 120\u5186 / M 180\u5186", 232, 290, 280, 30, { color: "#ffe2b8", align: "left", weight: 700 });
      ctx.restore();
      drawUmbrellaMark(ctx, 700, 168, 66, { badge: "#166a6b", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#ff8a63", sparkle: "#ffd76a" });
      fitText2(ctx, "\u96E8\u5BBF\u308A\u30DE\u30FC\u30C8", 792, 146, 440, 76, { color: "#166a6b", align: "left", weight: 800 });
      fitText2(ctx, "AMAYADORI MART", 796, 206, 380, 34, { color: "#2aa7a0", align: "left", weight: 800, family: EN5, spacing: 3 });
      fitText2(ctx, "\u96E8\u306E\u65E5\u3082\u3001\u3042\u3063\u305F\u304B\u3002", 796, 262, 380, 42, { color: "#e8664a", align: "left", weight: 800 });
      iconOnigiri(ctx, 1250, 172, 54, -0.08);
      iconCup(ctx, 1330, 168, 48, "#e85a3a");
      iconOden(ctx, 1412, 166, 44);
      iconCoffee(ctx, 1482, 166, 42, "#166a6b");
      fitText2(ctx, "\u304A\u306B\u304E\u308A \u30FB \u304A\u5F01\u5F53 \u30FB \u30DB\u30C3\u30C8\u30B9\u30CA\u30C3\u30AF \u30FB \u304A\u3067\u3093 \u30FB \u30B3\u30FC\u30D2\u30FC", 1222, 244, 500, 30, { color: "#5a4632", align: "left", weight: 700 });
      fitText2(ctx, "\u3044\u3064\u3067\u3082\u3001\u3067\u304D\u305F\u3066\u3002", 1224, 290, 380, 32, { color: "#2f6d6a", align: "left", weight: 800 });
      ctx.save();
      fillRR(ctx, 1736, 56, 276, 292, 22, "#e8664a", "#c94a34", 5);
      fillRR(ctx, 1748, 68, 252, 268, 16, null, "rgba(255,243,220,0.4)", 2);
      fitText2(ctx, "\u30EC\u30B8", 1874, 158, 220, 112, { color: "#fff8ec", align: "center", weight: 800 });
      fitText2(ctx, "CASHIER", 1874, 232, 190, 30, { color: "#ffe9c0", align: "center", weight: 800, family: EN5, spacing: 4 });
      fillRR(ctx, 1786, 262, 176, 44, 22, "#fff3dc");
      fitText2(ctx, "\u304A\u4F1A\u8A08\u306F\u3053\u3061\u3089", 1874, 285, 160, 26, { color: "#b53a2a", align: "center", weight: 800 });
      ctx.restore();
      const sh = lg(ctx, 0, 430, 0, H, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.28)"]]);
      ctx.fillStyle = sh;
      ctx.fillRect(0, 430, W2, 70);
      ctx.strokeStyle = "rgba(60,40,25,0.55)";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W2 - 6, H - 6);
    }, "counter-front");
  }
  export function makeCounterEnd() {
    return T(512, 640, (ctx, W2, H) => {
      const g2 = lg(ctx, 0, 0, 0, H, [[0, "#1f8482"], [0.55, "#166a6b"], [1, "#0e454c"]]);
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W2, H);
      ctx.strokeStyle = "#fff3dc";
      ctx.lineWidth = 10;
      ctx.strokeRect(7, 7, W2 - 14, H - 14);
      ctx.strokeStyle = "#ff8a63";
      ctx.lineWidth = 5;
      ctx.strokeRect(22, 22, W2 - 44, H - 44);
      drawUmbrellaMark(ctx, 256, 104, 62, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
      fitText2(ctx, "AMAYADORI MART", 256, 182, 380, 30, { color: "rgba(255,248,236,0.85)", align: "center", weight: 700, family: EN5, spacing: 3 });
      fitText2(ctx, "\u30EC\u30B8", 256, 318, 360, 168, { color: "rgba(0,0,0,0.28)", align: "center", weight: 800 });
      fitText2(ctx, "\u30EC\u30B8", 252, 312, 360, 168, { color: "#fff8ec", align: "center", weight: 800 });
      fillRR(ctx, 106, 408, 300, 58, 29, "#ffd76a", "#fff3dc", 4);
      fitText2(ctx, "\u304A\u4F1A\u8A08\u306F\u3053\u3061\u3089", 256, 438, 260, 34, { color: "#166a6b", align: "center", weight: 800 });
      fitText2(ctx, "CASHIER", 256, 498, 220, 32, { color: "#ffe9c0", align: "center", weight: 800, family: EN5, spacing: 6 });
      ctx.fillStyle = "#ff8a63";
      ctx.beginPath();
      ctx.moveTo(392, 508);
      ctx.lineTo(430, 508);
      ctx.lineTo(430, 494);
      ctx.lineTo(458, 514);
      ctx.lineTo(430, 534);
      ctx.lineTo(430, 520);
      ctx.lineTo(392, 520);
      ctx.closePath();
      ctx.fill();
      fitText2(ctx, "\u96E8\u306E\u65E5\u3082\u3001\u3042\u3063\u305F\u304B\u3002", 256, 562, 360, 30, { color: "rgba(255,248,236,0.88)", align: "center", weight: 700 });
      ctx.fillStyle = "#0e454c";
      ctx.fillRect(0, H - 40, W2, 40);
      ctx.fillStyle = "#ff8a63";
      ctx.fillRect(0, H - 40, W2, 6);
    }, "counter-end");
  }
  export function makeFreezerFront() {
    return T(1024, 500, (ctx, W2, H) => {
      const g2 = lg(ctx, 0, 0, W2, H, [[0, "#9fe0f0"], [0.45, "#5fc0e0"], [1, "#2a8fc0"]]);
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W2, H);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      for (let i = 0; i < 26; i++) {
        ctx.beginPath();
        ctx.arc(i * 137 % W2, i * 83 % H, 4 + i % 4 * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.beginPath();
      ctx.moveTo(0, 400);
      ctx.quadraticCurveTo(240, 340, 520, 410);
      ctx.quadraticCurveTo(780, 470, 1024, 390);
      ctx.lineTo(1024, 500);
      ctx.lineTo(0, 500);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ff8a63";
      ctx.fillRect(0, 0, W2, 16);
      ctx.fillStyle = "#ffd76a";
      ctx.fillRect(0, 16, W2, 8);
      ctx.save();
      fitText2(ctx, "ICE CREAM", 54, 134, 610, 124, { color: "rgba(10,50,80,0.4)", align: "left", weight: 800, family: EN5 });
      fitText2(ctx, "ICE CREAM", 48, 128, 610, 124, { color: "#fff8ec", align: "left", weight: 800, family: EN5 });
      fitText2(ctx, "\u30A2\u30A4\u30B9", 62, 236, 380, 112, { color: "#ffd76a", align: "left", weight: 800, stroke: "#1a5a8a", strokeW: 8 });
      ctx.restore();
      ctx.save();
      ctx.translate(822, 130);
      ctx.rotate(0.12);
      fillRR(ctx, -104, -44, 208, 88, 20, "#ff8a63", "#fff8ec", 5);
      fitText2(ctx, "\u3064\u3081\u305F\u301C\u3044", 0, 2, 170, 40, { color: "#fff8ec", align: "center", weight: 800 });
      ctx.restore();
      iconIce(ctx, 760, 330, 132);
      ctx.save();
      ctx.translate(604, 344);
      ctx.rotate(0.18);
      fillRR(ctx, -36, -110, 72, 160, 30, "#ff8fa8", "#2a2430", 6);
      fillRR(ctx, -30, -104, 20, 70, 10, "rgba(255,255,255,0.35)");
      fillRR(ctx, -9, 44, 18, 66, 8, "#f2c98a", "#2a2430", 5);
      ctx.restore();
      ctx.save();
      ctx.translate(874, 372);
      ctx.rotate(-0.1);
      ctx.beginPath();
      ctx.moveTo(-54, -48);
      ctx.lineTo(54, -48);
      ctx.lineTo(40, 56);
      ctx.lineTo(-40, 56);
      ctx.closePath();
      ctx.fillStyle = "#fff3dc";
      ctx.fill();
      sp3(ctx, "#2a2430", 6);
      ctx.beginPath();
      ctx.ellipse(0, -48, 54, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#8a5a3a";
      ctx.fill();
      sp3(ctx, "#2a2430", 6);
      fitText2(ctx, "ICE", 0, 14, 70, 32, { color: "#2a8fc0", align: "center", weight: 800, family: EN5 });
      ctx.restore();
      ctx.fillStyle = "#166a6b";
      ctx.fillRect(0, H - 66, W2, 66);
      ctx.fillStyle = "#ff8a63";
      ctx.fillRect(0, H - 70, W2, 8);
      drawUmbrellaMark(ctx, 52, H - 34, 24, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
      fitText2(ctx, "AMAYADORI MART", 90, H - 38, 300, 30, { color: "#fff8ec", align: "left", weight: 800, family: EN5, spacing: 2 });
      fitText2(ctx, "\u3064\u3081\u305F\u3044\u5E78\u305B\u3001\u3042\u308A\u307E\u3059\u3002", 360, H - 34, 380, 30, { color: "#ffe2b8", align: "left", weight: 700 });
      fitText2(ctx, "\u30A2\u30A4\u30B9\u30FB\u6C37", W2 - 40, H - 34, 200, 30, { color: "#fff8ec", align: "right", weight: 800 });
      ctx.strokeStyle = "rgba(20,50,70,0.55)";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W2 - 6, H - 6);
    }, "freezer-front");
  }
  export function makeFreezerTop() {
    return T(1024, 410, (ctx, W2, H) => {
      const g2 = lg(ctx, 0, 0, 0, H, [[0, "#e8f8ff"], [0.5, "#bfe9fa"], [1, "#8fd4ee"]]);
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W2, H);
      const gl = rg(ctx, W2 * 0.5, H * 0.45, 10, W2 * 0.5, H * 0.45, W2 * 0.6, [[0, "rgba(255,255,255,0.85)"], [1, "rgba(255,255,255,0)"]]);
      ctx.fillStyle = gl;
      ctx.fillRect(0, 0, W2, H);
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 7;
      for (let i = 1; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(i * W2 / 5, 10);
        ctx.lineTo(i * W2 / 5, H - 10);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(120,170,200,0.55)";
      ctx.lineWidth = 3;
      for (let i = 1; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(i * W2 / 5 + 3, 10);
        ctx.lineTo(i * W2 / 5 + 3, H - 10);
        ctx.stroke();
      }
      const cols = [
        [{ k: "cup", c: "#ffd76a", n: "\u30D0\u30CB\u30E9", p: "158" }, { k: "bar", c: "#ff8fa8", n: "\u3044\u3061\u3054", p: "128" }],
        [{ k: "cup", c: "#8a5a3a", n: "\u30C1\u30E7\u30B3", p: "158" }, { k: "bar", c: "#7bd4cb", n: "\u30BD\u30FC\u30C0", p: "128" }],
        [{ k: "cup", c: "#ffb7c8", n: "\u3082\u3082", p: "168" }, { k: "monaka", c: "#f2c98a", n: "\u6700\u4E2D", p: "148" }],
        [{ k: "bar", c: "#fff3dc", n: "\u30DF\u30EB\u30AF", p: "128" }, { k: "cup", c: "#bfe8d8", n: "\u62B9\u8336", p: "178" }],
        [{ k: "monaka", c: "#ffd76a", n: "\u3042\u305A\u304D", p: "148" }, { k: "cup", c: "#ffd23f", n: "\u30DE\u30F3\u30B4\u30FC", p: "168" }]
      ];
      for (let ci = 0; ci < 5; ci++) {
        const cw = W2 / 5;
        const cx = ci * cw + cw / 2;
        for (let r = 0; r < 2; r++) {
          const it = cols[ci][r];
          const cy = r === 0 ? 112 : 292;
          const s = 74;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.fillStyle = "rgba(40,80,110,0.22)";
          ctx.beginPath();
          ctx.ellipse(0, s * 0.86, s * 0.86, s * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
          if (it.k === "cup") {
            ctx.beginPath();
            ctx.moveTo(-s * 0.72, -s * 0.42);
            ctx.lineTo(-s * 0.54, s * 0.62);
            ctx.lineTo(s * 0.54, s * 0.62);
            ctx.lineTo(s * 0.72, -s * 0.42);
            ctx.closePath();
            ctx.fillStyle = it.c;
            ctx.fill();
            sp3(ctx, "#2a2430", 5);
            ctx.beginPath();
            ctx.ellipse(0, -s * 0.42, s * 0.72, s * 0.24, 0, 0, Math.PI * 2);
            ctx.fillStyle = "#fff8ec";
            ctx.fill();
            sp3(ctx, "#2a2430", 5);
            fitText2(ctx, it.n, 0, 4, s * 1, 30, { color: "#3a2a25", align: "center", weight: 800 });
            fitText2(ctx, "ICE", 0, -s * 0.44, s * 0.5, 20, { color: "#e8664a", align: "center", weight: 800, family: EN5 });
          } else if (it.k === "bar") {
            fillRR(ctx, -s * 0.42, -s * 0.78, s * 0.84, s * 1.3, s * 0.26, it.c, "#2a2430", 5);
            fillRR(ctx, -s * 0.28, -s * 0.66, s * 0.2, s * 0.7, s * 0.1, "rgba(255,255,255,0.4)");
            fillRR(ctx, -s * 0.11, s * 0.44, s * 0.22, s * 0.5, s * 0.08, "#f2c98a", "#2a2430", 4);
            fitText2(ctx, it.n, 0, 8, s * 0.9, 26, { color: "#fff8ec", align: "center", weight: 800, stroke: "rgba(40,25,25,0.55)", strokeW: 4 });
          } else {
            fillRR(ctx, -s * 0.78, -s * 0.5, s * 1.56, s * 1, s * 0.2, it.c, "#2a2430", 5);
            ctx.fillStyle = "rgba(150,95,40,0.45)";
            for (let k = 0; k < 4; k++) {
              ctx.fillRect(-s * 0.6, -s * 0.3 + k * s * 0.2, s * 1.2, 4);
            }
            fitText2(ctx, it.n, 0, 2, s * 1.1, 30, { color: "#5a3218", align: "center", weight: 800 });
          }
          ctx.restore();
          const px3 = cx + (r === 0 ? 0 : 0), py2 = cy + s + 30;
          fillRR(ctx, px3 - 62, py2 - 20, 124, 40, 8, "#fffaf0", "#c9a25c", 3);
          fitText2(ctx, "\xA5" + it.p, px3, py2 + 1, 96, 30, { color: "#d83a2a", align: "center", weight: 800, family: EN5 });
        }
      }
      const eg = lg(ctx, 0, 0, 0, H, [[0, "rgba(255,255,255,0.85)"], [0.14, "rgba(255,255,255,0)"], [0.86, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0.7)"]]);
      ctx.fillStyle = eg;
      ctx.fillRect(0, 0, W2, H);
      const el = lg(ctx, 0, 0, W2, 0, [[0, "rgba(255,255,255,0.7)"], [0.08, "rgba(255,255,255,0)"], [0.92, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0.65)"]]);
      ctx.fillStyle = el;
      ctx.fillRect(0, 0, W2, H);
    }, "freezer-top");
  }
  export function makeFreezerHeader() {
    return T(512, 150, (ctx, W2, H) => {
      const g2 = lg(ctx, 0, 0, 0, H, [[0, "#5fc0e0"], [1, "#2a8fc0"]]);
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W2, H);
      ctx.strokeStyle = "#fff8ec";
      ctx.lineWidth = 8;
      ctx.strokeRect(5, 5, W2 - 10, H - 10);
      iconIce(ctx, 76, 78, 48);
      fitText2(ctx, "\u30A2\u30A4\u30B9", 128, 68, 240, 78, { color: "#fff8ec", align: "left", weight: 800, stroke: "#1a5a8a", strokeW: 7 });
      fitText2(ctx, "ICE CREAM", 130, 122, 240, 26, { color: "#ffd76a", align: "left", weight: 800, family: EN5, spacing: 3 });
      ctx.save();
      ctx.translate(446, 76);
      ctx.rotate(0.1);
      fillRR(ctx, -46, -26, 92, 52, 14, "#ff8a63", "#fff8ec", 4);
      fitText2(ctx, "\u51B7\u51CD", 0, 1, 60, 30, { color: "#fff8ec", align: "center", weight: 800 });
      ctx.restore();
    }, "freezer-header");
  }
  export function makeMagHeader() {
    return T(2048, 140, (ctx, W2, H) => {
      ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, "#fff6e4"], [1, "#ffe8c2"]]);
      ctx.fillRect(0, 0, W2, H);
      ctx.fillStyle = "#2aa7a0";
      ctx.fillRect(0, 0, W2, 12);
      ctx.fillStyle = "#ff8a63";
      ctx.fillRect(0, H - 10, W2, 10);
      drawUmbrellaMark(ctx, 66, 70, 38, { badge: "#166a6b", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#ff8a63", sparkle: "#ffd76a" });
      fitText2(ctx, "\u96D1\u8A8C\u30FB\u30B3\u30DF\u30C3\u30AF", 126, 68, 460, 70, { color: "#166a6b", align: "left", weight: 800 });
      fitText2(ctx, "MAGAZINES", 600, 76, 280, 36, { color: "#e8664a", align: "left", weight: 800, family: EN5, spacing: 4 });
      fillRR(ctx, 872, 36, 392, 68, 34, "#ff8a63");
      fitText2(ctx, "\u6700\u65B0\u53F7 \u5165\u8377\u3057\u307E\u3057\u305F", 1068, 72, 336, 40, { color: "#fff8ec", align: "center", weight: 800 });
      fitText2(ctx, "\u96E8\u306E\u65E5\u3082\u3001\u8AAD\u66F8\u3068\u3068\u3082\u306B\u3002", 1296, 72, 344, 31, { color: "#5a4632", align: "left", weight: 700 });
      fitText2(ctx, "AMAYADORI MART", W2 - 34, 72, 190, 23, { color: "#9a8060", align: "right", weight: 700, family: EN5, spacing: 2 });
    }, "mag-header");
  }
  export function makeMagBack() {
    return T(2048, 520, (ctx, W2, H) => {
      ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, "#155f63"], [0.55, "#1c7c7c"], [1, "#125055"]]);
      ctx.fillRect(0, 0, W2, H);
      ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = "#fff";
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(1050, 520); ctx.lineTo(700 + i * 170, 0); ctx.lineTo(760 + i * 170, 0); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = "#ff8a63"; ctx.fillRect(0, 0, W2, 14);
      ctx.fillStyle = "#ffd76a"; ctx.fillRect(0, 14, W2, 7);
      drawUmbrellaMark(ctx, 118, 112, 58, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
      fitText2(ctx, "雨の日特集", 210, 98, 540, 94, { color: "#fff8ec", align: "left", weight: 800 });
      fitText2(ctx, "雨の日も、あったか。", 214, 186, 500, 46, { color: "#ffd76a", align: "left", weight: 800 });
      fitText2(ctx, "雑誌・コミック 最新号 続々入荷", 214, 256, 520, 32, { color: "#e8f4ec", align: "left", weight: 700 });
      fillRR(ctx, 214, 296, 150, 44, 22, "#ff8a63");
      fitText2(ctx, "NEW ARRIVAL", 289, 319, 130, 22, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 2 });
      fillRR(ctx, 380, 296, 138, 44, 22, "#ffd76a");
      fitText2(ctx, "最新号 入荷", 449, 319, 120, 22, { color: "#3a2a12", align: "center", weight: 800 });
      const covers = [
        { t: "ねこ日和", bg: "#ffe9c4", accent: "#f2a25a", icon: "cat" },
        { t: "雨音", bg: "#bfe3ff", accent: "#3f8fd8", icon: "rain" },
        { t: "おやつ", bg: "#ffb7c8", accent: "#e8453c", icon: "sweet" },
        { t: "旅と雨", bg: "#2a3f7a", accent: "#ffd76a", icon: "mountain" },
        { t: "おうちごはん", bg: "#fff1d0", accent: "#e8453c", icon: "ramen" }
      ];
      covers.forEach((c, i) => {
        const cx = 1012 + i * 214, cy = 196;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate((i % 2 ? 1 : -1) * 0.045);
        fillRR(ctx, -86, -104, 172, 224, 10, "rgba(10,30,35,0.35)");
        fillRR(ctx, -86, -108, 172, 224, 10, c.bg, "#221d2c", 5);
        fillRR(ctx, -72, -96, 144, 42, 6, "rgba(255,250,240,0.92)");
        fitText2(ctx, c.t, 0, -74, 128, 30, { color: "#2a2430", align: "center", weight: 800 });
        ctx.beginPath(); ctx.arc(0, 22, 48, 0, Math.PI * 2); ctx.fillStyle = c.accent; ctx.fill();
        ctx.strokeStyle = "#fff8ec"; ctx.lineWidth = 5; ctx.stroke();
        if (c.icon === "cat") {
          ctx.beginPath(); ctx.arc(0, 26, 22, 0, Math.PI * 2); ctx.fillStyle = "#fff3dc"; ctx.fill();
          ctx.beginPath(); ctx.moveTo(-20, 12); ctx.lineTo(-24, -8); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fillStyle = "#fff3dc"; ctx.fill();
          ctx.beginPath(); ctx.moveTo(20, 12); ctx.lineTo(24, -8); ctx.lineTo(6, 4); ctx.closePath(); ctx.fillStyle = "#fff3dc"; ctx.fill();
          ctx.fillStyle = "#3a2a20"; ctx.beginPath(); ctx.arc(-8, 26, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(8, 26, 3.4, 0, Math.PI * 2); ctx.fill();
        } else if (c.icon === "rain") {
          ctx.strokeStyle = "#fff8ec"; ctx.lineWidth = 7; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(0, 12, 26, Math.PI, 0); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 46); ctx.stroke();
          for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-20 + k * 20, -20, 4, 0, Math.PI * 2); ctx.fillStyle = "#fff8ec"; ctx.fill(); }
        } else if (c.icon === "sweet") { iconIce(ctx, 0, 26, 46); }
        else if (c.icon === "mountain") {
          ctx.beginPath(); ctx.moveTo(-34, 36); ctx.lineTo(0, -14); ctx.lineTo(34, 36); ctx.closePath(); ctx.fillStyle = "#fff8ec"; ctx.fill();
          ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(0, -14); ctx.lineTo(12, 6); ctx.lineTo(4, 2); ctx.lineTo(0, 8); ctx.lineTo(-4, 2); ctx.closePath(); ctx.fillStyle = "#ffd76a"; ctx.fill();
          ctx.beginPath(); ctx.arc(24, -22, 10, 0, Math.PI * 2); ctx.fillStyle = "#ffd76a"; ctx.fill();
        } else { iconCup(ctx, 0, 24, 40, "#e8453c"); }
        ctx.fillStyle = "#2a2430"; ctx.fillRect(-56, 96, 64, 7); ctx.fillRect(-56, 108, 42, 6);
        ctx.fillStyle = "#e8453c"; ctx.fillRect(-72, 84, 18, 28);
        ctx.restore();
      });
      ctx.fillStyle = "#0f4a50"; ctx.fillRect(0, H - 96, W2, 96);
      ctx.fillStyle = "#ff8a63"; ctx.fillRect(0, H - 100, W2, 8);
      drawUmbrellaMark(ctx, 66, H - 48, 26, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
      fitText2(ctx, "AMAYADORI MART", 108, H - 58, 330, 30, { color: "#fff8ec", align: "left", weight: 800, family: EN5, spacing: 3 });
      fitText2(ctx, "雑誌・コミック ・ 雨の日も、読書とともに。", 110, H - 26, 560, 24, { color: "#ffe9c0", align: "left", weight: 700 });
      fitText2(ctx, "MAGAZINES", W2 - 40, H - 44, 260, 30, { color: "#ffd76a", align: "right", weight: 800, family: EN5, spacing: 5 });
      ctx.strokeStyle = "#fff3dc"; ctx.lineWidth = 7; ctx.strokeRect(4, 4, W2 - 8, H - 8);
      ctx.strokeStyle = "rgba(255,138,99,0.9)"; ctx.lineWidth = 3; ctx.strokeRect(17, 17, W2 - 34, H - 34);
    }, "mag-back");
  }
  export function makeEndcapHeader(id) {
    const specs = {
      snack: { t: "\u304A\u83D3\u5B50", en: "SNACKS & SWEETS", pop: "\u65B0\u767A\u58F2", sub: "\u96E8\u306E\u65E5\u306E\u304A\u3084\u3064\u3001\u96C6\u3081\u307E\u3057\u305F\u3002", c1: "#ffb347", c2: "#ff8a63", bg1: "#fff8e8", bg2: "#ffe6b8", icon: "snack" },
      noodle: { t: "\u30AB\u30C3\u30D7\u9EBA", en: "NOODLES & FOOD", pop: "\u4EBA\u6C17No.1", sub: "\u3042\u3063\u305F\u304B\u4E00\u676F\u3001\u3067\u304D\u307E\u3057\u305F\u3002", c1: "#ff7a5c", c2: "#e8453c", bg1: "#fff4e0", bg2: "#ffd9a8", icon: "cup" },
      sweets: { t: "\u30B9\u30A4\u30FC\u30C4", en: "SWEETS", pop: "\u65B0\u4F5C", sub: "\u3042\u307E\u3044\u5E78\u305B\u3001\u3042\u308A\u307E\u3059\u3002", c1: "#ff9ec0", c2: "#e8567d", bg1: "#fff4f4", bg2: "#ffdbe4", icon: "ice" }
    };
    const s = specs[id] || specs.snack;
    return T(680, 360, (ctx, W2, H) => {
      ctx.save();
      ctx.shadowColor = "rgba(60,35,20,0.35)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      roundRect(ctx, 8, 8, W2 - 16, H - 16, 34);
      ctx.fillStyle = s.bg1;
      ctx.fill();
      ctx.restore();
      ctx.save();
      roundRect(ctx, 8, 8, W2 - 16, H - 16, 34);
      ctx.clip();
      const g2 = lg(ctx, 0, 0, W2, H, [[0, s.bg1], [1, s.bg2]]);
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W2, H);
      ctx.fillStyle = s.c1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W2, 0);
      ctx.lineTo(W2, 88);
      ctx.quadraticCurveTo(W2 * 0.72, 112, W2 * 0.5, 84);
      ctx.quadraticCurveTo(W2 * 0.25, 58, 0, 92);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(40 + i * 58, 36 + i % 2 * 14, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.translate(W2 - 112, 100);
      ctx.rotate(0.12);
      ctx.beginPath();
      ctx.arc(0, 0, 66, 0, Math.PI * 2);
      ctx.fillStyle = "#e8453c";
      ctx.fill();
      ctx.strokeStyle = "#fff8ec";
      ctx.lineWidth = 7;
      ctx.stroke();
      fitText2(ctx, s.pop, 0, 2, 100, s.pop.length > 3 ? 30 : 38, { color: "#fff8ec", align: "center", weight: 800 });
      ctx.restore();
      if (s.icon === "snack") iconSnack(ctx, 96, 190, 76, "#ffd23f");
      else if (s.icon === "cup") iconCup(ctx, 96, 194, 74, "#e8453c");
      else iconIce(ctx, 96, 196, 74);
      fitText2(ctx, s.t, 186, 186, 390, 112, { color: "rgba(60,35,20,0.16)", align: "left", weight: 800 });
      fitText2(ctx, s.t, 182, 182, 390, 112, { color: "#3a2a20", align: "left", weight: 800, stroke: "#fff8ec", strokeW: 10 });
      fitText2(ctx, s.en, 190, 258, 380, 32, { color: s.c2, align: "left", weight: 800, family: EN5, spacing: 3 });
      fillRR(ctx, 188, 288, 380, 46, 23, s.c2);
      fitText2(ctx, s.sub, 378, 313, 340, 27, { color: "#fff8ec", align: "center", weight: 800 });
      ctx.strokeStyle = s.c1;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(188, 348);
      ctx.lineTo(560, 348);
      ctx.stroke();
      ctx.strokeStyle = "rgba(60,35,20,0.5)";
      ctx.lineWidth = 6;
      roundRect(ctx, 8, 8, W2 - 16, H - 16, 34);
      ctx.stroke();
    }, "endcap-" + id);
  }
  const WOBBLE_SPECS = {
    new: { t: "新発売", sub: "NEW", bg: "#e8453c", fg: "#fff8ec", accent: "#ffd76a" },
    no1: { t: "人気No.1", sub: "BEST SELLER", bg: "#ffd23f", fg: "#3a2a12", accent: "#e8453c" },
    reco: { t: "おすすめ", sub: "STAFF PICK", bg: "#2aa7a0", fg: "#fff8ec", accent: "#ffd76a" },
    sale: { t: "特価", sub: "SALE", bg: "#ff8a63", fg: "#fff8ec", accent: "#ffe9b8" },
    point: { t: "P2倍", sub: "雨の日", bg: "#166a6b", fg: "#ffd76a", accent: "#fff8ec" }
  };
  function drawWob(ctx, kind) {
    const s = WOBBLE_SPECS[kind] || WOBBLE_SPECS.new;
    ctx.save(); ctx.translate(128, 128);
    ctx.beginPath();
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; const r = i % 2 ? 100 : 118; const px3 = Math.cos(a) * r, py2 = Math.sin(a) * r; if (i === 0) ctx.moveTo(px3, py2); else ctx.lineTo(px3, py2); }
    ctx.closePath(); ctx.fillStyle = s.accent; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.fillStyle = s.bg; ctx.fill();
    ctx.strokeStyle = "rgba(50,30,20,0.5)"; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255,248,236,0.5)"; ctx.lineWidth = 3; ctx.stroke();
    fitText2(ctx, s.t, 0, -8, 146, s.t.length > 4 ? 34 : 44, { color: s.fg, align: "center", weight: 800 });
    fitText2(ctx, s.sub, 0, 36, 126, 19, { color: s.fg, align: "center", weight: 800, family: EN5, spacing: 2 });
    ctx.beginPath(); ctx.arc(0, -114, 8, 0, Math.PI * 2); ctx.fillStyle = "#fff8ec"; ctx.fill();
    ctx.strokeStyle = "rgba(50,30,20,0.5)"; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
  export function makeWobbler(kind) {
    return T(256, 256, (ctx) => drawWob(ctx, kind), "wobbler-" + kind);
  }
  export function makeWobblerAtlas() {
    const kinds = ["new", "no1", "reco", "sale", "point"];
    const tex = T(256 * kinds.length, 256, (ctx) => { kinds.forEach((k, i) => { ctx.save(); ctx.translate(i * 256, 0); drawWob(ctx, k); ctx.restore(); }); }, "wobbler-atlas");
    const regs = {};
    kinds.forEach((k, i) => { regs[k] = { u0: i / kinds.length, u1: (i + 1) / kinds.length, v0: 0, v1: 1, w: 256, h: 256 }; });
    return { tex, regs };
  }
  var HANGS = {
    snack: { ja: "\u304A\u83D3\u5B50", en: "SNACKS & SWEETS", color: "#ffb347", dark: "#e8664a", icon: "snack" },
    noodle: { ja: "\u30AB\u30C3\u30D7\u9EBA", en: "NOODLES & FOOD", color: "#ff7a5c", dark: "#c94a34", icon: "cup" },
    daily: { ja: "\u65E5\u7528\u54C1", en: "DAILY GOODS", color: "#2aa7a0", dark: "#166a6b", icon: "basket" },
    deli: { ja: "\u304A\u306B\u304E\u308A\u30FB\u304A\u5F01\u5F53", en: "FRESH DELI", color: "#ff8a63", dark: "#e8664a", icon: "onigiri" },
    oden: { ja: "\u304A\u3067\u3093\u30FB\u30DB\u30C3\u30C8\u30B9\u30CA\u30C3\u30AF", en: "ODEN & HOT SNACKS", color: "#e8664a", dark: "#b53a2a", icon: "oden" },
    register: { ja: "\u30EC\u30B8", en: "CASHIER", color: "#2aa7a0", dark: "#166a6b", icon: "register" },
    coffee: { ja: "\u30B3\u30FC\u30D2\u30FC", en: "AMAYADORI CAFE", color: "#c98a3a", dark: "#8a5a22", icon: "coffee" },
    drink: { ja: "\u30C9\u30EA\u30F3\u30AF", en: "COLD DRINKS", color: "#2a8fc0", dark: "#1f6a9a", icon: "bottle" },
    alcohol: { ja: "\u304A\u9152\u30FB\u304A\u3064\u307E\u307F", en: "SAKE & SNACKS", color: "#8a5a22", dark: "#5a3a12", icon: "bottle" },
    sweets: { ja: "\u30B9\u30A4\u30FC\u30C4", en: "SWEETS", color: "#ff8fa8", dark: "#d84a7a", icon: "ice" }
  };
  export function makeHangSign(id) {
    const s = HANGS[id] || HANGS.snack;
    return T(680, 240, (ctx, W2, H) => {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      roundRect(ctx, 8, 8, W2 - 16, H - 16, 34);
      ctx.fillStyle = "#fff8ea";
      ctx.fill();
      ctx.restore();
      ctx.save();
      roundRect(ctx, 8, 8, W2 - 16, H - 16, 34);
      ctx.clip();
      ctx.fillStyle = lg(ctx, 0, 0, W2, H, [[0, "#fffaf0"], [1, "#ffedcf"]]);
      ctx.fillRect(0, 0, W2, H);
      ctx.fillStyle = "rgba(255,210,150,0.35)";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(W2 * 0.3, H);
        ctx.lineTo(60 + i * 120, 0);
        ctx.lineTo(110 + i * 120, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(8, 8);
      ctx.lineTo(210, 8);
      ctx.lineTo(178, H - 8);
      ctx.lineTo(8, H - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.moveTo(8, 8);
      ctx.lineTo(210, 8);
      ctx.lineTo(196, 76);
      ctx.lineTo(8, 76);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.translate(104, H / 2 + 2);
      if (s.icon === "snack") iconSnack(ctx, 0, 0, 64, "#ffd23f");
      else if (s.icon === "cup") iconCup(ctx, 0, 0, 60, "#e8453c");
      else if (s.icon === "basket") iconBasket(ctx, 0, 0, 58, "#ffd23f");
      else if (s.icon === "onigiri") iconOnigiri(ctx, 0, 0, 66, -0.06);
      else if (s.icon === "oden") iconOden(ctx, 0, 0, 58);
      else if (s.icon === "register") iconRegister(ctx, 0, 0, 56);
      else if (s.icon === "coffee") iconCoffee(ctx, 0, 0, 58, "#ffd76a");
      else if (s.icon === "bottle") {
        iconBottle(ctx, -22, 0, 42, "#7cc142", -0.14);
        iconBottle(ctx, 24, 0, 42, "#ffd23f", 0.14);
      } else iconIce(ctx, 0, 0, 56);
      ctx.restore();
      const big = s.ja.length > 6 ? 50 : s.ja.length > 4 ? 60 : 72;
      fitText2(ctx, s.ja, 236, 102, 408, big, { color: "#2f2a26", align: "left", weight: 800 });
      fitText2(ctx, s.en, 240, 164, 390, 26, { color: s.dark, align: "left", weight: 800, family: EN5, spacing: 3 });
      ctx.fillStyle = s.color;
      ctx.fillRect(240, 186, 86, 9);
      fitText2(ctx, "\u3042\u307E\u3084\u3069\u308A\u30DE\u30FC\u30C8", 340, 191, 220, 22, { color: "#9a7a54", align: "left", weight: 700 });
      ctx.restore();
      ctx.strokeStyle = s.dark;
      ctx.lineWidth = 12;
      roundRect(ctx, 8, 8, W2 - 16, H - 16, 34);
      ctx.stroke();
      ctx.strokeStyle = "#fff8ec";
      ctx.lineWidth = 4;
      roundRect(ctx, 20, 20, W2 - 40, H - 40, 26);
      ctx.stroke();
    }, "hang-" + id);
  }
  export function makePoster(id) {
    if (id === "brand") {
      return T(512, 700, (ctx, W2, H) => {
        ctx.fillStyle = "#fff4e2";
        ctx.fillRect(0, 0, W2, H);
        ctx.fillStyle = "#2aa7a0";
        ctx.fillRect(0, 0, W2, 22);
        ctx.fillStyle = "#ff8a63";
        ctx.fillRect(0, 22, W2, 10);
        const g2 = lg(ctx, 0, 0, 0, H, [[0, "#ffeed2"], [0.55, "#ffe3ba"], [1, "#ffd2a0"]]);
        ctx.fillStyle = g2;
        ctx.fillRect(0, 40, W2, H - 40);
        ctx.strokeStyle = "rgba(42,167,160,0.25)";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        for (let i = 0; i < 16; i++) {
          const x = 26 + i * 67 % (W2 - 40), y = 80 + i * 113 % 200;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 14, y + 38);
          ctx.stroke();
        }
        drawUmbrellaMark(ctx, W2 / 2, 220, 104, { badge: "#166a6b", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#ff8a63", sparkle: "#ffd76a" });
        fitText2(ctx, "\u96E8\u306E\u65E5\u3082\u3001", W2 / 2, 390, 420, 72, { color: "#166a6b", align: "center", weight: 800 });
        fitText2(ctx, "\u3042\u3063\u305F\u304B\u3002", W2 / 2, 470, 420, 78, { color: "#e8664a", align: "center", weight: 800 });
        fillRR(ctx, 106, 528, 300, 52, 26, "#166a6b");
        fitText2(ctx, "AMAYADORI MART", 256, 555, 260, 26, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 3 });
        fitText2(ctx, "\u96E8\u5BBF\u308A\u30DE\u30FC\u30C8 \u30FB \u5E74\u4E2D\u7121\u4F11 24H", W2 / 2, 620, 400, 30, { color: "#7a5a3a", align: "center", weight: 700 });
        ctx.strokeStyle = "rgba(60,40,25,0.45)";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W2 - 6, H - 6);
      }, "poster-brand");
    }
    if (id === "oden") {
      return T(512, 700, (ctx, W2, H) => {
        ctx.fillStyle = "#fff6e4";
        ctx.fillRect(0, 0, W2, H);
        ctx.fillStyle = "#e8664a";
        ctx.fillRect(0, 0, W2, 74);
        ctx.fillStyle = "#ffd76a";
        ctx.fillRect(0, 74, W2, 8);
        fitText2(ctx, "\u96E8\u306E\u65E5\u306F\u3001\u304A\u3067\u3093\u3002", W2 / 2, 44, 420, 42, { color: "#fff8ec", align: "center", weight: 800 });
        const gl = rg(ctx, W2 / 2, 280, 10, W2 / 2, 280, 250, [[0, "rgba(255,210,120,0.65)"], [1, "rgba(255,210,120,0)"]]);
        ctx.fillStyle = gl;
        ctx.fillRect(0, 80, W2, 420);
        ctx.save();
        ctx.translate(W2 / 2, 300);
        fillRR(ctx, -170, 10, 340, 150, 26, "#c9d0da", "#2a2430", 9);
        fillRR(ctx, -160, 24, 320, 120, 18, "#b0642a");
        fillRR(ctx, -138, -22, 64, 74, 16, "#fff3d0", "#2a2430", 7);
        ctx.beginPath();
        ctx.ellipse(-78, 8, 36, 30, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#f0d3a4";
        ctx.fill();
        sp3(ctx, "#2a2430", 7);
        ctx.beginPath();
        ctx.moveTo(-24, 44);
        ctx.lineTo(4, -26);
        ctx.lineTo(34, 44);
        ctx.closePath();
        ctx.fillStyle = "#6a6158";
        ctx.fill();
        sp3(ctx, "#2a2430", 7);
        ctx.beginPath();
        ctx.ellipse(74, 26, 40, 30, -0.4, 0, Math.PI * 2);
        ctx.fillStyle = "#fff8ec";
        ctx.fill();
        sp3(ctx, "#2a2430", 7);
        ctx.beginPath();
        ctx.arc(74, 26, 16, 0, Math.PI * 2);
        ctx.fillStyle = "#ff8fa8";
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(128, 30, 26, 20, 0.3, 0, Math.PI * 2);
        ctx.fillStyle = "#d9a04a";
        ctx.fill();
        sp3(ctx, "#2a2430", 6);
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = 12;
        ctx.lineCap = "round";
        for (const [sx, sy] of [[-100, -60], [0, -80], [100, -60]]) {
          ctx.beginPath();
          ctx.moveTo(sx, sy + 40);
          ctx.bezierCurveTo(sx - 22, sy + 14, sx + 22, sy - 6, sx, sy - 34);
          ctx.stroke();
        }
        ctx.strokeStyle = "#c9a25c";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-40, 40);
        ctx.lineTo(-110, 96);
        ctx.moveTo(40, 40);
        ctx.lineTo(110, 96);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.translate(420, 170);
        ctx.rotate(0.14);
        ctx.beginPath();
        ctx.arc(0, 0, 66, 0, Math.PI * 2);
        ctx.fillStyle = "#e8453c";
        ctx.fill();
        ctx.strokeStyle = "#fff8ec";
        ctx.lineWidth = 7;
        ctx.stroke();
        fitText2(ctx, "\u5168\u54C1", 0, -16, 70, 30, { color: "#fff8ec", align: "center", weight: 800 });
        fitText2(ctx, "70\u5186", 0, 22, 94, 42, { color: "#ffd76a", align: "center", weight: 800 });
        ctx.restore();
        fitText2(ctx, "\u304A\u3067\u3093 \u306F\u3058\u3081\u307E\u3057\u305F", W2 / 2, 500, 430, 58, { color: "#b53a2a", align: "center", weight: 800 });
        fitText2(ctx, "\u5927\u6839\u30FB\u305F\u307E\u3054\u30FB\u3053\u3093\u306B\u3083\u304F\u30FB\u3061\u304F\u308F\u30FB\u304C\u3093\u3082", W2 / 2, 552, 430, 26, { color: "#6a4a2a", align: "center", weight: 700 });
        fillRR(ctx, 76, 584, 360, 48, 24, "#166a6b");
        fitText2(ctx, "\u3042\u307E\u3084\u3069\u308A\u30DE\u30FC\u30C8 24\u6642\u9593\u55B6\u696D", 256, 609, 320, 25, { color: "#fff8ec", align: "center", weight: 800 });
        fitText2(ctx, "\u203B\u306A\u304F\u306A\u308A\u6B21\u7B2C\u7D42\u4E86", W2 / 2, 660, 300, 20, { color: "#9a8060", align: "center", weight: 600 });
        ctx.strokeStyle = "rgba(60,40,25,0.45)";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W2 - 6, H - 6);
      }, "poster-oden");
    }
    if (id === "cafe") {
      return T(512, 700, (ctx, W2, H) => {
        ctx.fillStyle = "#166a6b";
        ctx.fillRect(0, 0, W2, H);
        ctx.fillStyle = "#0e454c";
        ctx.fillRect(0, 0, W2, 90);
        ctx.fillStyle = "#ff8a63";
        ctx.fillRect(0, 90, W2, 10);
        drawUmbrellaMark(ctx, 84, 46, 34, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
        fitText2(ctx, "AMAYADORI", 130, 34, 240, 34, { color: "#fff8ec", align: "left", weight: 800, family: EN5 });
        fitText2(ctx, "CAFE", 132, 68, 160, 34, { color: "#ffd76a", align: "left", weight: 800, family: EN5, spacing: 4 });
        iconCoffee(ctx, W2 - 82, 50, 46, "#ffd76a");
        fillRR(ctx, 40, 126, W2 - 80, 430, 24, "#fff8ea");
        fillRR(ctx, 56, 142, W2 - 112, 398, 18, null, "rgba(201,162,92,0.7)", 4);
        fitText2(ctx, "\u3044\u308C\u305F\u3066\u3001\u3072\u3068\u3084\u3059\u307F\u3002", 84, 182, 360, 38, { color: "#166a6b", align: "left", weight: 800 });
        const rows = [["\u30DB\u30C3\u30C8\u30B3\u30FC\u30D2\u30FC", "S 120 / M 180"], ["\u30A2\u30A4\u30B9\u30B3\u30FC\u30D2\u30FC", "S 140 / M 200"], ["\u30AB\u30D5\u30A7\u30E9\u30C6", "M 220"], ["\u62B9\u8336\u30E9\u30C6", "M 240"], ["\u30B3\u30B3\u30A2", "M 220"]];
        rows.forEach(([n, p], i) => {
          const y = 250 + i * 62;
          fitText2(ctx, n, 88, y, 230, 32, { color: "#3a2a20", align: "left", weight: 800 });
          fitText2(ctx, p, W2 - 88, y, 170, 28, { color: "#e8664a", align: "right", weight: 800, family: EN5 });
          ctx.strokeStyle = "rgba(160,120,70,0.35)";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.moveTo(88, y + 24);
          ctx.lineTo(W2 - 88, y + 24);
          ctx.stroke();
          ctx.setLineDash([]);
        });
        fitText2(ctx, "\u30AB\u30C3\u30D7\u30FB\u30D5\u30BF\u30FB\u30B7\u30E5\u30AC\u30FC\u306F\u30AB\u30A6\u30F3\u30BF\u30FC\u306B\u3054\u7528\u610F\u3057\u3066\u3044\u307E\u3059", W2 / 2, 526, 380, 20, { color: "#8a6a4a", align: "center", weight: 600 });
        fitText2(ctx, "HOT  /  ICE", W2 / 2, 596, 300, 36, { color: "#ffd76a", align: "center", weight: 800, family: EN5, spacing: 5 });
        fitText2(ctx, "\u96E8\u306E\u65E5\u3082\u3001\u3042\u3063\u305F\u304B\u3002", W2 / 2, 648, 360, 34, { color: "#fff8ec", align: "center", weight: 800 });
        ctx.strokeStyle = "#fff3dc";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W2 - 6, H - 6);
      }, "poster-cafe");
    }
    if (id === "staff") {
      return T(512, 700, (ctx, W2, H) => {
        ctx.fillStyle = "#fff6e6";
        ctx.fillRect(0, 0, W2, H);
        ctx.fillStyle = "#2aa7a0";
        ctx.fillRect(0, 0, W2, 110);
        ctx.fillStyle = "#ff8a63";
        ctx.fillRect(0, 110, W2, 10);
        fitText2(ctx, "\u30B9\u30BF\u30C3\u30D5\u52DF\u96C6", W2 / 2, 64, 400, 68, { color: "#fff8ec", align: "center", weight: 800, stroke: "#0e454c", strokeW: 8 });
        drawUmbrellaMark(ctx, 86, 196, 40, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
        fitText2(ctx, "\u96E8\u306E\u65E5\u3082\u3001", 150, 180, 300, 44, { color: "#166a6b", align: "left", weight: 800 });
        fitText2(ctx, "\u4E00\u7DD2\u306B\u50CD\u304D\u307E\u305B\u3093\u304B\u3002", 150, 228, 330, 38, { color: "#e8664a", align: "left", weight: 800 });
        fillRR(ctx, 52, 286, W2 - 104, 132, 22, "#ffd76a", "#e8a23a", 4);
        fitText2(ctx, "\u6642\u7D66", 100, 352, 90, 36, { color: "#5a3a12", align: "center", weight: 800 });
        fitText2(ctx, "1,200", 268, 344, 170, 84, { color: "#c93a2a", align: "center", weight: 800, family: EN5 });
        fitText2(ctx, "\u5186\u301C", 386, 358, 70, 34, { color: "#5a3a12", align: "left", weight: 800 });
        fitText2(ctx, "\u6DF1\u591C\u624B\u5F53\u3042\u308A \u30FB \u307E\u304B\u306A\u3044\u4ED8\u304D", W2 / 2, 402, 360, 24, { color: "#7a5a3a", align: "center", weight: 700 });
        const items = ["\u52E4\u52D9\u6642\u9593 \u3054\u76F8\u8AC7OK\uFF081\u65E53h\u301C\uFF09", "\u672A\u7D4C\u9A13\u6B53\u8FCE \u30FB \u7814\u4FEE\u3042\u308A", "\u9AD8\u6821\u751FOK \u30FB \u9AEA\u8272\u81EA\u7531", "\u96E8\u306E\u65E5\u306F\u5098\u3092\u8CB8\u3057\u51FA\u3057"];
        items.forEach((t2, i) => {
          ctx.fillStyle = "#2aa7a0";
          ctx.beginPath();
          ctx.arc(78, 462 + i * 42, 7, 0, Math.PI * 2);
          ctx.fill();
          fitText2(ctx, t2, 98, 463 + i * 42, 360, 27, { color: "#3a2a20", align: "left", weight: 700 });
        });
        fillRR(ctx, 66, 622, 380, 44, 22, "#166a6b");
        fitText2(ctx, "\u5E97\u9577\u307E\u3067\u304A\u6C17\u8EFD\u306B \u30FB \u3042\u307E\u3084\u3069\u308A\u30DE\u30FC\u30C8", 256, 645, 340, 23, { color: "#fff8ec", align: "center", weight: 800 });
        ctx.strokeStyle = "rgba(60,40,25,0.45)";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W2 - 6, H - 6);
      }, "poster-staff");
    }
    if (id === "new") {
      return T(512, 700, (ctx, W2, H) => {
        const g2 = lg(ctx, 0, 0, 0, H, [[0, "#ffd76a"], [0.5, "#ffb347"], [1, "#ff8a63"]]);
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, W2, H);
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        for (let i = 0; i < 7; i++) {
          ctx.beginPath();
          ctx.moveTo(0, 120 + i * 80);
          ctx.lineTo(W2, 40 + i * 80);
          ctx.lineTo(W2, 74 + i * 80);
          ctx.lineTo(0, 154 + i * 80);
          ctx.closePath();
          ctx.fill();
        }
        ctx.save();
        ctx.translate(W2 / 2, 200);
        ctx.rotate(-0.08);
        ctx.beginPath();
        for (let i = 0; i < 24; i++) {
          const a = i * Math.PI / 12;
          const r = i % 2 ? 132 : 152;
          const px3 = Math.cos(a) * r, py2 = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px3, py2);
          else ctx.lineTo(px3, py2);
        }
        ctx.closePath();
        ctx.fillStyle = "#e8453c";
        ctx.fill();
        ctx.strokeStyle = "#fff8ec";
        ctx.lineWidth = 8;
        ctx.stroke();
        fitText2(ctx, "\u65B0\u767A\u58F2", 0, 0, 220, 74, { color: "#fff8ec", align: "center", weight: 800 });
        ctx.restore();
        iconSnack(ctx, 140, 420, 96, "#ffd23f");
        iconSnack(ctx, 256, 450, 84, "#7cc142");
        iconSnack(ctx, 372, 420, 96, "#ff8fa8");
        fitText2(ctx, "\u79CB\u306E\u65B0\u4F5C\u304A\u3084\u3064", W2 / 2, 566, 400, 56, { color: "#fff8ec", align: "center", weight: 800, stroke: "#b53a2a", strokeW: 8 });
        fitText2(ctx, "\u7D9A\u3005\u5165\u8377\u4E2D!", W2 / 2, 628, 360, 46, { color: "#fff8ec", align: "center", weight: 800, stroke: "#b53a2a", strokeW: 7 });
        fitText2(ctx, "AMAYADORI MART", W2 / 2, 672, 300, 22, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 3, alpha: 0.9 });
        ctx.strokeStyle = "rgba(60,40,25,0.45)";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W2 - 6, H - 6);
      }, "poster-new");
    }
    if (id === "point") {
      return T(512, 700, (ctx, W2, H) => {
        const g2 = lg(ctx, 0, 0, 0, H, [[0, "#2aa7a0"], [1, "#0e454c"]]);
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, W2, H);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        for (let i = 0; i < 8; i++) ctx.fillRect(50 + i * 60, 0, 22, H);
        drawUmbrellaMark(ctx, 80, 84, 42, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
        fitText2(ctx, "\u96E8\u306E\u65E5\u306F\u3001", 138, 70, 330, 42, { color: "#fff8ec", align: "left", weight: 800 });
        fitText2(ctx, "\u30DD\u30A4\u30F3\u30C82\u500D", 138, 124, 340, 58, { color: "#ffd76a", align: "left", weight: 800 });
        ctx.save();
        ctx.translate(W2 / 2, 326);
        ctx.rotate(-0.07);
        fillRR(ctx, -180, -112, 360, 224, 24, "#fff8ea", "#c9a25c", 5);
        fillRR(ctx, -180, -112, 360, 56, 24, "#ff8a63");
        ctx.fillStyle = "#ff8a63";
        ctx.fillRect(-180, -84, 360, 28);
        fitText2(ctx, "AMAYADORI POINT CARD", 0, -66, 300, 26, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 2 });
        drawUmbrellaMark(ctx, 0, 20, 48, { badge: "#166a6b", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#ff8a63", sparkle: "#ffd76a" });
        fitText2(ctx, "\u96E8\u5BBF\u308A\u30AB\u30FC\u30C9", 0, 96, 260, 32, { color: "#166a6b", align: "center", weight: 800 });
        ctx.restore();
        for (const [x, y] of [[70, 470], [440, 500], [110, 560], [400, 600], [60, 630], [452, 420]]) raindrop(ctx, x, y, 12, "rgba(191,232,255,0.9)");
        fitText2(ctx, "\u96E8\u306E\u65E5\u306E\u304A\u8CB7\u3044\u7269\u3067", W2 / 2, 486, 380, 36, { color: "#fff8ec", align: "center", weight: 800 });
        fitText2(ctx, "\u3044\u3064\u3082\u306E\u30DD\u30A4\u30F3\u30C8\u304C2\u500D!", W2 / 2, 540, 400, 44, { color: "#ffd76a", align: "center", weight: 800 });
        fillRR(ctx, 76, 590, 360, 52, 26, "#ff8a63");
        fitText2(ctx, "\u30EC\u30B8\u3067\u30AB\u30FC\u30C9\u3092\u63D0\u793A\u304F\u3060\u3055\u3044", 256, 617, 320, 26, { color: "#fff8ec", align: "center", weight: 800 });
        fitText2(ctx, "\u203B\u4E00\u90E8\u5BFE\u8C61\u5916\u5546\u54C1\u304C\u3054\u3056\u3044\u307E\u3059", W2 / 2, 668, 340, 19, { color: "rgba(255,248,236,0.65)", align: "center", weight: 600 });
        ctx.strokeStyle = "#fff3dc";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W2 - 6, H - 6);
      }, "poster-point");
    }
    return makePoster("brand");
  }
  export function makeGlassSticker(id) {
    if (id === "oden") {
      return T(512, 512, (ctx, W2, H) => {
        ctx.clearRect(0, 0, W2, H);
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        roundRect(ctx, 14, 14, W2 - 28, H - 28, 44);
        ctx.fillStyle = "#fff6e2";
        ctx.fill();
        ctx.restore();
        ctx.save();
        roundRect(ctx, 14, 14, W2 - 28, H - 28, 44);
        ctx.clip();
        ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, "#ffeed2"], [1, "#ffd6a6"]]);
        ctx.fillRect(0, 0, W2, H);
        ctx.fillStyle = "#e8664a";
        ctx.fillRect(0, 0, W2, 96);
        ctx.fillStyle = "#ffd76a";
        ctx.fillRect(0, 96, W2, 10);
        fitText2(ctx, "\u96E8\u306E\u65E5\u306F\u3001\u304A\u3067\u3093\u3002", W2 / 2, 54, 420, 48, { color: "#fff8ec", align: "center", weight: 800 });
        iconOden(ctx, W2 / 2, 242, 128);
        fitText2(ctx, "\u304A\u3067\u3093 \u306F\u3058\u3081\u307E\u3057\u305F", W2 / 2, 358, 420, 48, { color: "#b53a2a", align: "center", weight: 800 });
        fillRR(ctx, 126, 398, 260, 62, 31, "#166a6b");
        fitText2(ctx, "\u5168\u54C1 70\u5186", 256, 430, 200, 40, { color: "#ffd76a", align: "center", weight: 800 });
        fitText2(ctx, "\u3042\u307E\u3084\u3069\u308A\u30DE\u30FC\u30C8", W2 / 2, 486, 300, 24, { color: "#7a5a3a", align: "center", weight: 700 });
        ctx.restore();
        ctx.strokeStyle = "#2aa7a0";
        ctx.lineWidth = 8;
        roundRect(ctx, 14, 14, W2 - 28, H - 28, 44);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.lineWidth = 3;
        roundRect(ctx, 28, 28, W2 - 56, H - 56, 34);
        ctx.stroke();
      }, "glass-oden");
    }
    return T(512, 384, (ctx, W2, H) => {
      ctx.clearRect(0, 0, W2, H);
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      roundRect(ctx, 16, 44, W2 - 32, H - 88, 70);
      ctx.fillStyle = "#fff6e2";
      ctx.fill();
      ctx.restore();
      ctx.save();
      roundRect(ctx, 16, 44, W2 - 32, H - 88, 70);
      ctx.clip();
      ctx.fillStyle = lg(ctx, 0, 0, W2, 0, [[0, "#166a6b"], [1, "#1f8482"]]);
      ctx.fillRect(0, 44, W2, H - 88);
      ctx.strokeStyle = "#fff3dc";
      ctx.lineWidth = 8;
      roundRect(ctx, 28, 56, W2 - 56, H - 112, 60);
      ctx.stroke();
      drawUmbrellaMark(ctx, 96, 192, 48, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
      fitText2(ctx, "24\u6642\u9593\u55B6\u696D", 356, 158, 300, 56, { color: "#fff8ec", align: "center", weight: 800 });
      fitText2(ctx, "\u5E74\u4E2D\u7121\u4F11 \u30FB OPEN", 356, 220, 300, 34, { color: "#ffd76a", align: "center", weight: 800 });
      fitText2(ctx, "\u96E8\u306E\u65E5\u3082\u3001\u3042\u3063\u305F\u304B\u3002", 256, 278, 360, 28, { color: "#ffe9c0", align: "center", weight: 700 });
      ctx.restore();
      ctx.strokeStyle = "#ff8a63";
      ctx.lineWidth = 6;
      roundRect(ctx, 16, 44, W2 - 32, H - 88, 70);
      ctx.stroke();
    }, "glass-open");
  }
  export function makeStation(id) {
    switch (id) {
      case "registerScreen":
        return T(384, 288, (ctx, W2, H) => {
          ctx.fillStyle = "#0f2f3a";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#166a6b";
          ctx.fillRect(0, 0, W2, 48);
          drawUmbrellaMark(ctx, 26, 24, 15, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
          fitText2(ctx, "AMAYADORI POS", 50, 25, 190, 22, { color: "#fff8ec", align: "left", weight: 800, family: EN5, spacing: 1 });
          fitText2(ctx, "\u30EC\u30B8 1", W2 - 16, 25, 70, 20, { color: "#ffd76a", align: "right", weight: 800 });
          const rows = [["\u304A\u306B\u304E\u308A \u9BAD", "130"], ["\u713C\u9BAD\u5F01\u5F53", "498"], ["\u304A\u3067\u3093 3\u54C1", "210"], ["\u30AB\u30D5\u30A7\u30E9\u30C6 M", "220"]];
          rows.forEach(([n, p], i) => {
            const y = 74 + i * 34;
            ctx.fillStyle = i % 2 ? "#143a46" : "#123440";
            ctx.fillRect(8, y - 15, W2 - 16, 30);
            fitText2(ctx, n, 18, y, 220, 20, { color: "#dff2ec", align: "left", weight: 700 });
            fitText2(ctx, "\xA5" + p, W2 - 18, y, 80, 20, { color: "#ffe9b8", align: "right", weight: 800, family: EN5 });
          });
          ctx.fillStyle = "#ff8a63";
          ctx.fillRect(8, 216, W2 - 16, 60);
          fitText2(ctx, "\u5408\u8A08", 22, 247, 60, 24, { color: "#fff8ec", align: "left", weight: 800 });
          fitText2(ctx, "\xA51,058", W2 - 20, 246, 190, 44, { color: "#fff8ec", align: "right", weight: 800, family: EN5 });
          fitText2(ctx, "\u304A\u9810\u304B\u308A \xA52,000 \u30FB \u304A\u91E3\u308A \xA5942", W2 / 2, 302, 320, 17, { color: "#bcd8d4", align: "center", weight: 600 });
          ctx.strokeStyle = "#5fdfd2";
          ctx.lineWidth = 4;
          ctx.strokeRect(2, 2, W2 - 4, H - 4);
        }, "reg-screen");
      case "customerDisplay":
        return T(320, 192, (ctx, W2, H) => {
          ctx.fillStyle = "#0f2f3a";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#166a6b";
          ctx.fillRect(0, 0, W2, 40);
          fitText2(ctx, "AMAYADORI", 16, 21, 150, 20, { color: "#fff8ec", align: "left", weight: 800, family: EN5, spacing: 2 });
          fitText2(ctx, "\u5408\u8A08", 18, 78, 70, 24, { color: "#ffe9b8", align: "left", weight: 800 });
          fitText2(ctx, "\xA51,058", W2 - 16, 94, 240, 62, { color: "#fff8ec", align: "right", weight: 800, family: EN5 });
          ctx.fillStyle = "#ff8a63";
          ctx.fillRect(16, 132, W2 - 32, 4);
          fitText2(ctx, "\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059", W2 / 2, 160, 240, 24, { color: "#ffd76a", align: "center", weight: 800 });
          ctx.strokeStyle = "#5fdfd2";
          ctx.lineWidth = 4;
          ctx.strokeRect(2, 2, W2 - 4, H - 4);
        }, "cust-display");
      case "odenMenu":
        return T(384, 256, (ctx, W2, H) => {
          ctx.fillStyle = "#fff6e4";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#e8664a";
          ctx.fillRect(0, 0, W2, 64);
          ctx.fillStyle = "#ffd76a";
          ctx.fillRect(0, 64, W2, 8);
          fitText2(ctx, "\u304A\u3067\u3093", 20, 34, 120, 46, { color: "#fff8ec", align: "left", weight: 800 });
          fitText2(ctx, "\u3042\u3063\u305F\u304B\u3001\u306F\u3058\u3081\u307E\u3057\u305F", W2 - 16, 36, 200, 24, { color: "#ffe9b8", align: "right", weight: 700 });
          const rows = [["\u5927\u6839", "70"], ["\u305F\u307E\u3054", "70"], ["\u3053\u3093\u306B\u3083\u304F", "70"], ["\u3061\u304F\u308F", "70"], ["\u304C\u3093\u3082", "80"], ["\u725B\u3059\u3058\u4E32", "120"]];
          rows.forEach(([n, p], i) => {
            const x = i % 2 ? 196 : 18, y = 108 + Math.floor(i / 2) * 40;
            ctx.fillStyle = "rgba(232,90,58,0.10)";
            fillRR(ctx, x - 6, y - 16, 178, 32, 8, "rgba(232,90,58,0.12)");
            fitText2(ctx, n, x + 4, y, 100, 24, { color: "#3a2a20", align: "left", weight: 800 });
            fitText2(ctx, p + "\u5186", x + 168, y, 60, 24, { color: "#d83a2a", align: "right", weight: 800 });
          });
          fitText2(ctx, "\u203B\u306A\u304F\u306A\u308A\u6B21\u7B2C\u7D42\u4E86", W2 / 2, 236, 220, 17, { color: "#9a8060", align: "center", weight: 600 });
          ctx.strokeStyle = "#2aa7a0";
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "oden-menu");
      case "hotSnackSign":
        return T(512, 172, (ctx, W2, H) => {
          ctx.fillStyle = "#e8664a";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#b53a2a";
          ctx.fillRect(0, 0, W2, 14);
          ctx.fillStyle = "#ffd76a";
          ctx.fillRect(0, H - 12, W2, 12);
          ctx.strokeStyle = "#fff3dc";
          ctx.lineWidth = 6;
          ctx.strokeRect(12, 12, W2 - 24, H - 24);
          for (const [dx, dy] of [[62, 88], [92, 102], [70, 116]]) {
            ctx.beginPath();
            ctx.ellipse(dx, dy, 22, 17, 0.3, 0, Math.PI * 2);
            ctx.fillStyle = "#ffd23f";
            ctx.fill();
            sp3(ctx, "#7a3a1a", 4);
          }
          fitText2(ctx, "\u30DB\u30C3\u30C8\u30B9\u30CA\u30C3\u30AF", 132, 62, 340, 44, { color: "#fff8ec", align: "left", weight: 800 });
          fitText2(ctx, "\u3042\u3052\u305F\u3066 \u30FB \u304B\u3089\u3042\u3052 180\u5186", 134, 112, 340, 32, { color: "#ffd76a", align: "left", weight: 800 });
          fitText2(ctx, "HOT SNACK", 424, 142, 70, 13, { color: "rgba(255,248,236,0.75)", align: "right", weight: 700, family: EN5 });
        }, "hot-snack");
      case "hotSnackFront":
        return T(512, 320, (ctx, W2, H) => {
          ctx.clearRect(0, 0, W2, H);
          ctx.strokeStyle = "#e8b83a";
          ctx.lineWidth = 10;
          ctx.strokeRect(10, 10, W2 - 20, H - 20);
          fillRR(ctx, 36, 40, 300, 72, 18, "rgba(232,90,58,0.94)");
          fitText2(ctx, "\u304B\u3089\u3042\u3052", 186, 78, 180, 48, { color: "#fff8ec", align: "center", weight: 800 });
          fillRR(ctx, 356, 40, 120, 72, 18, "#ffd23f");
          fitText2(ctx, "180\u5186", 416, 78, 100, 36, { color: "#b53a2a", align: "center", weight: 800 });
          fitText2(ctx, "\u3042\u3052\u305F\u3066 \u30FB \u30B5\u30AF\u30B5\u30AF", W2 / 2, 164, 360, 32, { color: "#fff8ec", align: "center", weight: 800, stroke: "rgba(120,50,20,0.8)", strokeW: 6 });
          ctx.strokeStyle = "rgba(255,255,255,0.75)";
          ctx.lineWidth = 9;
          ctx.lineCap = "round";
          for (const [sx, sy] of [[110, 270], [250, 250], [390, 274]]) {
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.bezierCurveTo(sx - 16, sy - 18, sx + 16, sy - 32, sx, sy - 52);
            ctx.stroke();
          }
        }, "hot-snack-front");
      case "coffeeMenu":
        return T(512, 640, (ctx, W2, H) => {
          ctx.fillStyle = "#166a6b";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#0e454c";
          ctx.fillRect(0, 0, W2, 96);
          ctx.fillStyle = "#ff8a63";
          ctx.fillRect(0, 96, W2, 10);
          drawUmbrellaMark(ctx, 66, 50, 34, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
          fitText2(ctx, "AMAYADORI", 112, 38, 240, 32, { color: "#fff8ec", align: "left", weight: 800, family: EN5 });
          fitText2(ctx, "CAFE", 114, 72, 160, 34, { color: "#ffd76a", align: "left", weight: 800, family: EN5, spacing: 4 });
          iconCoffee(ctx, W2 - 78, 52, 46, "#ffd76a");
          fitText2(ctx, "\u3044\u308C\u305F\u3066\u3001\u3072\u3068\u3084\u3059\u307F\u3002", 44, 152, 420, 40, { color: "#fff8ec", align: "left", weight: 800 });
          const rows = [["\u30DB\u30C3\u30C8\u30B3\u30FC\u30D2\u30FC", "S 120 / M 180", "#ffd76a"], ["\u30A2\u30A4\u30B9\u30B3\u30FC\u30D2\u30FC", "S 140 / M 200", "#bfe3ff"], ["\u30AB\u30D5\u30A7\u30E9\u30C6", "M 220", "#ffe9c0"], ["\u62B9\u8336\u30E9\u30C6", "M 240", "#bfe8a8"], ["\u30B3\u30B3\u30A2", "M 220", "#ffc9a8"]];
          rows.forEach(([n, p, c], i) => {
            const y = 216 + i * 66;
            fillRR(ctx, 36, y - 26, W2 - 72, 52, 14, "rgba(255,248,236,0.10)");
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.arc(62, y, 10, 0, Math.PI * 2);
            ctx.fill();
            fitText2(ctx, n, 84, y, 230, 30, { color: "#fff8ec", align: "left", weight: 800 });
            fitText2(ctx, p, W2 - 44, y, 180, 25, { color: "#ffd76a", align: "right", weight: 800, family: EN5 });
          });
          fitText2(ctx, "\u30AB\u30C3\u30D7\u30FB\u30D5\u30BF\u30FB\u30B7\u30E5\u30AC\u30FC\u306F\u3053\u3061\u3089", W2 / 2, 566, 380, 24, { color: "#ffe9c0", align: "center", weight: 700 });
          fillRR(ctx, 120, 588, 272, 40, 20, "#ff8a63");
          fitText2(ctx, "HOT / ICE", 256, 609, 200, 26, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 4 });
          ctx.strokeStyle = "#fff3dc";
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "coffee-menu");
      case "coffeeSide":
        return T(512, 300, (ctx, W2, H) => {
          const g2 = lg(ctx, 0, 0, 0, H, [[0, "#2a2a3a"], [1, "#1a1a26"]]);
          ctx.fillStyle = g2;
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#ff8a63";
          ctx.fillRect(0, 0, W2, 10);
          drawUmbrellaMark(ctx, 86, 120, 54, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
          fitText2(ctx, "AMAYADORI", 166, 96, 300, 44, { color: "#fff8ec", align: "left", weight: 800, family: EN5 });
          fitText2(ctx, "CAFE", 168, 146, 200, 56, { color: "#ffd76a", align: "left", weight: 800, family: EN5, spacing: 6 });
          fitText2(ctx, "\u3044\u308C\u305F\u3066\u30B3\u30FC\u30D2\u30FC", 168, 208, 300, 34, { color: "#ffe9c0", align: "left", weight: 700 });
          fitText2(ctx, "HOT / ICE", W2 - 30, 262, 180, 24, { color: "rgba(255,248,236,0.7)", align: "right", weight: 700, family: EN5, spacing: 3 });
          ctx.strokeStyle = "#ff8a63";
          ctx.lineWidth = 5;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "coffee-side");
      case "coffeeScreen":
        return T(256, 256, (ctx, W2, H) => {
          ctx.fillStyle = "#0f2f3a";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#166a6b";
          ctx.fillRect(0, 0, W2, 40);
          fitText2(ctx, "AMAYADORI CAFE", W2 / 2, 21, 210, 18, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 2 });
          const btn = (x, y, w, h, t2, bg, tc) => {
            fillRR(ctx, x, y, w, h, 12, bg, "rgba(255,248,236,0.5)", 2);
            fitText2(ctx, t2, x + w / 2, y + h / 2 + 1, w - 14, 22, { color: tc, align: "center", weight: 800 });
          };
          btn(16, 56, 106, 52, "\u30DB\u30C3\u30C8", "#ff8a63", "#fff8ec");
          btn(134, 56, 106, 52, "\u30A2\u30A4\u30B9", "#bfe3ff", "#123c50");
          btn(16, 120, 106, 52, "\u30EC\u30AE\u30E5\u30E9\u30FC", "#fff3dc", "#166a6b");
          btn(134, 120, 106, 52, "\u30E9\u30C6", "#fff3dc", "#166a6b");
          btn(40, 188, 176, 48, "\u3044\u308C\u308B", "#ffd76a", "#3a2a12");
          fitText2(ctx, "\xA5180", W2 - 20, 234, 44, 15, { color: "#ffd76a", align: "right", weight: 800 });
          ctx.strokeStyle = "#5fdfd2";
          ctx.lineWidth = 4;
          ctx.strokeRect(2, 2, W2 - 4, H - 4);
        }, "coffee-screen");
      case "coffeeHeader":
        return T(512, 140, (ctx, W2, H) => {
          ctx.fillStyle = "#166a6b";
          ctx.fillRect(0, 0, W2, H);
          ctx.strokeStyle = "#fff3dc";
          ctx.lineWidth = 8;
          ctx.strokeRect(5, 5, W2 - 10, H - 10);
          iconCoffee(ctx, 70, 72, 44, "#ffd76a");
          fitText2(ctx, "\u30B3\u30FC\u30D2\u30FC", 124, 58, 220, 60, { color: "#fff8ec", align: "left", weight: 800 });
          fitText2(ctx, "AMAYADORI CAFE", 126, 108, 250, 26, { color: "#ffd76a", align: "left", weight: 800, family: EN5, spacing: 2 });
          fillRR(ctx, 414, 36, 62, 68, 16, "#ff8a63", "#fff3dc", 4);
          verticalText(ctx, "\u3044\u308C\u305F\u3066", 445, 44, 20, 2);
        }, "coffee-header");
      case "donation":
        return T(256, 160, (ctx, W2, H) => {
          ctx.fillStyle = "#fff6e4";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#2aa7a0";
          ctx.fillRect(0, 0, W2, 14);
          drawUmbrellaMark(ctx, 48, 68, 24, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
          fitText2(ctx, "\u3042\u307E\u3084\u3069\u308A\u52DF\u91D1", 84, 56, 160, 26, { color: "#166a6b", align: "left", weight: 800 });
          fitText2(ctx, "\u96E8\u306E\u65E5\u306E\u5C0F\u3055\u306A\u5584\u610F", 84, 88, 160, 18, { color: "#7a5a3a", align: "left", weight: 700 });
          ctx.fillStyle = "#3a2a20";
          fillRR(ctx, 36, 114, 184, 10, 5, "#3a2a20");
          fitText2(ctx, "\u3054\u5354\u529B\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059", 128, 142, 220, 16, { color: "#9a8060", align: "center", weight: 600 });
        }, "donation");
      case "staffDoor":
        return T(512, 256, (ctx, W2, H) => {
          ctx.fillStyle = "#fff6e4";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#166a6b";
          ctx.fillRect(0, 0, W2, 86);
          ctx.fillStyle = "#ff8a63";
          ctx.fillRect(0, 86, W2, 8);
          drawUmbrellaMark(ctx, 56, 45, 28, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
          fitText2(ctx, "STAFF ONLY", 100, 44, 330, 46, { color: "#fff8ec", align: "left", weight: 800, family: EN5, spacing: 4 });
          fitText2(ctx, "\u30B9\u30BF\u30C3\u30D5\u5C02\u7528", W2 / 2, 138, 400, 58, { color: "#166a6b", align: "center", weight: 800 });
          fitText2(ctx, "\u95A2\u4FC2\u8005\u4EE5\u5916\u306E\u65B9\u306F\u7ACB\u3061\u5165\u308A\u3067\u304D\u307E\u305B\u3093", W2 / 2, 192, 420, 26, { color: "#c93a2a", align: "center", weight: 800 });
          fitText2(ctx, "AMAYADORI MART", W2 / 2, 228, 300, 20, { color: "#9a8060", align: "center", weight: 700, family: EN5, spacing: 3 });
          ctx.strokeStyle = "#166a6b";
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "staff-door");
      case "staffLight":
        return T(512, 128, (ctx, W2, H) => {
          ctx.fillStyle = "#166a6b";
          ctx.fillRect(0, 0, W2, H);
          ctx.strokeStyle = "#fff3dc";
          ctx.lineWidth = 7;
          ctx.strokeRect(5, 5, W2 - 10, H - 10);
          fitText2(ctx, "STAFF ONLY", W2 / 2, 50, 400, 50, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 5 });
          fitText2(ctx, "\u5F93\u696D\u54E1\u5C02\u7528", W2 / 2, 96, 300, 26, { color: "#ffd76a", align: "center", weight: 800 });
        }, "staff-light");
      case "cigHeader":
        return T(640, 140, (ctx, W2, H) => {
          ctx.fillStyle = "#2a2536";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#ffd76a";
          ctx.fillRect(0, 0, W2, 10);
          ctx.fillStyle = "#ff8a63";
          ctx.fillRect(0, H - 10, W2, 10);
          fitText2(ctx, "\u305F\u3070\u3053", 30, 66, 180, 62, { color: "#fff3dc", align: "left", weight: 800 });
          fitText2(ctx, "TOBACCO", 222, 58, 160, 30, { color: "#ffd76a", align: "left", weight: 800, family: EN5, spacing: 3 });
          fitText2(ctx, "20\u6B73\u672A\u6E80\u306E\u65B9\u306F\u3054\u9060\u616E\u304F\u3060\u3055\u3044", W2 - 26, 102, 300, 20, { color: "rgba(255,243,220,0.8)", align: "right", weight: 700 });
          fitText2(ctx, "AMAYADORI MART", W2 - 26, 52, 200, 18, { color: "rgba(255,243,220,0.6)", align: "right", weight: 700, family: EN5, spacing: 2 });
          ctx.strokeStyle = "rgba(255,243,220,0.5)";
          ctx.lineWidth = 3;
          ctx.strokeRect(2, 2, W2 - 4, H - 4);
        }, "cig-header");
      case "alcoholHeader":
        return T(640, 150, (ctx, W2, H) => {
          ctx.fillStyle = "#3a2a1c";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#c9a25c";
          ctx.fillRect(0, 0, W2, 10);
          ctx.fillStyle = "#ffd76a";
          ctx.fillRect(0, H - 10, W2, 10);
          fitText2(ctx, "\u304A\u9152\u30FB\u304A\u3064\u307E\u307F", 26, 66, 350, 58, { color: "#fff3dc", align: "left", weight: 800 });
          fitText2(ctx, "SAKE & SNACKS", 30, 114, 220, 24, { color: "#ffd76a", align: "left", weight: 800, family: EN5, spacing: 3 });
          fillRR(ctx, 430, 38, 180, 62, 16, "#e8664a", "#fff3dc", 4);
          fitText2(ctx, "20\u6B73\u4EE5\u4E0A", 520, 70, 140, 34, { color: "#fff8ec", align: "center", weight: 800 });
          ctx.strokeStyle = "rgba(255,243,220,0.45)";
          ctx.lineWidth = 3;
          ctx.strokeRect(2, 2, W2 - 4, H - 4);
        }, "alcohol-header");
      case "breadHeader":
        return T(512, 140, (ctx, W2, H) => {
          ctx.fillStyle = "#c98a3a";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#8a5a22";
          ctx.fillRect(0, 0, W2, 10);
          ctx.fillStyle = "#ffe9c0";
          ctx.fillRect(0, H - 10, W2, 10);
          fitText2(ctx, "\u30D1\u30F3\u30FB\u304A\u3084\u3064", 24, 62, 320, 52, { color: "#fff8ec", align: "left", weight: 800, stroke: "#7a4a1a", strokeW: 6 });
          fitText2(ctx, "BAKERY", 26, 108, 160, 24, { color: "#ffe9c0", align: "left", weight: 800, family: EN5, spacing: 3 });
          fillRR(ctx, 388, 34, 100, 70, 16, "#fff3dc", "#7a4a1a", 4);
          fitText2(ctx, "\u713C\u304D\u305F\u3066", 438, 70, 84, 28, { color: "#8a4a1a", align: "center", weight: 800 });
          ctx.strokeStyle = "rgba(255,243,220,0.5)";
          ctx.lineWidth = 3;
          ctx.strokeRect(2, 2, W2 - 4, H - 4);
        }, "bread-header");
      case "atmFront":
        return T(512, 760, (ctx, W2, H) => {
          ctx.fillStyle = "#dfe8ee";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#166a6b";
          ctx.fillRect(0, 0, W2, 110);
          ctx.fillStyle = "#ff8a63";
          ctx.fillRect(0, 110, W2, 12);
          drawUmbrellaMark(ctx, 66, 58, 36, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
          fitText2(ctx, "ATM", 122, 46, 160, 56, { color: "#fff8ec", align: "left", weight: 800, family: EN5 });
          fitText2(ctx, "24\u6642\u9593 \u304A\u5F15\u304D\u51FA\u3057OK", 124, 86, 280, 24, { color: "#ffe9b8", align: "left", weight: 700 });
          fillRR(ctx, 84, 160, 344, 260, 16, "#16304a", "#2a2430", 8);
          fitText2(ctx, "\u3044\u3089\u3063\u3057\u3083\u3044\u307E\u305B", 256, 198, 260, 26, { color: "#ffe9b8", align: "center", weight: 700 });
          fillRR(ctx, 128, 226, 256, 62, 12, "#2aa7a0");
          fitText2(ctx, "\u304A\u5F15\u304D\u51FA\u3057", 256, 258, 200, 34, { color: "#fff8ec", align: "center", weight: 800 });
          fillRR(ctx, 128, 300, 256, 56, 12, "#fff3dc");
          fitText2(ctx, "\u304A\u9810\u3051\u5165\u308C", 256, 329, 200, 30, { color: "#166a6b", align: "center", weight: 800 });
          fillRR(ctx, 128, 366, 256, 44, 12, "#ffd76a");
          fitText2(ctx, "\u6B8B\u9AD8\u7167\u4F1A", 256, 389, 200, 26, { color: "#5a3a12", align: "center", weight: 800 });
          fillRR(ctx, 96, 462, 320, 150, 16, "#b9c4cc", "#2a2430", 6);
          for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) fillRR(ctx, 118 + c * 72, 480 + r * 40, 58, 30, 7, "#fff8ec", "rgba(40,40,60,0.4)", 3);
          fillRR(ctx, 60, 638, 392, 44, 10, "#2a2a3a");
          fitText2(ctx, "\u30AB\u30FC\u30C9\u30FB\u901A\u5E33", 256, 662, 220, 22, { color: "#ffe9b8", align: "center", weight: 700 });
          fillRR(ctx, 96, 700, 320, 40, 8, "#166a6b");
          fitText2(ctx, "AMAYADORI BANK", 256, 721, 280, 22, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 3 });
          ctx.strokeStyle = "#2a2430";
          ctx.lineWidth = 7;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "atm-front");
      case "copierFront":
        return T(512, 720, (ctx, W2, H) => {
          ctx.fillStyle = "#eef1ee";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#2aa7a0";
          ctx.fillRect(0, 0, W2, 100);
          ctx.fillStyle = "#ff8a63";
          ctx.fillRect(0, 100, W2, 10);
          drawUmbrellaMark(ctx, 58, 52, 32, { badge: "#ff8a63", badgeStroke: "#fff3dc", canopy: "#fff8ec", handle: "#fff8ec", drop: "#166a6b", sparkle: "#ffd76a" });
          fitText2(ctx, "\u30DE\u30EB\u30C1\u30B3\u30D4\u30FC", 108, 54, 300, 46, { color: "#fff8ec", align: "left", weight: 800 });
          fitText2(ctx, "\u30B3\u30D4\u30FC\u30FB\u30D7\u30EA\u30F3\u30C8\u30FB\u30B9\u30AD\u30E3\u30F3", 110, 90, 280, 22, { color: "#ffe9b8", align: "left", weight: 700 });
          fillRR(ctx, 96, 148, 320, 220, 14, "#16304a", "#2a2430", 8);
          fitText2(ctx, "\u3044\u3089\u3063\u3057\u3083\u3044\u307E\u305B", 256, 186, 260, 24, { color: "#ffe9b8", align: "center", weight: 700 });
          const btn = (x, y, w, t2, bg, tc) => {
            fillRR(ctx, x, y, w, 54, 12, bg);
            fitText2(ctx, t2, x + w / 2, y + 28, w - 20, 26, { color: tc, align: "center", weight: 800 });
          };
          btn(118, 210, 132, "\u30B3\u30D4\u30FC", "#2aa7a0", "#fff8ec");
          btn(262, 210, 132, "\u30D7\u30EA\u30F3\u30C8", "#2aa7a0", "#fff8ec");
          btn(118, 278, 132, "\u30B9\u30AD\u30E3\u30F3", "#ffd76a", "#5a3a12");
          btn(262, 278, 132, "\u5199\u771F", "#ffd76a", "#5a3a12");
          fillRR(ctx, 66, 400, 380, 60, 12, "#c9cfd2", "#2a2430", 6);
          fillRR(ctx, 90, 418, 330, 14, 6, "#fff8ec");
          fillRR(ctx, 66, 478, 380, 70, 12, "#b9c0c4", "#2a2430", 6);
          fillRR(ctx, 90, 502, 330, 14, 6, "#fff8ec");
          fillRR(ctx, 66, 566, 380, 70, 12, "#a9b1b6", "#2a2430", 6);
          fitText2(ctx, "\u7528\u7D19\u30C8\u30EC\u30A4", 256, 606, 200, 22, { color: "#3a3a4a", align: "center", weight: 700 });
          fitText2(ctx, "AMAYADORI", 256, 680, 320, 26, { color: "#5a7a7a", align: "center", weight: 800, family: EN5, spacing: 3 });
          ctx.strokeStyle = "#2a2430";
          ctx.lineWidth = 7;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "copier-front");
      case "promoBin":
        return T(512, 240, (ctx, W2, H) => {
          ctx.fillStyle = "#ffd23f";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#e8453c";
          ctx.fillRect(0, 0, W2, 16);
          ctx.fillRect(0, H - 16, W2, 16);
          ctx.fillStyle = "rgba(255,255,255,0.25)";
          for (let i = 0; i < 8; i++) {
            ctx.beginPath();
            ctx.arc(40 + i * 66, 66 + i % 2 * 20, 26, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.save();
          ctx.translate(96, 124);
          ctx.rotate(-0.08);
          ctx.beginPath();
          ctx.arc(0, 0, 64, 0, Math.PI * 2);
          ctx.fillStyle = "#e8453c";
          ctx.fill();
          ctx.strokeStyle = "#fff8ec";
          ctx.lineWidth = 7;
          ctx.stroke();
          fitText2(ctx, "\u65B0\u767A\u58F2", 0, 2, 100, 38, { color: "#fff8ec", align: "center", weight: 800 });
          ctx.restore();
          fitText2(ctx, "\u96E8\u306E\u65E5\u9650\u5B9A", 180, 72, 300, 44, { color: "#b53a2a", align: "left", weight: 800 });
          fitText2(ctx, "\u3042\u307E\u3084\u3069\u308A\u30C1\u30E7\u30B3", 180, 132, 300, 46, { color: "#3a2a20", align: "left", weight: 800 });
          fitText2(ctx, "\u3057\u3063\u3068\u308A\u3001\u3068\u308D\u3051\u308B\u3002", 182, 188, 280, 26, { color: "#6a4a2a", align: "left", weight: 700 });
          ctx.strokeStyle = "rgba(60,40,25,0.5)";
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "promo-bin");
      case "basketSign":
        return T(320, 200, (ctx, W2, H) => {
          ctx.fillStyle = "#fff6e4";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#2aa7a0";
          ctx.fillRect(0, 0, W2, 54);
          ctx.fillStyle = "#ff8a63";
          ctx.fillRect(0, 54, W2, 7);
          fitText2(ctx, "SHOPPING BASKET", W2 / 2, 29, 260, 24, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 2 });
          iconBasket(ctx, 70, 124, 48, "#ff8a63");
          fitText2(ctx, "\u30AB\u30B4", 128, 112, 150, 52, { color: "#166a6b", align: "left", weight: 800 });
          fitText2(ctx, "\u3054\u81EA\u7531\u306B\u3069\u3046\u305E", 130, 162, 170, 24, { color: "#e8664a", align: "left", weight: 800 });
          ctx.strokeStyle = "#166a6b";
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "basket-sign");
      case "freezerSide":
        return T(512, 300, (ctx, W2, H) => {
          ctx.fillStyle = "#5fc0e0";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#fff8ec";
          ctx.fillRect(0, 0, W2, 14);
          iconIce(ctx, 92, 142, 78);
          fitText2(ctx, "\u30A2\u30A4\u30B9", 180, 128, 280, 84, { color: "#fff8ec", align: "left", weight: 800, stroke: "#1a5a8a", strokeW: 8 });
          fitText2(ctx, "ICE CREAM", 184, 190, 260, 34, { color: "#ffd76a", align: "left", weight: 800, family: EN5, spacing: 3 });
          fitText2(ctx, "\u3064\u3081\u305F\u3044\u5E78\u305B\u3001\u3042\u308A\u307E\u3059\u3002", 184, 244, 300, 26, { color: "#fff8ec", align: "left", weight: 700 });
          ctx.strokeStyle = "rgba(20,60,90,0.5)";
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "freezer-side");
      case "traySign":
        return T(384, 160, (ctx, W2, H) => {
          ctx.fillStyle = "#fff6e4";
          ctx.fillRect(0, 0, W2, H);
          ctx.fillStyle = "#e8664a";
          ctx.fillRect(0, 0, W2, 46);
          fitText2(ctx, "\u30EC\u30B8\u888B", 20, 25, 110, 30, { color: "#fff8ec", align: "left", weight: 800 });
          fitText2(ctx, "\u5404\u5927 5\u5186 / \u4E2D 3\u5186", 360, 25, 190, 20, { color: "#ffe9b8", align: "right", weight: 700 });
          iconBag(ctx, 86, 100, 42, "#2aa7a0");
          fitText2(ctx, "\u30A8\u30B3\u30D0\u30C3\u30B0\u3082", 150, 86, 190, 30, { color: "#166a6b", align: "left", weight: 800 });
          fitText2(ctx, "\u3042\u308A\u307E\u3059", 150, 122, 150, 28, { color: "#3a2a20", align: "left", weight: 800 });
          ctx.strokeStyle = "#166a6b";
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, W2 - 6, H - 6);
        }, "tray-sign");
      case "lockerLabel":
        return T(256, 160, (ctx, W2, H) => {
          ctx.fillStyle = "#166a6b";
          ctx.fillRect(0, 0, W2, H);
          ctx.strokeStyle = "#fff3dc";
          ctx.lineWidth = 6;
          ctx.strokeRect(5, 5, W2 - 10, H - 10);
          fitText2(ctx, "STAFF", W2 / 2, 52, 180, 44, { color: "#fff8ec", align: "center", weight: 800, family: EN5, spacing: 4 });
          fitText2(ctx, "LOCKER", W2 / 2, 98, 160, 28, { color: "#ffd76a", align: "center", weight: 800, family: EN5, spacing: 4 });
          fitText2(ctx, "\u79C1\u7269\u306F\u3053\u3053\u3078", W2 / 2, 134, 160, 22, { color: "#dff2ec", align: "center", weight: 700 });
        }, "locker-label");
      default:
        return T(64, 64, (ctx, W2, H) => {
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, W2, H);
        }, "blank");
    }
  }

  

