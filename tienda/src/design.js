import { areaImpresion } from './models.js';

export const nuevoDiseno = () => ({
  fondo: '#ffffff', foto: null, // foto: {img, w, h, x, y, zoom, giro}
  texto: { str: '', x: 0, y: 45, tam: 11, giro: 0, color: '#ffffff', letra: 'Gabarito' },
});

export const LETRAS = [['Gabarito', 'Moderna'], ['Pacifico', 'Manuscrita'], ['Alfa Slab One', 'Gruesa']];

const escalaCubrir = (f, a) => Math.max(a.w / f.w, a.h / f.h);

// Dibuja el diseño con `ppmm` píxeles por milímetro. Es la misma función para la vista 3D y la impresión.
export function dibujar(lienzo, modelo, dis, ppmm) {
  const a = areaImpresion(modelo);
  lienzo.width = Math.round(a.w * ppmm);
  lienzo.height = Math.round(a.h * ppmm);
  const c = lienzo.getContext('2d');
  c.fillStyle = dis.fondo;
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  c.translate(lienzo.width / 2, lienzo.height / 2);
  c.scale(ppmm, ppmm);
  c.imageSmoothingQuality = 'high';
  const f = dis.foto;
  if (f) {
    const s = escalaCubrir(f, a) * f.zoom;
    c.save();
    c.translate(f.x, f.y);
    c.rotate(f.giro * Math.PI / 180);
    c.drawImage(f.img, -f.w * s / 2, -f.h * s / 2, f.w * s, f.h * s);
    c.restore();
  }
  const t = dis.texto;
  if (t.str.trim()) {
    c.save();
    c.translate(t.x, t.y);
    c.rotate(t.giro * Math.PI / 180);
    c.font = `${t.letra === 'Gabarito' ? 800 : 400} ${t.tam}px "${t.letra}", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = t.color;
    t.str.split('\n').forEach((l, i, v) => c.fillText(l, 0, (i - (v.length - 1) / 2) * t.tam * 1.15));
    c.restore();
  }
}

// Puntos por pulgada reales que tendrá la foto impresa.
export function calidad(modelo, f) {
  return 25.4 / (escalaCubrir(f, areaImpresion(modelo)) * f.zoom);
}

// ¿La foto tapa todo el case, incluidas las esquinas?
export function cubre(modelo, f) {
  const a = areaImpresion(modelo), s = escalaCubrir(f, a) * f.zoom, g = -f.giro * Math.PI / 180;
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([i, j]) => {
    const x = i * a.w / 2 - f.x, y = j * a.h / 2 - f.y;
    return Math.abs(x * Math.cos(g) - y * Math.sin(g)) <= f.w * s / 2 + 0.05 && Math.abs(x * Math.sin(g) + y * Math.cos(g)) <= f.h * s / 2 + 0.05;
  });
}

export const aBlob = (lienzo, tipo, q) => new Promise((ok, no) =>
  lienzo.toBlob((b) => (b ? ok(b) : no(new Error('No se pudo crear la imagen'))), tipo, q));

export async function abrirFoto(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 4000 / Math.max(img.naturalWidth, img.naturalHeight));
    const l = document.createElement('canvas');
    l.width = Math.round(img.naturalWidth * k);
    l.height = Math.round(img.naturalHeight * k);
    l.getContext('2d').drawImage(img, 0, 0, l.width, l.height);
    return l;
  } finally { URL.revokeObjectURL(url); }
}

// Diseños de muestra, dibujados aquí mismo.
const W = 1200, H = 2400;
const lienzo = (fn) => { const l = document.createElement('canvas'); l.width = W; l.height = H; fn(l.getContext('2d')); return l; };
const poli = (c, color, pts) => { c.fillStyle = color; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };

export const MUESTRAS = {
  Volcanes: () => lienzo((c) => {
    const g = c.createLinearGradient(0, 0, 0, 1700);
    g.addColorStop(0, '#ff5d73'); g.addColorStop(0.55, '#ff9a5c'); g.addColorStop(1, '#ffd98a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff1c9'; c.beginPath(); c.arc(790, 1010, 215, 0, 7); c.fill();
    const volcan = (x, y, an, base, color, luz) => {
      const p = new Path2D(`M${x - an} ${base}C${x - an * 0.45} ${base - 110} ${x - an * 0.2} ${y + 130} ${x - 62} ${y}Q${x} ${y + 34} ${x + 62} ${y}C${x + an * 0.2} ${y + 130} ${x + an * 0.45} ${base - 110} ${x + an} ${base}Z`);
      c.save(); c.clip(p); c.fillStyle = color; c.fillRect(0, 0, W, H);
      poli(c, luz, [[x + 20, y - 40], [x + an + 80, y - 40], [x + an + 80, base], [x + 130, base], [x + 40, y + 420], [x + 90, y + 220]]);
      c.restore();
    };
    volcan(1010, 1170, 640, 1800, '#a64d86', '#c3638d');
    volcan(420, 930, 800, 1820, '#5b2f78', '#7d4189');
    c.fillStyle = '#2b1e57'; c.beginPath(); c.moveTo(0, 1700);
    c.bezierCurveTo(300, 1610, 520, 1760, 760, 1700); c.bezierCurveTo(940, 1655, 1080, 1700, W, 1660);
    c.lineTo(W, 1830); c.lineTo(0, 1830); c.fill();
    const a = c.createLinearGradient(0, 1800, 0, H); a.addColorStop(0, '#ff9a6a'); a.addColorStop(1, '#4b2f86');
    c.fillStyle = a; c.fillRect(0, 1800, W, 600);
    c.fillStyle = 'rgba(255,241,201,.75)';
    [[790, 1850, 330], [760, 1910, 250], [820, 1975, 180], [780, 2045, 120], [800, 2120, 70]].forEach(([x, y, w]) => { c.beginPath(); c.roundRect(x - w, y, w * 2, 16, 8); c.fill(); });
  }),
  Tejido: () => lienzo((c) => {
    const cols = ['#d81e5b', '#1b2a6b', '#f7b32b', '#0f8b8d', '#7b2d8b', '#ef5b2b'];
    for (let y = 0, i = 0; y < H; i++) {
      const alto = i % 2 ? 60 : 170;
      c.fillStyle = cols[i % 6]; c.fillRect(0, y, W, alto);
      if (i % 2 === 0) for (let x = -20; x < W + 80; x += 120) {
        poli(c, cols[(i + 2) % 6], [[x, y + 85], [x + 60, y + 14], [x + 120, y + 85], [x + 60, y + 156]]);
        poli(c, '#fff4dc', [[x + 30, y + 85], [x + 60, y + 50], [x + 90, y + 85], [x + 60, y + 120]]);
      } else for (let x = 0; x < W; x += 40) { c.fillStyle = '#fff4dc'; c.fillRect(x, y + 22, 20, 16); }
      y += alto;
    }
  }),
  Flores: () => lienzo((c) => {
    c.fillStyle = '#ffc7dd'; c.fillRect(0, 0, W, H);
    const col = ['#ffffff', '#ff4d6d', '#ffffff', '#6a4bdc'];
    for (let f = 0; f < 9; f++) for (let k = 0; k < 5; k++) {
      const x = k * 300 + (f % 2) * 150, y = f * 290 + 60, i = (f * 3 + k) % 4;
      c.save(); c.translate(x, y); c.rotate(f + k);
      c.fillStyle = col[i];
      for (let p = 0; p < 6; p++) { c.rotate(Math.PI / 3); c.beginPath(); c.ellipse(0, 62, 38, 56, 0, 0, 7); c.fill(); }
      c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill();
      c.restore();
    }
  }),
};
