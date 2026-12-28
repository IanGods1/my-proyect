// Servidor de la tienda. Sin dependencias: sirve dist/, guarda los pedidos en disco. Todavía no cobra en línea.
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync, createReadStream, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MODELOS, areaImpresion } from './src/models.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(AQUI, 'dist');
const cfg = JSON.parse(readFileSync(path.join(AQUI, 'config.json'), 'utf8'));
const env = process.env;
// Fuera de la carpeta de la app: publicar una versión nueva no debe borrar pedidos.
const DATOS = env.DATA_DIR || path.join(os.homedir(), 'tienda-cases-datos');
const PEDIDOS = path.join(DATOS, 'pedidos');
mkdirSync(PEDIDOS, { recursive: true, mode: 0o700 });

const CLAVE = env.ADMIN_PASSWORD || '';
const MAX = 45e6;
const ESTADOS = ['nuevo', 'imprimiendo', 'enviado', 'listo', 'entregado', 'cancelado'];

class Fallo extends Error { constructor(estado, m) { super(m); this.estado = estado; } }

/* ---------- pedidos en disco ---------- */
const ID = /^G\d{6}-[0-9A-F]{6}$/;
const carpeta = (id) => { if (!ID.test(id)) throw new Fallo(404, 'No encontramos ese pedido.'); return path.join(PEDIDOS, id); };
const leer = (id) => { try { return JSON.parse(readFileSync(path.join(carpeta(id), 'pedido.json'), 'utf8')); } catch { throw new Fallo(404, 'No encontramos ese pedido.'); } };
function guardar(p) { const f = path.join(carpeta(p.id), 'pedido.json'); writeFileSync(`${f}.tmp`, JSON.stringify(p, null, 1), { mode: 0o600 }); renameSync(`${f}.tmp`, f); }
const igual = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());
const conPermiso = (id, t) => { const p = leer(id); if (!t || !igual(t, p.t)) throw new Fallo(404, 'No encontramos ese pedido.'); return p; };

/* ---------- límites ---------- */
const cubos = new Map();
function limite(clave, max, ms) {
  const ya = Date.now(), v = (cubos.get(clave) || []).filter((x) => ya - x < ms);
  if (v.length >= max) throw new Fallo(429, 'Demasiados intentos. Espera unos minutos.');
  v.push(ya); cubos.set(clave, v);
}
setInterval(() => { const ya = Date.now(); for (const [k, v] of cubos) if (ya - v.at(-1) > 3600e3) cubos.delete(k); }, 600e3).unref();
// El último valor lo pone el proxy del hosting; los anteriores los puede inventar el cliente.
const ip = (req) => String(req.headers['x-forwarded-for'] || '').split(',').at(-1).trim() || req.socket.remoteAddress;

async function cuerpo(req, max) {
  if (+req.headers['content-length'] > max) throw new Fallo(413, 'Los archivos pesan demasiado.');
  const partes = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > max) throw new Fallo(413, 'Los archivos pesan demasiado.'); partes.push(c); }
  return Buffer.concat(partes);
}
const json = async (req) => { try { return JSON.parse(await cuerpo(req, 1e5)) || {}; } catch (e) { throw e.estado ? e : new Fallo(400, 'Datos no válidos.'); } };

const base = (req) => (env.PUBLIC_URL || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`).replace(/\/$/, '');

/* ---------- pedidos ---------- */
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');
function tipoImagen(b) {
  if (b.subarray(0, 8).equals(PNG)) return 'png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}
const texto = (v, max) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max);

async function crearPedido(req) {
  limite(`pedido:${ip(req)}`, 12, 3600e3);
  if (!/^multipart\/form-data/.test(req.headers['content-type'] || '')) throw new Fallo(400, 'Datos no válidos.');
  const crudo = await cuerpo(req, MAX);
  let f, d;
  try { f = await new Response(crudo, { headers: { 'content-type': req.headers['content-type'] } }).formData(); d = JSON.parse(f.get('datos')); } catch { throw new Fallo(400, 'Datos no válidos.'); }
  const m = MODELOS.find((x) => x.id === d?.modelo);
  if (!m) throw new Fallo(400, 'Ese modelo no está disponible.');
  const cantidad = Number(d.cantidad);
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) throw new Fallo(400, 'La cantidad debe ser de 1 a 20.');
  if (!['envio', 'tienda'].includes(d.entrega)) throw new Fallo(400, 'Elige cómo quieres recibirlo.');
  const nombre = texto(d.nombre, 80), telefono = texto(d.telefono, 20), direccion = texto(d.direccion, 300);
  if (nombre.length < 3) throw new Fallo(400, 'Escribe tu nombre y apellido.');
  if (telefono.replace(/\D/g, '').length < 8) throw new Fallo(400, 'Escribe un teléfono de 8 dígitos.');
  if (d.entrega === 'envio' && direccion.length < 10) throw new Fallo(400, 'Escribe la dirección completa para el envío.');
  const archivo = async (k) => { const v = f.get(k); return v && typeof v !== 'string' ? Buffer.from(await v.arrayBuffer()) : null; };
  const [impresion, vista, original] = await Promise.all(['impresion', 'vista', 'original'].map(archivo));
  if (!impresion || tipoImagen(impresion) !== 'png' || !vista || tipoImagen(vista) !== 'jpg') throw new Fallo(400, 'No llegó bien tu diseño. Inténtalo de nuevo.');
  const a = areaImpresion(m), ancho = impresion.readUInt32BE(16), alto = impresion.readUInt32BE(20);
  if (Math.abs(ancho - a.w * 300 / 25.4) > 2 || Math.abs(alto - a.h * 300 / 25.4) > 2) throw new Fallo(400, 'El diseño no tiene el tamaño de ese modelo.');
  const ext = original && tipoImagen(original);
  if (original && !ext) throw new Fallo(400, 'La foto debe ser JPG, PNG o WebP.');

  const hoy = new Date(), envio = d.entrega === 'envio' ? cfg.envio : 0;
  const id = `G${hoy.toISOString().slice(2, 10).replace(/-/g, '')}-${randomBytes(3).toString('hex').toUpperCase()}`;
  // El precio sale de config.json, nunca de lo que mande el navegador.
  const p = { id, t: randomBytes(18).toString('base64url'), creado: hoy.toISOString(), estado: 'nuevo', pagado: false, modelo: m.id, modeloNombre: m.nombre,
    cantidad, precio: cfg.precio, envio, total: cantidad * cfg.precio + envio, entrega: d.entrega, nombre, telefono,
    direccion: d.entrega === 'envio' ? direccion : '', notas: texto(d.notas, 300), texto: texto(d.texto, 40), original: ext || null,
    impresion: { w: +a.w.toFixed(1), h: +a.h.toFixed(1) } };
  const c = carpeta(id);
  mkdirSync(c, { mode: 0o700 });
  try {
    writeFileSync(path.join(c, 'impresion.png'), con300dpi(impresion)); writeFileSync(path.join(c, 'vista.jpg'), vista);
    if (ext) writeFileSync(path.join(c, `original.${ext}`), original);
    guardar(p);
  } catch (e) { rmSync(c, { recursive: true, force: true }); throw e; }
  return { id, t: p.t };
}
// Marca el PNG a 300 dpi (bloque pHYs) para que al abrirlo mida los milímetros reales.
function con300dpi(png) {
  const b = Buffer.alloc(21); b.writeUInt32BE(9, 0); b.write('pHYs', 4, 'latin1'); b.writeUInt32BE(11811, 8); b.writeUInt32BE(11811, 12); b[16] = 1;
  let c = ~0; for (const x of b.subarray(4, 17)) { c ^= x; for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  b.writeUInt32BE(~c >>> 0, 17);
  return Buffer.concat([png.subarray(0, 33), b, png.subarray(33)]);
}

/* ---------- administración ---------- */
const DURA = 7 * 864e5;
const firma = (x) => createHmac('sha256', `cases:${CLAVE}`).update(String(x)).digest('base64url');
function esAdmin(req) {
  const [vence, f] = (/(?:^|;\s*)admin=([^;]+)/.exec(req.headers.cookie || '')?.[1] || '').split('.');
  if (!CLAVE || !f || !(+vence > Date.now()) || !igual(f, firma(vence))) throw new Fallo(401, 'Entra con tu contraseña.');
}
const galleta = (req, v, s) => `admin=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${s}${base(req).startsWith('https') ? '; Secure' : ''}`;

/* ---------- respuestas ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
function enviar(res, estado, dato, cab = {}) { res.writeHead(estado, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cab }); res.end(JSON.stringify(dato)); }
function fichero(res, f, cab = {}) {
  let s; try { s = statSync(f); } catch { s = null; }
  if (!s?.isFile()) throw new Fallo(404, 'No encontrado');
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'content-length': s.size, ...cab });
  createReadStream(f).on('error', () => res.destroy()).pipe(res);
}

async function atender(req, res) {
  const u = new URL(req.url, 'http://x'), r = u.pathname, t = u.searchParams.get('t'), post = req.method === 'POST';
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('referrer-policy', 'same-origin');
  res.setHeader('content-security-policy', "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  if (!post && !['GET', 'HEAD'].includes(req.method)) throw new Fallo(405, 'Método no permitido');
  let k;
  if (r === '/api/config' && !post) return enviar(res, 200, { nombre: cfg.nombre, precio: cfg.precio, envio: cfg.envio, whatsapp: String(cfg.whatsapp || '').replace(/\D/g, '') });
  if (r === '/api/pedidos' && post) return enviar(res, 201, await crearPedido(req));
  if ((k = /^\/api\/pedidos\/([^/]+)(\/vista)?$/.exec(r))) {
    const p = conPermiso(k[1], t);
    if (k[2] === '/vista' && !post) return fichero(res, path.join(carpeta(p.id), 'vista.jpg'), { 'cache-control': 'private, max-age=3600' });
    if (!k[2] && !post) { limite(`ver:${p.id}`, 120, 3600e3); return enviar(res, 200, { id: p.id, modelo: p.modeloNombre, cantidad: p.cantidad, total: p.total, pagado: p.pagado, estado: p.estado }); }
  }
  if (r.startsWith('/api/admin/')) {
    if (r === '/api/admin/entrar' && post) {
      if (!CLAVE) throw new Fallo(503, 'Falta configurar ADMIN_PASSWORD en el hosting.');
      limite(`entrar:${ip(req)}`, 8, 900e3);
      if (!igual((await json(req)).clave, CLAVE)) throw new Fallo(403, 'Contraseña incorrecta.');
      const vence = Date.now() + DURA;
      return enviar(res, 200, { ok: true }, { 'set-cookie': galleta(req, `${vence}.${firma(vence)}`, DURA / 1000) });
    }
    if (r === '/api/admin/salir' && post) return enviar(res, 200, { ok: true }, { 'set-cookie': galleta(req, '', 0) });
    esAdmin(req);
    const publico = ({ t: _t, ...p }) => p;
    if (r === '/api/admin/pedidos' && !post) return enviar(res, 200, { pedidos: readdirSync(PEDIDOS).filter((x) => ID.test(x) && existsSync(path.join(PEDIDOS, x, 'pedido.json'))).map(leer).sort((a, b) => b.creado.localeCompare(a.creado)).map(publico) });
    if ((k = /^\/api\/admin\/pedidos\/([^/]+)(?:\/(impresion|original|vista))?$/.exec(r))) {
      if (k[2] && !post) {
        const p = leer(k[1]), n = { impresion: 'impresion.png', vista: 'vista.jpg', original: `original.${p.original}` }[k[2]];
        return fichero(res, path.join(carpeta(p.id), n), { 'cache-control': 'private, no-store', ...(k[2] === 'vista' ? {} : { 'content-disposition': `attachment; filename="${p.id}-${p.modelo}-${n}"` }) });
      }
      if (!k[2] && post) {
        const c = await json(req), p = leer(k[1]);
        if (c.estado !== undefined) { if (!ESTADOS.includes(c.estado)) throw new Fallo(400, 'Estado no válido.'); p.estado = c.estado; }
        if (c.pagado !== undefined) p.pagado = c.pagado === true;
        guardar(p);
        return enviar(res, 200, publico(p));
      }
    }
  }
  if (r.startsWith('/api/') || post) throw new Fallo(404, 'No encontrado');
  const f = path.join(DIST, r === '/' ? 'index.html' : r === '/admin' ? 'admin.html' : path.normalize(decodeURIComponent(r)));
  if (!f.startsWith(DIST + path.sep)) throw new Fallo(404, 'No encontrado');
  return fichero(res, f, { 'cache-control': r.startsWith('/fuentes/') ? 'public, max-age=31536000' : 'no-cache' });
}

export const servidor = http.createServer((req, res) => {
  atender(req, res).catch((e) => {
    const estado = e.estado || (e instanceof URIError ? 400 : 500);
    if (estado === 500) console.error(e);
    if (res.headersSent) return res.destroy();
    enviar(res, estado, { error: estado === 500 ? 'Algo falló. Inténtalo de nuevo en un momento.' : e.message }, estado === 413 ? { connection: 'close' } : {});
  });
});
if (env.NODE_ENV !== 'test') servidor.listen(env.PORT || 3000, () => console.log(`Tienda lista en el puerto ${env.PORT || 3000}. Pedidos en ${DATOS}`));
