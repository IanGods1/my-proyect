// Utilidades e ilustraciones originales (todo vectorial, sin imágenes externas).
const W = 1920, H = 1080, TAU = Math.PI * 2;
const C = CONFIG.colores;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, ini, dur) => clamp((t - ini) / dur);
const lerp = (a, b, p) => a + (b - a) * p;
const outExpo = p => p >= 1 ? 1 : 1 - 2 ** (-10 * p);
const outBack = p => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;
const inOut = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
const lienzo = (w, h) => { const k = document.createElement("canvas"); k.width = Math.ceil(w); k.height = Math.ceil(h); return [k, k.getContext("2d")]; };
// Duotono: de sombra a luz
const T = ["#22060a", "#5a0d1a", "#96182c", "#c93a50", "#ee98a4", "#ffeaec"];

function grad(c, x0, y0, x1, y1, ...cs) { const g = c.createLinearGradient(x0, y0, x1, y1); cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; }
function radial(c, x, y, r, ...cs) { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .05, x, y, r); cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; }
function circ(c, x, y, r, f, ry = r, rot = 0) { c.beginPath(); c.ellipse(x, y, r, ry, rot, 0, TAU); c.fillStyle = f; c.fill(); }
function caja(c, x, y, w, h, r, f) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); }
function anillo(c, x, y, r, lw, s, ry = r) { c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.lineWidth = lw; c.strokeStyle = s; c.stroke(); }

function bocina(c, x, y, r) {
  circ(c, x, y, r, grad(c, x - r, y - r, x + r, y + r, T[4], T[2], T[1]));
  circ(c, x, y, r * .9, T[0]);
  circ(c, x, y, r * .8, radial(c, x, y, r * .8, T[2], T[1], T[0]));
  for (let i = 1; i < 7; i++) anillo(c, x, y, r * (.3 + i * .075), 2, i % 2 ? T[0] : T[2]);
  circ(c, x, y, r * .3, radial(c, x, y, r * .3, T[5], T[3], T[1]));
  for (let i = 0; i < 8; i++) circ(c, x + Math.cos(i * TAU / 8) * r * .95, y + Math.sin(i * TAU / 8) * r * .95, r * .025, T[0]);
}

const DIBUJOS = {
  audifonos(c) { // 1000x1000
    c.translate(500, 540); c.rotate(-.16); c.lineCap = "round";
    const arco = (r, ry, lw, s) => { c.beginPath(); c.ellipse(0, 0, r, ry, 0, Math.PI * .97, Math.PI * 2.03); c.lineWidth = lw; c.strokeStyle = s; c.stroke(); };
    arco(345, 430, 92, T[1]); arco(353, 438, 62, grad(c, -350, -400, 350, 0, T[5], T[3], T[2])); arco(318, 400, 26, T[0]);
    arco(375, 462, 7, T[5]);
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      caja(c, 318, -90, 62, 190, 20, grad(c, 318, 0, 380, 0, T[4], T[2]));
      for (let i = 0; i < 5; i++) caja(c, 330, -66 + i * 20, 38, 6, 3, T[0]);
      c.translate(322, 180); c.rotate(-.06);
      caja(c, -128, -185, 120, 370, 60, grad(c, -128, 0, 0, 0, T[0], T[2], T[1]));
      for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(-118, i * 46); c.lineTo(-22, i * 46 + 10); c.lineWidth = 4; c.strokeStyle = T[0]; c.stroke(); }
      circ(c, 18, 0, 112, grad(c, -60, -180, 130, 180, T[5], T[3], T[1]), 190);
      circ(c, 30, 0, 88, T[1], 160); circ(c, 36, 0, 76, grad(c, -20, -140, 110, 140, T[4], T[3], T[2]), 144);
      circ(c, 42, 0, 34, T[1], 66); circ(c, 46, 0, 24, T[4], 50);
      c.restore();
    }
  },
  vinilo(c) {
    c.save(); c.translate(430, 560); c.rotate(-.12); caja(c, -370, -400, 760, 760, 10, grad(c, -370, -400, 390, 360, T[4], T[3], T[2]));
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-370, 360, 120 + i * 85, -Math.PI / 2, 0); c.lineWidth = 26; c.strokeStyle = i % 2 ? T[5] : T[1]; c.save(); c.clip(new Path2D("M-370-400h760v760h-760z")); c.stroke(); c.restore(); }
    c.restore();
    const x = 590, y = 470, r = 385; circ(c, x, y, r, T[0]);
    for (let i = 0; i < 38; i++) anillo(c, x, y, 150 + i * 6, 1.6, i % 9 == 0 ? T[0] : i % 2 ? T[1] : "#3a0a13");
    for (const a of [-.9, 2.25]) { const g = c.createConicGradient(a - .35, x, y); g.addColorStop(0, "#ffeaec00"); g.addColorStop(.055, "#ffd5daaa"); g.addColorStop(.11, "#ffeaec00"); g.addColorStop(1, "#ffeaec00"); circ(c, x, y, r - 8, g); }
    circ(c, x, y, 140, radial(c, x, y, 140, T[4], T[3], T[2])); anillo(c, x, y, 122, 4, T[5]);
    c.fillStyle = T[5]; c.font = "58px Titular"; c.textAlign = "center"; c.fillText("LADO A", x, y - 42); c.font = "20px Texto"; c.fillText("33 RPM", x, y + 76);
    circ(c, x, y, 15, T[0]);
  },
  parlante(c) {
    c.translate(500, 510); c.rotate(-.05); caja(c, -330, -480, 660, 1100, 26, grad(c, -330, -480, 330, 600, T[3], T[2], T[1]));
    caja(c, -300, -450, 600, 1040, 16, grad(c, -300, -450, 300, 500, T[1], T[0]));
    bocina(c, 0, -240, 165); bocina(c, 0, 205, 262);
    for (const [x, y] of [[-265, -415], [265, -415]]) { circ(c, x, y, 15, T[4]); c.fillStyle = T[0]; c.fillRect(x - 10, y - 2, 20, 4); }
  },
  guitarra(c) {
    c.translate(400, 640); c.rotate(.93);
    const cuerpo = new Path2D("M-20-250C90-262 172-200 166-110C162-50 128-30 134 20C142 74 226 110 226 220C226 342 120 400 0 400C-120 400-226 342-226 220C-226 110-142 74-134 20C-128-30-162-50-166-110C-172-200-90-262-20-250Z");
    c.save(); c.translate(-18, 14); c.fillStyle = T[1]; c.fill(cuerpo); c.restore();
    c.fillStyle = grad(c, -220, -200, 220, 380, T[4], T[3], T[2]); c.fill(cuerpo); c.lineWidth = 12; c.strokeStyle = T[1]; c.stroke(cuerpo);
    c.save(); c.scale(.93, .94); c.lineWidth = 4; c.strokeStyle = T[5]; c.stroke(cuerpo); c.restore();
    c.save(); c.clip(cuerpo); c.globalAlpha = .22; for (let i = -14; i < 15; i++) { c.beginPath(); c.moveTo(i * 17, -260); c.bezierCurveTo(i * 17 + 10, 0, i * 17 - 12, 200, i * 17, 420); c.lineWidth = 3; c.strokeStyle = T[1]; c.stroke(); } c.restore();
    circ(c, 0, 20, 82, T[1]); anillo(c, 0, 20, 92, 8, T[5]); circ(c, 0, 20, 70, T[0]);
    c.beginPath(); c.moveTo(70, 40); c.bezierCurveTo(140, 90, 150, 180, 100, 220); c.bezierCurveTo(70, 200, 60, 130, 50, 96); c.fillStyle = T[1]; c.fill();
    caja(c, -36, -700, 72, 690, 6, grad(c, -36, 0, 36, 0, T[2], T[1], T[0]));
    for (let i = 0; i < 15; i++) { c.fillStyle = T[4]; c.fillRect(-36, -685 + i * 42 + i * i * .25, 72, 5); } for (const i of [2, 4, 6, 8]) circ(c, 0, -664 + i * 43, 8, T[5]);
    c.beginPath(); c.moveTo(-40, -690); c.lineTo(-62, -890); c.lineTo(0, -868); c.lineTo(62, -890); c.lineTo(40, -690); c.fillStyle = grad(c, -60, 0, 60, 0, T[3], T[2]); c.fill();
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { caja(c, s > 0 ? 50 : -84, -850 + i * 54, 34, 20, 10, T[5]); circ(c, s * 32, -840 + i * 54, 8, T[5]); }
    caja(c, -96, 245, 192, 34, 8, T[0]); caja(c, -70, 252, 140, 8, 4, T[5]);
    for (let i = 0; i < 6; i++) { const x = -25 + i * 10; c.beginPath(); c.moveTo(x, 255); c.lineTo(x, -700); c.lineWidth = 1.8; c.strokeStyle = T[5]; c.stroke(); }
  },
  microfono(c) {
    c.translate(430, 300); c.rotate(-.42);
    c.beginPath(); c.moveTo(-112, 200); c.lineTo(112, 200); c.lineTo(72, 900); c.lineTo(-72, 900); c.fillStyle = grad(c, -112, 0, 112, 0, T[0], T[2], T[3], T[1], T[0]); c.fill();
    c.beginPath(); c.moveTo(-66, 220); c.lineTo(-40, 220); c.lineTo(-30, 890); c.lineTo(-46, 890); c.fillStyle = T[4]; c.globalAlpha = .65; c.fill(); c.globalAlpha = 1;
    caja(c, -32, 330, 64, 128, 30, T[0]); caja(c, -20, 345, 40, 56, 18, T[4]);
    const r = 225; circ(c, 0, 0, r, radial(c, 0, 0, r, T[5], T[4], T[3], T[1]), 240);
    c.save(); c.beginPath(); c.ellipse(0, 0, r, 240, 0, 0, TAU); c.clip(); c.lineWidth = 5; c.strokeStyle = T[1];
    for (let i = -24; i < 25; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(i * 24 - s * 250, -250); c.quadraticCurveTo(i * 24 + 20 * s, 0, i * 24 + s * 250, 250); c.stroke(); } 
    circ(c, 60, 70, 300, grad(c, -100, -100, 250, 250, "#22060a00", "#22060acc"), 300); c.restore();
    caja(c, -238, -26, 476, 58, 20, grad(c, -238, 0, 238, 0, T[2], T[5], T[3], T[1])); caja(c, -128, 190, 256, 46, 14, grad(c, -128, 0, 128, 0, T[2], T[5], T[2]));
  },
  radio(c) {
    c.translate(500, 560); c.rotate(-.06);
    c.beginPath(); c.roundRect(-330, -390, 660, 260, 50); c.lineWidth = 46; c.strokeStyle = T[1]; c.stroke(); c.lineWidth = 26; c.strokeStyle = T[4]; c.stroke();
    c.beginPath(); c.moveTo(330, -260); c.lineTo(440, -500); c.lineWidth = 10; c.strokeStyle = T[5]; c.stroke(); circ(c, 440, -500, 14, T[5]);
    caja(c, -470, -270, 940, 560, 36, grad(c, -470, -270, 470, 290, T[4], T[3], T[2])); caja(c, -448, -248, 896, 516, 24, grad(c, -448, -248, 448, 268, T[2], T[1]));
    caja(c, -410, -222, 820, 84, 12, T[0]); for (let i = 0; i < 34; i++) { c.fillStyle = i % 5 ? T[3] : T[5]; c.fillRect(-380 + i * 15, -205, 3, i % 5 ? 20 : 36); } c.fillStyle = T[5]; c.fillRect(-170, -215, 6, 70);
    for (let i = 0; i < 4; i++) circ(c, 190 + i * 58, -180, 23, radial(c, 190 + i * 58, -180, 23, T[5], T[3], T[1]));
    bocina(c, -280, 72, 170); bocina(c, 280, 72, 170);
    caja(c, -98, -96, 196, 150, 12, T[0]); caja(c, -80, -78, 160, 104, 8, T[4]); caja(c, -50, -46, 100, 42, 20, T[0]); for (const s of [-1, 1]) { circ(c, s * 28, -25, 15, T[5]); circ(c, s * 28, -25, 6, T[0]); }
    for (let i = 0; i < 5; i++) caja(c, -98 + i * 40, 80, 35, 40, 5, i == 1 ? T[5] : T[3]);
    for (let j = 0; j < 9; j++) { c.fillStyle = j < 6 ? T[4] : T[1]; c.fillRect(-90 + j * 20, 150, 14, 60); }
  },
  retro(c) {
    c.translate(520, 400); c.rotate(.13); caja(c, -42, 330, 84, 400, 20, grad(c, -42, 0, 42, 0, T[1], T[5], T[2])); caja(c, -105, 300, 210, 90, 30, grad(c, -105, 0, 105, 0, T[0], T[3], T[1]));
    c.beginPath(); c.roundRect(-225, -350, 450, 690, 215); c.fillStyle = grad(c, -225, 0, 225, 0, T[2], T[5], T[4], T[3], T[1]); c.fill(); c.save(); c.clip();
    for (let i = -5; i < 6; i++) { if (!i) continue; caja(c, i * 37 - 11, -300 + Math.abs(i) * 17, 22, 270 - Math.abs(i) * 14, 11, T[0]); caja(c, i * 37 - 11, 62, 22, 235 - Math.abs(i) * 20, 11, T[0]); }
    caja(c, -230, -20, 460, 70, 0, grad(c, -230, 0, 230, 0, T[1], T[4], T[5], T[3], T[1])); caja(c, -230, -6, 460, 8, 0, T[1]); caja(c, -230, 28, 460, 8, 0, T[1]);
    caja(c, -26, -340, 52, 680, 20, grad(c, -26, 0, 26, 0, T[3], T[5], T[2])); c.restore(); circ(c, 0, 15, 50, T[1]); circ(c, 0, 15, 38, T[4]);
    c.fillStyle = T[0]; c.font = "34px Titular"; c.textAlign = "center"; c.fillText("LIVE", 0, 28);
    c.beginPath(); c.roundRect(-225, -350, 450, 690, 215); c.lineWidth = 10; c.strokeStyle = T[1]; c.stroke();
  },
};

function tramar(c, w, h, semilla, puntos = true) { // medios tonos + grano, solo sobre lo ya dibujado
  const r = rng(semilla); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(34,6,10,.34)";
  if (puntos) for (let j = 0, y = 0; y < h; y += 7, j++) for (let x = (j % 2) * 7; x < w; x += 14) { const q = 1.1 + 2.9 * (y / h); c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
  for (let i = 0; i < w * h / 45; i++) { c.fillStyle = r() < .5 ? "rgba(255,234,236,.22)" : "rgba(20,0,4,.3)"; c.fillRect(r() * w, r() * h, 2, 2); }
  c.globalCompositeOperation = "source-over";
}
function duotono(img, w, h) { // aplica el mapa rojo a una foto del usuario
  const [k, c] = lienzo(w, h); c.drawImage(img, 0, 0, w, h); const d = c.getImageData(0, 0, k.width, k.height), p = d.data;
  const esc = ["#22060a", "#96182c", "#e0707f", "#fff0f1"].map(s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)));
  for (let i = 0; i < p.length; i += 4) { const l = clamp((p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255 * 1.08) ** .68 * 2.999, n = l | 0, f = l - n; for (let q = 0; q < 3; q++) p[i + q] = lerp(esc[n][q], esc[n + 1][q], f); }
  c.putImageData(d, 0, 0); return k;
}
function pegatina(src, borde = 17) { // contorno blanco de recorte a tijera
  const m = borde + 12, [s, a] = lienzo(src.width + m * 2, src.height + m * 2), [k, c] = lienzo(s.width, s.height), r = rng(src.width + 5);
  a.drawImage(src, m, m); a.globalCompositeOperation = "source-in"; a.fillStyle = "#fdfbfa"; a.fillRect(0, 0, s.width, s.height);
  for (let i = 0; i < 48; i++) { const b = borde * (.86 + r() * .28), q = i * TAU / 48; c.drawImage(s, Math.cos(q) * b, Math.sin(q) * b); }
  c.drawImage(src, m, m); return k;
}
