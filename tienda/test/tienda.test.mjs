import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MODELOS, buscar, areaImpresion } from '../src/models.js';

const dir = mkdtempSync(path.join(os.tmpdir(), 'cases-'));
Object.assign(process.env, { NODE_ENV: 'test', DATA_DIR: dir, ADMIN_PASSWORD: 'clave-de-prueba' });
const { servidor } = await import('../server.mjs');
let base;
before(async () => { await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok)); base = `http://127.0.0.1:${servidor.address().port}`; });
after(() => { servidor.close(); servidor.closeAllConnections(); rmSync(dir, { recursive: true }); });

const m = MODELOS.find((x) => x.id === 'iphone-17');
function png(w, h) { const b = Buffer.alloc(33); Buffer.from('89504e470d0a1a0a', 'hex').copy(b); b.writeUInt32BE(13, 8); b.write('IHDR', 12); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return b; }
const a = areaImpresion(m), buena = png(Math.round(a.w * 300 / 25.4), Math.round(a.h * 300 / 25.4));
const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2]);
const DATOS = { modelo: 'iphone-17', cantidad: 2, entrega: 'envio', nombre: 'Ana Pérez', telefono: '5555 0100', direccion: 'Zona 1, Guastatoya, El Progreso', precio: 1, total: 1 };
function mandar(cambios = {}, { impresion = buena, original } = {}, ip = Math.random().toString()) {
  const f = new FormData();
  f.set('datos', JSON.stringify({ ...DATOS, ...cambios }));
  f.set('impresion', new Blob([impresion]), 'i.png'); f.set('vista', new Blob([jpg]), 'v.jpg');
  if (original) f.set('original', new Blob([original]), '../../x.html');
  return fetch(`${base}/api/pedidos`, { method: 'POST', body: f, headers: { 'x-forwarded-for': ip } });
}

test('hay 40 modelos, sin repetir y con los cortes dentro del case', () => {
  assert.equal(MODELOS.length, 40);
  assert.equal(new Set(MODELOS.map((x) => x.id)).size, 40);
  for (const x of MODELOS) for (const c of x.cortes) assert.ok(c.x > 1 && c.y > 1 && c.x + c.w < x.w - 1 && c.y + c.h < x.h / 2, x.nombre);
});
test('el buscador entiende distintas formas de escribir', () => {
  for (const [q, n] of [['iphone 17', 'iPhone 17'], ['ip17', 'iPhone 17'], ['IPHONE17 PRO MAX', 'iPhone 17 Pro Max'], ['s26ultra', 'Galaxy S26 Ultra'], ['samsung a56', 'Galaxy A56'], ['s25+', 'Galaxy S25+'], ['g86', 'Moto G86']]) assert.equal(buscar(q)[0]?.nombre, n, q);
  assert.equal(buscar('nokia 3310').length, 0);
});
test('un pedido guarda el diseño y usa el precio del servidor', async () => {
  const cfg = JSON.parse(readFileSync(new URL('../config.json', import.meta.url)));
  const r = await mandar({}, { original: jpg });
  assert.equal(r.status, 201);
  const { id, t } = await r.json();
  const p = await (await fetch(`${base}/api/pedidos/${id}?t=${t}`)).json();
  assert.equal(p.total, 2 * cfg.precio + cfg.envio);
  assert.equal(p.nombre, undefined);
  assert.equal((await fetch(`${base}/api/pedidos/${id}?t=mala`)).status, 404);
  assert.equal((await fetch(`${base}/api/pedidos/${id}/vista?t=${t}`)).status, 200);
  const imp = readFileSync(path.join(dir, 'pedidos', id, 'impresion.png'));
  assert.equal(imp.toString('latin1', 37, 41), 'pHYs');
  readFileSync(path.join(dir, 'pedidos', id, 'original.jpg'));
});
test('rechaza pedidos incompletos o archivos falsos', async () => {
  for (const [c, f] of [[{ modelo: 'x' }], [{ cantidad: 0 }], [{ cantidad: 1.5 }], [{ telefono: '12' }], [{ direccion: '' }], [{}, { impresion: png(10, 10) }], [{}, { impresion: Buffer.from('<svg>') }], [{}, { original: Buffer.from('<html>') }]])
    assert.equal((await mandar(c, f)).status, 400, JSON.stringify(c));
});
test('limita los pedidos por conexión', async () => {
  let ultimo; for (let i = 0; i < 13; i++) ultimo = await mandar({ cantidad: 0 }, {}, 'misma');
  assert.equal(ultimo.status, 429);
});
test('el panel pide contraseña y permite descargar y cambiar el estado', async () => {
  assert.equal((await fetch(`${base}/api/admin/pedidos`)).status, 401);
  assert.equal((await fetch(`${base}/api/admin/pedidos`, { headers: { cookie: 'admin=9999999999999.falsa' } })).status, 401);
  const entrar = (clave) => fetch(`${base}/api/admin/entrar`, { method: 'POST', body: JSON.stringify({ clave }) });
  assert.equal((await entrar('mala')).status, 403);
  const cookie = (await entrar('clave-de-prueba')).headers.get('set-cookie').split(';')[0];
  const { pedidos } = await (await fetch(`${base}/api/admin/pedidos`, { headers: { cookie } })).json();
  assert.equal(pedidos[0].t, undefined);
  const u = `${base}/api/admin/pedidos/${pedidos[0].id}`;
  assert.match((await fetch(`${u}/impresion`, { headers: { cookie } })).headers.get('content-disposition'), /iphone-17/);
  const q = await (await fetch(u, { method: 'POST', headers: { cookie }, body: JSON.stringify({ estado: 'imprimiendo', pagado: true }) })).json();
  assert.deepEqual([q.estado, q.pagado], ['imprimiendo', true]);
  assert.equal((await fetch(u, { method: 'POST', body: '{}' })).status, 401);
});
test('no deja leer archivos fuera de la web', async () => {
  for (const r of ['/..%2fserver.mjs', '/%2e%2e/config.json', '/package.json']) assert.equal((await fetch(base + r)).status, 404, r);
});
