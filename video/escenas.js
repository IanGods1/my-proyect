// Motor: render(t) dibuja el fotograma del segundo t. Es determinista: mismo t, misma imagen.
const ctx = document.getElementById("c").getContext("2d");
const DUR = 5, N = CONFIG.escenas.length, TOTAL = N * DUR + 2, BPM = 96;
const [capa, cap] = lienzo(W, H);
let fondos, grano, pinceladas;
const cache = new Map(), memo = (k, f) => (cache.has(k) || cache.set(k, f()), cache.get(k));
const pulso = t => Math.exp(-((t * BPM / 60) % 1) * 5);
const boil = t => Math.floor(t * 8);

function crearFondo(s) {
  const r = rng(s), [k, c] = lienzo(W, H); c.fillStyle = C.fondo; c.fillRect(0, 0, W, H);
  for (const [n, a] of [[8, .10], [26, .08], [90, .07], [300, .06]]) { const [q, d] = lienzo(n, Math.ceil(n * .56)), im = d.createImageData(q.width, q.height); for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data.set([v, v, v, 255], i); } d.putImageData(im, 0, 0); c.globalAlpha = a; c.globalCompositeOperation = "overlay"; c.drawImage(q, 0, 0, W, H); c.globalCompositeOperation = "source-over"; c.globalAlpha = a * .25; c.drawImage(q, 0, 0, W, H); }
  c.globalAlpha = 1;
  for (let i = 0; i < 230; i++) { const x = r() * W, y = r() * H, a = r() * TAU, l = 12 + r() ** 3 * 260; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 12, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.lineWidth = .5 + r(); c.strokeStyle = r() < .75 ? `rgba(255,255,255,${.04 + r() * .13})` : `rgba(0,0,0,${.2 + r() * .2})`; c.stroke(); }
  for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(255,255,255,${r() * .16})`; c.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  const g = c.createRadialGradient(W / 2, H / 2, 400, W / 2, H / 2, 1200); g.addColorStop(0, "#0000"); g.addColorStop(1, "#0007"); c.fillStyle = g; c.fillRect(0, 0, W, H); return k;
}
function crearGrano() { const r = rng(9), [k, c] = lienzo(512, 512), d = c.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data.set([v, v, v, 22], i); } c.putImageData(d, 0, 0); return k; }

// --- Titulares con spray ---
function letra(ch, h, semilla, modo) {
  return memo(`L${ch}${h}${semilla}${modo}`, () => {
    const r = rng(semilla * 97 + ch.charCodeAt(0)); ctx.font = "1000px Titular"; const alto = ctx.measureText("H").actualBoundingBoxAscent / 1000, fs = h / alto, av = ctx.measureText(ch).width / 1000 * fs, m = 60;
    const [k, c] = lienzo(av + m * 2, h * 1.3 + m * 2), by = h + m + h * .2; c.font = `${fs}px Titular`; c.lineJoin = "round"; c.fillStyle = c.strokeStyle = C.acento; c.lineWidth = h * .034; c.fillText(ch, m, by); c.strokeText(ch, m, by);
    c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(0,0,0,.28)"; for (let i = 0; i < 260; i++) c.fillRect(r() * k.width, r() * k.height, 1 + r() * 3, 1 + r() * 3);
    c.globalCompositeOperation = "destination-out";
    const borde = (y0, dir, n) => { const g = c.createLinearGradient(0, y0, 0, y0 + dir * h * .3); g.addColorStop(0, "rgba(0,0,0,.94)"); g.addColorStop(.35, "rgba(0,0,0,.5)"); g.addColorStop(1, "#0000"); c.fillStyle = g; c.fillRect(0, Math.min(y0, y0 + dir * h * .3), k.width, h * .3); c.fillStyle = "#000"; for (let i = 0; i < n; i++) { const q = r() ** 2.1 * h * .46, s = (.8 + r() ** 3 * 6) * (1 - q / h); c.globalAlpha = .55 + r() * .45; c.beginPath(); c.arc(r() * k.width, y0 + dir * q, s, 0, TAU); c.fill(); } c.globalAlpha = 1; };
    borde(by + 8, -1, av * 2.6); if (modo == "doble") borde(by - h - 8, 1, av * 1.5);
    c.globalCompositeOperation = "source-over";
    const [o, d] = lienzo(k.width, k.height); d.font = c.font; d.lineWidth = 2.2; d.strokeStyle = "rgba(255,255,255,.85)"; d.lineJoin = "round"; d.strokeText(ch, m, by);
    return { k, o, av, m, by };
  });
}
function titular(txt, lt, { cx, cy, w, h, rot = -.06, modo = "", semilla = 1, ini = .25 }) {
  const L = [...txt].map((ch, i) => ch == " " ? { av: h * .17 } : letra(ch, h, semilla + i, modo)), tot = L.reduce((s, l) => s + l.av, 0), sx = w / tot, r = rng(semilla * 31);
  const junta = inOut(prog(lt, ini + .75, .55)), sep = .75 * (1 - junta) + .06 * (1 - outExpo(prog(lt, ini + 1, 1.2)));
  ctx.save(); ctx.transform(Math.cos(rot), Math.sin(rot), -.1, 1, cx, cy); let x = -tot / 2;
  L.forEach(l => {
    const d = ini + r() * .4, mid = x + l.av / 2, f = mid / tot; x += l.av; if (!l.k) return;
    const p = prog(lt, d, .6); if (!p) return; const e = outExpo(p), esc = lerp(.35, 1, e);
    ctx.save(); ctx.translate(mid * sx * (1 + sep), h / 2 + (1 - e) * 420 + Math.sin(lt * 1.5 + f * 9) * 2.5 * junta); ctx.scale(sx * esc, esc * (1 + f * .16)); ctx.globalAlpha = clamp(p * 5);
    ctx.drawImage(l.o, -l.av / 2 - l.m + 15 / sx, -l.by - 17); ctx.drawImage(l.k, -l.av / 2 - l.m, -l.by); ctx.restore();
  });
  ctx.restore();
}
// Muro de texto gigante con manchas que respiran
function muro(lineas, lt, { h, y0, paso, semilla, fuerza = .8, x0 = null }) {
  const r = rng(semilla); cap.setTransform(1, 0, 0, 1, 0, 0); cap.clearRect(0, 0, W, H);
  lineas.forEach((t, j) => {
    const k = memo(`M${t}${h}`, () => { const ls = [...t].map((ch, i) => ch == " " ? { av: h * .2 } : letra(ch, h, 50 + i + j * 20, "muro")), [q, c] = lienzo(ls.reduce((s, l) => s + l.av + 6, 260), h * 1.5 + 120); let x = 60; ls.forEach(l => { l.k && c.drawImage(l.k, x - l.m, 0); x += l.av + 6; }); return q; });
    const e = outExpo(prog(lt, .05 + j * .12, .9)), dir = j % 2 ? 1 : -1, x = x0 ? x0[j] : (W - k.width) / 2 + 60;
    cap.setTransform(1, 0, -.17, 1, x + 90 + dir * ((1 - e) * 500 + lt * 14), y0 + j * paso - 60 - h * .2); cap.globalAlpha = e; cap.drawImage(k, 0, 0);
  });
  cap.globalAlpha = 1; cap.setTransform(1, 0, 0, 1, 0, 0); cap.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 9; i++) { const a = r() * TAU, x = r() * W + Math.cos(a + lt * .8) * 190, y = r() * H + Math.sin(a * 2 + lt * .7) * 130, R = 240 + r() * 260, g = cap.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(34,24,26,${fuerza})`); g.addColorStop(1, "rgba(34,24,26,0)"); cap.fillStyle = g; cap.fillRect(x - R, y - R, 2 * R, 2 * R); }
  cap.globalCompositeOperation = "source-over"; ctx.drawImage(capa, 0, 0);
}

// --- Garabatos: trazos que se dibujan solos, con temblor de animación a mano ---
const espiral = (() => { const p = []; for (let i = 0; i <= 90; i++) { const q = i / 90; p.push([-130 + q * 260 + Math.sin(q * TAU * 2.5) * 58 * Math.sin(q * 3.14), 85 - q * 150 - Math.cos(q * TAU * 2.5) * 58 * Math.sin(q * 3.14)]); } return p; })();
const elipse = (rx, ry, a0, v) => { const p = []; for (let i = 0; i <= 70; i++) { const a = a0 + i / 70 * v * TAU, k = 1 + i / 70 * .09; p.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); } return p; };
const rulo = (() => { const p = []; for (let i = 0; i <= 120; i++) { const q = i / 120, u = q < .68 ? q / .68 : 1; if (q < .68) p.push([-190 + u * 250 - Math.sin(u * TAU * 3) * 30, 30 - Math.cos(u * TAU * 3) * 22 - u * 14]); else { const a = (q - .68) / .32; p.push([60 + Math.sin(a * 4.4) * 95, -14 - (1 - Math.cos(a * 4.4)) * 62 + Math.sin(a * 3) * 20]); } } return p; })();
const curva = P => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let k = 0; k < 7; k++) { const t = k / 7; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } o.push(P.at(-1)); return o; };
const DOODLES = {
  flecha: [espiral, [[88, -52], [132, -66], [122, -16]]],
  paloma: [
    curva([[-122, -14], [-100, -36], [-76, -46], [-52, -34], [-34, -14], [-12, -8]]),
    curva([[-12, -8], [0, -52], [34, -94], [92, -128], [90, -104], [104, -94], [86, -74], [92, -58], [70, -44], [72, -28], [46, -8]]),
    curva([[46, -8], [84, -4], [134, -22], [128, -2], [142, 10], [120, 20], [124, 38], [88, 36], [48, 52], [-4, 62], [-52, 46], [-84, 14], [-98, -8], [-122, -14]]),
    curva([[-26, -12], [-44, -58], [-34, -116], [-14, -84], [2, -58]]),
    curva([[4, -14], [26, -48], [66, -84]]), curva([[20, -8], [42, -32], [72, -54]]),
    curva([[-118, -12], [-132, 10], [-140, 36]]), curva([[-130, 6], [-152, 4], [-158, -8], [-140, -8], [-130, 6]]), curva([[-136, 22], [-116, 24], [-106, 36], [-124, 38], [-136, 22]]),
  ],
  jpc: [
    curva([[-92, -84], [-90, 20], [-98, 62], [-126, 78], [-158, 62], [-166, 30]]), [[-130, -84], [-62, -87]],
    [[-26, -86], [-30, 82]], curva([[-28, -84], [18, -86], [46, -62], [44, -24], [16, -2], [-26, 0]]),
    curva([[170, -52], [146, -82], [112, -76], [92, -34], [92, 30], [112, 70], [146, 78], [172, 50]]),
    [[-165, 116], [172, 104]],
  ],
  lineas: [[[-260, 0], [-60, -10], [255, -34]], [[-225, 40], [40, 24], [240, 6]], [[-110, 74], [40, 66]]],
  corazon: [(() => { const p = []; for (let i = 0; i <= 50; i++) { const a = i / 50 * TAU; p.push([16 * Math.sin(a) ** 3 * 4.6, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 4.9]); } return p; })()],
  recuadro: [[[-190, -62], [168, -82]], [[160, -92], [140, 72]], [[172, 58], [-205, 66]], [[-158, -82], [-176, 92]]],
  circulo: [elipse(290, 62, 2.6, 1.9)],
};
function trazo(pts, p0, p1, lw, color, rugoso, semilla) {
  const n = pts.length - 1, a = p0 * n, b = p1 * n; if (b <= a) return; const en = q => { const i = Math.min(q | 0, n - 1), f = q - i; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
  const camino = [en(a)]; for (let i = Math.floor(a) + 1; i < b; i++) camino.push(pts[i]); camino.push(en(b)); const r = rng(semilla); ctx.strokeStyle = color; ctx.lineCap = ctx.lineJoin = "round";
  const pas = rugoso ? 9 : 1;
  for (let k = 0; k < pas; k++) { const ox = rugoso ? (r() - .5) * lw * 1.5 : 0, oy = rugoso ? (r() - .5) * lw * 1.5 : 0; ctx.lineWidth = rugoso ? 1 + r() * lw * .34 : lw; if (rugoso) { ctx.setLineDash([20 + r() * 90, 2 + r() * 12]); ctx.lineDashOffset = r() * 90; } ctx.beginPath(); camino.forEach(([x, y], i) => { x += ox + (r() - .5) * 2.2; y += oy + (r() - .5) * 2.2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); } ctx.setLineDash([]);
}
function garabato(tipo, lt, x, y, { s = 1, rot = 0, color = C.claro, ini = 1.2, dur = .7, lw = 6, rugoso = false } = {}) {
  const P = DOODLES[tipo], p = prog(lt, ini, dur) * P.length; if (!p) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (tipo == "paloma") { ctx.globalAlpha = prog(lt, ini + dur * .6, .4) * .92; ctx.fillStyle = color; for (const g of [[3], [0, 1, 2]]) { ctx.beginPath(); g.flatMap(i => P[i]).forEach(q => ctx.lineTo(...q)); ctx.fill(); } ctx.globalAlpha = 1; for (const i of [4, 5]) trazo(P[i], 0, clamp(p - i), 5, "#262626", false, i); if (p > 6) circ(ctx, -84, -28, 5, "#262626"); }
  P.forEach((pts, i) => (tipo != "paloma" || i < 4 || i > 5) && trazo(pts, 0, clamp(p - i), lw / s, color, rugoso, boil(lt) * 13 % 3 * 7 + i)); ctx.restore();
}
function bucle(lt, x, y, { rot = 0, color = C.claro, s = 1 } = {}) { if (lt < 1.1) return; const q = ((lt - 1.1) % 2.25) / 1.6; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); trazo(rulo, inOut(clamp(q - .35)), inOut(clamp(q * 1.25)), 7, color, false, 3); ctx.restore(); }
function mundo(lt, x, y, R, ini = .9) { // globo terráqueo a mano, con meridianos que giran
  const p = outBack(prog(lt, ini, .5)); if (p <= 0) return; const q = boil(lt) % 3 * 7; ctx.save(); ctx.translate(x, y); ctx.rotate(-.3); ctx.scale(p, p); circ(ctx, 0, 0, R, "rgba(28,28,28,.82)");
  const arco = (rx, ry, cy, a0, a1, lw, k) => { const P = []; for (let i = 0; i <= 28; i++) { const a = a0 + (a1 - a0) * i / 28; P.push([Math.cos(a) * rx, cy + Math.sin(a) * ry]); } trazo(P, 0, 1, lw, C.claro, false, q + k); };
  arco(R, R, 0, 0, TAU, 7, 1); arco(R * 1.03, R * .98, 0, .4, TAU * .9, 3, 2);
  for (const v of [-.5, 0, .5]) arco(R * Math.sqrt(1 - v * v), R * .16, v * R, 0, Math.PI, 4, 3 + v);
  for (let i = 0; i < 4; i++) { const a = ((i / 4 + lt * .07) % 1) * Math.PI, c = Math.cos(a) * R; arco(c, R, 0, -Math.PI / 2, Math.PI / 2, 4, 6 + i); } ctx.restore();
}

// --- Textos pequeños, etiqueta, recortes y marcos ---
function textos(lineas, lt, x, y, { ini = 1.75, tam = 31, colores = [], alin = "left", rot = -.055 } = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${tam}px Texto`; ctx.textAlign = alin; ctx.letterSpacing = "-1px"; lineas.forEach((t, i) => { const p = prog(lt, ini + i * .16, .4); ctx.globalAlpha = p; ctx.fillStyle = colores[i] || C.claro; ctx.fillText(t, 0, i * tam * 1.22 + (1 - outExpo(p)) * 26); }); ctx.restore(); }
function etiqueta(nombre, apellido, lt, x, y, ini = 1.65) {
  const p = prog(lt, ini, .75); if (!p) return; const e = outBack(p), h = 118; ctx.save(); ctx.font = `${h / .86}px Titular`; const an = ctx.measureText(nombre).width, w = Math.max(an + 74, 300);
  ctx.translate(x, y + (1 - outExpo(p)) * 480); ctx.rotate(lerp(-1.7, -.06, e) + Math.sin(lt * 2) * .008); ctx.shadowColor = "#0008"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; caja(ctx, -w / 2, -92, w, 184, 24, "#1b1b1b"); ctx.shadowColor = "transparent"; ctx.transform(1, 0, -.08, 1, 0, 0);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = ctx.strokeStyle = C.acento; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.fillText(nombre, 0, -4); ctx.strokeText(nombre, 0, -4);
  const q = inOut(prog(lt, ini + .55, .6)); ctx.font = "104px Firma"; const aw = ctx.measureText(apellido).width + 80; ctx.beginPath(); ctx.rect(46 - aw / 2, -170, aw * q, 340); ctx.clip(); ctx.fillStyle = "#fff"; ctx.shadowColor = "#000a"; ctx.shadowBlur = 9; ctx.fillText(apellido, 46, 62); ctx.restore();
}
const fotos = {};
function recorte(e, lt, t, x, y, alto, { ini = .75, giro = .5 } = {}) {
  const p = prog(lt, ini, .85); if (!p) return;
  const k = memo("R" + (e.foto || e.dibujo), () => { const f = fotos[e.foto]; if (f) { const q = Math.min(1, 1100 / f.height); const d = duotono(f, f.width * q, f.height * q); tramar(d.getContext("2d"), d.width, d.height, 3, false); return pegatina(d); } const [q, c] = lienzo(1100, 1180); c.translate(50, 60); DIBUJOS[e.dibujo](c); tramar(c, 1100, 1180, 3); return pegatina(q); });
  if (fotos[e.foto]) { const j = e.ajuste || {}; alto = j.alto || 980; x = j.x || x; y = 1125 - alto / 2; }
  const s = alto / k.height * (1 + pulso(t) * .012), q = outBack(p); ctx.save(); ctx.translate(x, y + (1 - outExpo(p)) * 1000); ctx.rotate((1 - q) * giro + Math.sin(lt * 1.3) * .012); ctx.scale(s, s); ctx.shadowColor = "#0009"; ctx.shadowBlur = 30; ctx.shadowOffsetX = 10; ctx.shadowOffsetY = 14; ctx.drawImage(k, -k.width / 2, -k.height / 2); ctx.restore();
}
function escenario(tipo, t, w, h) { // video simulado: concierto en duotono
  ctx.fillStyle = grad(ctx, 0, 0, 0, h, T[1], T[2], T[0]); ctx.fillRect(0, 0, w, h); const b = pulso(t), r = rng(7);
  const brillo = (x, y, R, a, col = "255,190,198") => { const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2); };
  ctx.globalCompositeOperation = "lighter";
  if (tipo == "cruz") {
    const X = w * .5, Y = h * .36; brillo(X, Y, h * .95, .55 + b * .15, "239,60,80");
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * .07, l = w * .75; ctx.save(); ctx.translate(X, Y); ctx.rotate(a); ctx.fillStyle = grad(ctx, 0, 0, l, 0, `rgba(255,175,186,${i % 2 ? .3 : .16})`, "rgba(239,40,60,0)"); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(l, -58); ctx.lineTo(l, 58); ctx.fill(); ctx.restore(); }
    brillo(X, Y, 300 + b * 30, .75, "255,225,229"); for (let i = 0; i < 30; i++) brillo(r() * w, ((r() * h * 1.2 - t * (12 + r() * 20)) % h + h) % h, 5 + r() * 12, .5);
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = T[0]; ctx.beginPath(); ctx.ellipse(X, h * 1.1, w * .6, h * .34, 0, 0, TAU); ctx.fill(); ctx.fillRect(X - 24, Y - 175, 48, 600); ctx.fillRect(X - 150, Y - 75, 300, 48);
    return;
  }
  for (let i = 0; i < 7; i++) { const x = w * (i + .5) / 7, a = Math.sin(t * (1 + i % 3 * .3) + i * 1.7) * .55, l = h * 1.25; ctx.save(); ctx.translate(x, 30); ctx.rotate(a); ctx.fillStyle = grad(ctx, 0, 0, 0, l, `rgba(255,170,182,${.34 + b * .25})`, "rgba(239,40,60,0)"); ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.lineTo(75, l); ctx.lineTo(-75, l); ctx.fill(); ctx.restore(); brillo(x, 30, 75 + b * 35, .9); }
  brillo(w / 2, h * .45, h * .6, .3 + b * .35, "255,70,90"); ctx.globalCompositeOperation = "source-over";
  // silueta con brazos en alto o guitarrista
  const X = w * .5, Y = h * (tipo == "alabanza" ? .5 : .46), m = Math.sin(t * BPM / 60 * Math.PI), bra = -150 - m * 26; ctx.fillStyle = ctx.strokeStyle = "#190307"; ctx.lineCap = ctx.lineJoin = "round"; circ(ctx, X, Y - 62 + b * 6, 46, "#190307", 56);
  ctx.beginPath(); ctx.moveTo(X - 24, Y - 20); ctx.quadraticCurveTo(X - 120, Y + 8, X - 118, Y + 80); ctx.lineTo(X - 98, h); ctx.lineTo(X + 98, h); ctx.lineTo(X + 118, Y + 80); ctx.quadraticCurveTo(X + 120, Y + 8, X + 24, Y - 20); ctx.fill(); ctx.lineWidth = 42;
  if (tipo == "alabanza") { ctx.beginPath(); ctx.moveTo(X - 98, Y + 48); ctx.lineTo(X - 190, Y - 20); ctx.lineTo(X - 168, Y + bra); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X + 98, Y + 48); ctx.lineTo(X + 190, Y - 20); ctx.lineTo(X + 172, Y - 150 - m * 26); ctx.stroke(); }
  if (tipo == "guitarrista") { ctx.save(); ctx.translate(X - 10, Y + 185); ctx.rotate(-.32 + m * .02); circ(ctx, -40, 0, 92, T[3], 76); circ(ctx, 48, 0, 66, T[3], 58); circ(ctx, 20, 0, 24, T[0]); caja(ctx, 60, -12, 300, 24, 4, T[2]); caja(ctx, 350, -20, 62, 40, 8, T[3]); ctx.restore(); ctx.lineWidth = 36; ctx.strokeStyle = "#190307"; ctx.beginPath(); ctx.moveTo(X + 98, Y + 55); ctx.lineTo(X + 190, Y + 165); ctx.lineTo(X + 205, Y + 112); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X - 98, Y + 55); ctx.lineTo(X - 150, Y + 165); ctx.lineTo(X - 10, Y + 180 + m * 20); ctx.stroke(); }
  for (let f = 0; f < 2; f++) for (let i = 0; i < 17; i++) { const x = w * (i + (f ? .5 : 0)) / 16 + r() * 24, y = h * (.9 + f * .06) + r() * 24 - Math.abs(Math.sin(t * BPM / 60 * Math.PI + r() * .8)) * 16; circ(ctx, x, y, 30, f ? "#0d0104" : "#2b0710", 36); circ(ctx, x, y + 78, 58, f ? "#0d0104" : "#2b0710", 52); if (r() < .42) { ctx.beginPath(); ctx.moveTo(x + 38, y + 60); ctx.lineTo(x + 46 + m * 10, y - 78 - r() * 60); ctx.lineWidth = 17; ctx.strokeStyle = f ? "#0d0104" : "#2b0710"; ctx.stroke(); } }
}
function marco(e, lt, t, pts, { ini = .45, giro = 1.5, desde = [200, -900] } = {}) {
  const p = prog(lt, ini, .95); if (!p) return; const q = outExpo(p), xs = pts.map(a => a[0]), ys = pts.map(a => a[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, cx = x0 + w / 2, cy = y0 + h / 2;
  ctx.save(); ctx.translate(cx + desde[0] * (1 - q), cy + desde[1] * (1 - q)); ctx.rotate((1 - outBack(p)) * giro + Math.sin(lt * 1.1) * .006); ctx.translate(-cx, -cy); const P = new Path2D(); pts.forEach(a => P.lineTo(...a)); P.closePath(); ctx.save(); ctx.shadowColor = "#000b"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14; ctx.fillStyle = "#300"; ctx.fill(P); ctx.restore(); ctx.save(); ctx.clip(P); ctx.translate(x0, y0);
  const f = fotos[e.marco]; if (f) { const k = memo("D" + e.marco, () => { const q = Math.min(1, 1600 / f.width); return duotono(f, f.width * q, f.height * q); }), s = Math.max(w / k.width, h / k.height) * (1.04 + lt * .015); ctx.drawImage(k, w / 2 - k.width * s / 2, h / 2 - k.height * s / 2, k.width * s, k.height * s); } else escenario(e.escenario, t, w, h);
  ctx.restore(); ctx.lineWidth = 19; ctx.lineJoin = "miter"; ctx.strokeStyle = "#fdfbfa"; ctx.stroke(P); ctx.restore();
}
function fecha(e, lt, x, y, caja_ = true) { if (caja_) garabato("recuadro", lt, x + 128, y + 6, { ini: 1.2, dur: .55, lw: 8 }); textos([e.fecha, e.hora], lt, x, y, { colores: [C.claro, C.acento], tam: 29 }); }

const ESCENAS = {
  titulo(e, lt, t) {
    const dos = e.titulo.length > 1; e.titulo.forEach((x, i) => titular(x, lt, dos ? { cx: W / 2 + (i ? -10 : -20), cy: 345 + i * 325, w: i ? 1120 : 900, h: 300, semilla: 4 + i * 9, ini: .25 + i * .12 } : { cx: W / 2 - 20, cy: 535, w: 1660, h: 400, semilla: 2 }));
    const y = dos ? 925 : 860; if (!dos) garabato("circulo", lt, 950, y + 14, { color: C.acento, ini: 1.25, dur: .8, lw: 5, rot: -.06 }); textos(e.texto, lt, 960, y, { alin: "center", ini: 1.15, tam: dos ? 36 : 28 });
    garabato("lineas", lt, dos ? 1540 : 1160, 50, { ini: .8, lw: 10 }); garabato("flecha", lt, dos ? 1650 : 300, dos ? 260 : 190, { rot: 3.14, color: dos ? C.claro : C.acento, ini: 1.2 }); garabato("paloma", lt, dos ? 300 : 1720, dos ? 230 : 190, { rot: -.08, s: 1.25, lw: 6, ini: 1.25 }); garabato("jpc", lt, dos ? 190 : 1690, dos ? 660 : 905, { s: dos ? .9 : 1, rot: -.06, rugoso: true, lw: dos ? 19 : 21, ini: 1.15, dur: .5 }); mundo(lt, dos ? 1640 : 150, dos ? 770 : 930, dos ? 85 : 105); bucle(lt, dos ? 1690 : 1440, dos ? 560 : 700);
  },
  artista(e, lt, t) {
    const v = e.variante; titular(e.titulo, lt, { cx: W / 2, cy: e.tituloY || 730, w: 2030, h: 440, modo: "doble", semilla: 11 + v * 7 }); recorte(e, lt, t, 945, 570, 1020, { giro: v % 2 ? -.6 : .6 });
    const izq = v % 2 == 0 && v != 2, op = { ini: 1.25 };
    if (v == 0) { fecha(e, lt, 180, 335); textos(e.lugar, lt, 1470, 335); garabato("corazon", lt, 1462, 345, { color: C.acento, lw: 4, ini: 1 }); mundo(lt, 120, 125, 80); garabato("paloma", lt, 1560, 150, { rot: -.1, lw: 6, ...op }); garabato("jpc", lt, 230, 905, { s: .68, rugoso: true, lw: 15, ...op, dur: .5 }); garabato("flecha", lt, 520, 190, { color: C.acento, s: .8, lw: 5, ...op }); bucle(lt, 1680, 900); }
    if (v == 1) { textos(e.lugar, lt, 190, 360); fecha(e, lt, 1455, 320); garabato("paloma", lt, 530, 160, { rot: -.12, lw: 6, ...op }); garabato("flecha", lt, 210, 170, { rot: 3.3, color: C.acento, s: .8, lw: 5, ...op }); garabato("jpc", lt, 1640, 620, { s: .68, rugoso: true, lw: 15, ...op, dur: .5 }); bucle(lt, 250, 720); mundo(lt, 1790, 130, 60); }
    if (v == 2) { textos(e.lugar, lt, 190, 350); textos([e.fecha, e.hora], lt, 1470, 330, { colores: [C.claro, C.acento] }); garabato("corazon", lt, 1462, 335, { color: C.acento, lw: 4, ini: 1 }); garabato("jpc", lt, 200, 130, { s: .68, rugoso: true, lw: 15, ...op, dur: .5 }); mundo(lt, 365, 900, 62); garabato("flecha", lt, 1720, 850, { s: 1, ...op, rot: -.3 }); bucle(lt, 330, 470, { color: C.acento, s: .7, rot: .4 }); garabato("paloma", lt, 1660, 150, { rot: -.08, lw: 6, ...op }); }
    if (v == 3) { textos(e.lugar, lt, 150, 300); fecha(e, lt, 1400, 130); garabato("flecha", lt, 190, 140, { rot: 1.5, color: C.acento, s: .8, lw: 5, ...op }); garabato("paloma", lt, 190, 690, { s: .9, lw: 6, ...op }); mundo(lt, 1790, 190, 64); garabato("jpc", lt, 155, 950, { s: .68, rugoso: true, lw: 15, ...op, dur: .5 }); bucle(lt, 1680, 900); }
    etiqueta(e.nombre, e.apellido, lt, 950, v == 1 ? 830 : 800);
  },
  collage(e, lt, t) {
    muro(e.muro, lt, { h: 285, y0: 110, paso: 320, semilla: e.lado == "izq" ? 3 : 8, fuerza: .85 });
    if (e.lado == "izq") { marco(e, lt, t, [[1185, 110], [1870, 120], [1790, 760], [840, 830], [1140, 145]]); recorte(e, lt, t, 410, 600, 1040, { giro: -.4, ini: .8 }); textos(e.textoA, lt, 860, 925); textos(e.textoB, lt, 1480, 880); garabato("flecha", lt, 1780, 930, { rot: -.3 }); bucle(lt, 1180, 1010); garabato("paloma", lt, 790, 150, { rot: -.1, lw: 6 }); etiqueta(e.nombre, e.apellido, lt, 400, 870); }
    else { marco(e, lt, t, [[130, 180], [1130, 75], [1340, 90], [1290, 880], [95, 905]]); recorte(e, lt, t, 1440, 600, 1060, { giro: .4, ini: .8 }); textos(e.textoA, lt, 165, 815); textos(e.textoB, lt, 165, 700); garabato("lineas", lt, 360, 965, { ini: 1, lw: 9 }); garabato("flecha", lt, 1760, 170, { rot: -1.6 }); mundo(lt, 125, 530, 58); garabato("jpc", lt, 1765, 930, { rugoso: true, lw: 15, s: .68, dur: .5 }); bucle(lt, 360, 85); etiqueta(e.nombre, e.apellido, lt, 1400, 860); }
  },
  solista(e, lt, t) {
    muro(e.muro, lt, { h: 540, y0: 10, paso: 560, semilla: 5, fuerza: .7, x0: [150, 110] }); recorte(e, lt, t, 890, 580, 1120, { giro: -.5, ini: .5 }); textos(e.lugar, lt, 150, 300, { ini: 1.2 }); fecha(e, lt, 1560, 290); garabato("paloma", lt, 200, 570, { lw: 6 }); garabato("lineas", lt, 1650, 960, { color: C.acento, lw: 11, ini: .95 }); garabato("flecha", lt, 480, 850, { ini: 1.3 }); bucle(lt, 1650, 620); mundo(lt, 1780, 90, 52); etiqueta(e.nombre, e.apellido, lt, 1240, 830, 1);
  },
  marco(e, lt, t) {
    titular(e.titulo, lt, { cx: W / 2, cy: 730, w: 2030, h: 440, modo: "doble", semilla: 40 }); marco(e, lt, t, [[285, 165], [1655, 110], [1645, 400], [1610, 835], [1050, 845], [270, 935], [300, 660]], { ini: .5, giro: 1.1, desde: [0, -1100] });
    textos([e.texto], lt, 300, 1012, { tam: 34 }); garabato("paloma", lt, 250, 150, { lw: 6, rot: -.12 }); garabato("jpc", lt, 1782, 140, { s: .58, rugoso: true, lw: 15, dur: .5 }); garabato("lineas", lt, 1650, 950, { ini: .9, lw: 10 }); garabato("flecha", lt, 165, 480, { s: .85 }); bucle(lt, 1690, 500);
  },
};

// --- Brochazo de transición ---
const DIRS = [[.1, 0], [.72, 1], [1.57, 2], [-.3, 3], [.05, 4], [.72, 5], [1.57, 6], [1.57, 7], [-.3, 8], [.1, 9]];
function crearPinceladas() { return DIRS.map(([ang, s]) => { const r = rng(s * 71 + 5), b = []; let y = -1180; const ban = 3; for (let j = 0; j < ban; j++) { const fin = -1180 + (j + 1) * 2360 / ban + 90; let a = r() * 200, z = r() * 200; for (y = fin - 2360 / ban - 180; y < fin; y += 5 + r() * 5) { a += (r() - .5) * 90; z += (r() - .5) * 90; a = clamp(a, -130, 330); z = clamp(z, -130, 330); const g = 13 + r() * 13 | 0; b.push({ y, lw: 7 + r() * 9, a: a + r() ** 3 * 420, z: z + r() ** 3 * 420, g, j }); } } return { ang, b: b.sort(() => r() - .5) }; }); }
function brochazo(i, d) { // d: segundos respecto al corte; cubre todo en d = 0
  const { ang, b } = pinceladas[i], L = 1250; ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(ang); ctx.lineCap = "butt";
  for (const q of b) { const p = clamp((d + .42 - q.j * .055) / .3), c = clamp((d - .02 - q.j * .055) / .36), x1 = -L - 700 + inOut(p) * (2 * L + 1100) + q.a, x0 = -L - 600 + inOut(c) * (2 * L + 1250) - q.z * (c > 0 ? 1 : 0); if (p <= 0 || x1 <= x0) continue; ctx.beginPath(); ctx.moveTo(x0, q.y); ctx.lineTo(x1, q.y + q.a * .02); ctx.lineWidth = q.lw; ctx.strokeStyle = `rgb(${q.g},${q.g},${q.g})`; ctx.stroke(); } ctx.restore();
}

function render(t) {
  t = clamp(t, 0, TOTAL - 1e-4); const i = Math.min(t / DUR | 0, N - 1), lt = t - i * DUR, e = CONFIG.escenas[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; const f = Math.floor(t * 6); ctx.save(); if (f % 4 > 1) { ctx.translate(W, 0); ctx.scale(-1, 1); } if (f % 2) { ctx.translate(0, H); ctx.scale(1, -1); } ctx.drawImage(fondos[i % 3], 0, 0); ctx.restore();
  ctx.strokeStyle = "rgba(239,28,46,.16)"; ctx.lineWidth = 1; for (const q of [.11, .78]) { ctx.beginPath(); ctx.moveTo(0, H * q + 60 + i * 9); ctx.lineTo(W, H * q + 60 + i * 9); ctx.moveTo(W * q, 0); ctx.lineTo(W * q, H); ctx.stroke(); }
  ctx.save(); const z = 1 + lt * .004; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ESCENAS[e.tipo](e, lt, t); ctx.restore();
  const r = rng(Math.floor(t * 12)); for (let k = 0; k < 7; k++) { ctx.fillStyle = `rgba(255,255,255,${r() * .8})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 4, 1 + r() * 4); }
  // entrada inicial (brochazo sobre negro) y cortes
  if (i == 0 && lt < .7) { const d = lt; if (d < .02) { ctx.fillStyle = "#101010"; ctx.fillRect(0, 0, W, H); } else brochazo(0, d); } else if (lt < .7) brochazo(i, lt); else if (i < N - 1 && lt > DUR - .45) brochazo(i + 1, lt - DUR);
  const fin = prog(t, TOTAL - .6, .5); if (fin) { ctx.fillStyle = `rgba(0,0,0,${fin})`; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.fillStyle = ctx.createPattern(grano, "repeat"); const q = rng(Math.floor(t * 24) + 77), ox = q() * 512, oy = q() * 512; ctx.translate(-ox, -oy); ctx.fillRect(0, 0, W + 512, H + 512); ctx.restore();
}
window.listo = (async () => {
  await Promise.all(["80px Titular", "80px Firma", "80px Texto"].map(f => document.fonts.load(f)));
  for (const r of new Set(CONFIG.escenas.flatMap(e => [e.foto, e.marco]).filter(Boolean))) { const im = new Image(); im.src = r; await im.decode().catch(() => { throw new Error("No se pudo abrir la foto: " + r); }); fotos[r] = im; }
  fondos = [1, 2, 3].map(crearFondo); grano = crearGrano(); pinceladas = crearPinceladas();
  window.DURACION = TOTAL; if (!navigator.webdriver) { const t0 = performance.now(); (function paso() { render((performance.now() - t0) / 1000 % TOTAL); requestAnimationFrame(paso); })(); }
})();
