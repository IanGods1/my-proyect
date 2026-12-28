import './fuentes.css';
import './app.css';
import { MODELOS, MARCAS, buscar, normal, BORDE } from './models.js';
import { nuevoDiseno, dibujar, calidad, cubre, abrirFoto, aBlob, MUESTRAS, LETRAS } from './design.js';
import { crearVisor } from './phone3d.js';

const $ = (id) => document.getElementById(id);
const todos = (s) => [...document.querySelectorAll(s)];
const Q = (n) => `Q${n.toLocaleString('es-GT', { minimumFractionDigits: n % 1 ? 2 : 0 })}`;
const marcar = (sel, clave, valor) => todos(sel).forEach((b) => b.setAttribute('aria-pressed', b.dataset[clave] === valor));
const DEMO = globalThis.VISTA_PREVIA; // solo en la vista previa sin servidor

let cfg = DEMO || { precio: 0, envio: 0, whatsapp: '' };
let modelo = MODELOS.find((m) => m.id === 'iphone-17');
let dis = nuevoDiseno(), original = null, marca = '', mueve = 'girar', paso = 'modelo';

/* ---------- vista 3D ---------- */
let visor, fotoVista = null;
try {
  visor = crearVisor($('visor'), {
    alMover(dx, dy) { const o = mueve === 'texto' ? dis.texto : dis.foto; if (!o) return; o.x += dx; o.y += dy; limitar(o); pintar(); },
    alPellizcar(k, ang) {
      if (mueve === 'texto') { dis.texto.tam = entre(dis.texto.tam * k, 4, 40); dis.texto.giro += ang; }
      else if (dis.foto) { dis.foto.zoom = entre(dis.foto.zoom * k, 0.3, 4); dis.foto.giro += ang; }
      sincronizar(); pintar();
    },
  });
} catch (e) {
  console.error(e);
  $('visor').innerHTML = '<p class="error3d">Este navegador no puede mostrar el 3D. Prueba con Chrome o Safari actualizado.</p>';
}
const entre = (v, a, b) => Math.min(b, Math.max(a, v));
const limitar = (o) => { o.x = entre(o.x, -modelo.w, modelo.w); o.y = entre(o.y, -modelo.h, modelo.h); };

let pendiente = 0;
function pintar() {
  if (!visor || pendiente) return;
  pendiente = requestAnimationFrame(() => { pendiente = 0; dibujar(visor.lienzo, modelo, dis, 7); visor.pintar(); verCalidad(); });
}
function verCalidad() {
  const f = dis.foto, n = $('calidad');
  const d = !f || f.muestra ? Infinity : calidad(modelo, f);
  if (d >= 130 && f && !cubre(modelo, f)) { n.className = 'calidad mala'; n.textContent = 'La foto no cubre todo el case: en lo que falta se verá el color de fondo.'; return; }
  if (d === Infinity) { n.textContent = ''; n.className = 'calidad'; return; }
  n.className = d < 130 ? 'calidad mala' : 'calidad';
  n.textContent = d >= 220 ? 'Calidad de impresión: muy buena' : d >= 130 ? 'Calidad de impresión: buena'
    : 'Esta foto se verá borrosa al imprimirla. Usa una más grande o reduce el tamaño.';
}

/* ---------- pasos ---------- */
function ir(p) {
  if (p === 'pedido' && paso !== 'pedido') fotoVista = visor?.foto() || null;
  paso = p;
  todos('[data-panel]').forEach((x) => { x.hidden = x.dataset.panel !== p; });
  todos('nav [data-paso]').forEach((b) => { b.toggleAttribute('aria-current', b.dataset.paso === p); b.disabled = p === 'listo'; });
  $('tienda').dataset.paso = p;
  $('panel').scrollTop = 0;
  if (matchMedia('(max-width:820px)').matches) scrollTo(0, 0);
  if (p !== 'diseno') usarModo('girar');
  if (p === 'pedido') { $('mini').src = fotoVista ? fotoVista.toDataURL('image/jpeg', 0.8) : ''; $('res-modelo').textContent = modelo.nombre; totales(); }
}
todos('[data-paso]').forEach((b) => b.addEventListener('click', () => ir(b.dataset.paso)));
$('me-gusta').addEventListener('click', () => { ir('pedido'); });

/* ---------- modelos ---------- */
const miniatura = (m) => {
  const W = m.w + 2 * BORDE, H = m.h + 2 * BORDE, b = BORDE;
  const cx = (c, f) => `<rect x="${c.x + b}" y="${c.y + b}" width="${c.w}" height="${c.h}" rx="${c.r}" fill="${f}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect width="${W}" height="${H}" rx="${m.r + b}" fill="#fff"/><path d="M${W - 5} ${m.r + 6}V${H - m.r - 6}" stroke="#e3e9f5" stroke-width="3" stroke-linecap="round"/>`
    + m.cortes.map((c) => cx(c, '#2b3a55')).join('') + m.cam.lentes.map(([x, y, r]) => `<circle cx="${x + b}" cy="${y + b}" r="${r}" fill="#0b1424" stroke="#7f8ca6" stroke-width="1.4"/>`).join('')
    + m.cam.luces.map(([x, y, r]) => `<circle cx="${x + b}" cy="${y + b}" r="${r}" fill="#fff3d0"/>`).join('') + '</svg>';
};
function listar() {
  const q = $('q').value, lista = buscar(q, marca);
  $('modelos').innerHTML = lista.map((m) => `<li><button type="button" data-id="${m.id}" aria-pressed="${m === modelo}">${miniatura(m)}<span>${m.nombre}</span></button></li>`).join('');
  $('sin-modelo').hidden = lista.length > 0;
  $('pedir-modelo').hidden = !cfg.whatsapp;
  $('pedir-modelo').href = wa(`Hola, ¿tienen case personalizado para ${q.trim().slice(0, 60)}?`);
}
const wa = (t) => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
function elegir(m) {
  modelo = m;
  $('nombre-modelo').textContent = m.nombre;
  if (visor) { visor.modelo(m); pintar(); }
  marcar('.modelos button', 'id', m.id);
}
$('marcas').innerHTML = ['', ...MARCAS].map((m) => `<button type="button" data-marca="${m}" aria-pressed="${!m}">${m || 'Todos'}</button>`).join('');
$('marcas').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; marca = b.dataset.marca; marcar('#marcas button', 'marca', marca); listar(); });
$('q').addEventListener('input', () => { if (marca) { marca = ''; marcar('#marcas button', 'marca', ''); } listar(); });
$('q').addEventListener('keydown', (e) => { const b = $('modelos').querySelector('button'); if (e.key === 'Enter' && normal($('q').value) && b) { b.click(); $('q').blur(); } });
$('modelos').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; elegir(MODELOS.find((m) => m.id === b.dataset.id)); visor?.vista('atras'); ir('diseno'); });

/* ---------- diseño ---------- */
function ponerFoto(img, archivo) {
  dis.foto = { img, w: img.width, h: img.height, x: 0, y: 0, zoom: 1, giro: 0, muestra: !archivo };
  original = archivo || null;
  $('nota-diseno').textContent = archivo ? '' : 'Diseño de ejemplo';
  $('subir-texto').textContent = archivo ? 'Cambiar la foto' : 'Subir una foto';
  sincronizar(); pintar();
}
async function recibir(a) {
  $('error-foto').hidden = true;
  if (!a) return;
  try {
    if (a.size > 25e6) throw new Error('La foto pesa más de 25 MB. Usa una más liviana.');
    if (!/^image\/(jpeg|png|webp)$/.test(a.type)) throw new Error('Ese archivo no es una foto JPG, PNG o WebP.');
    const img = await abrirFoto(a).catch(() => { throw new Error('No se pudo abrir esa foto. Prueba con otra.'); });
    ponerFoto(img, a); usarModo('foto');
  } catch (e) { $('error-foto').textContent = e.message; $('error-foto').hidden = false; }
}
$('archivo').addEventListener('change', (e) => { recibir(e.target.files[0]); e.target.value = ''; });
for (const z of [$('subir'), $('escena')]) {
  z.addEventListener('dragover', (e) => { e.preventDefault(); $('subir').classList.add('encima'); });
  z.addEventListener('dragleave', () => $('subir').classList.remove('encima'));
  z.addEventListener('drop', (e) => { e.preventDefault(); $('subir').classList.remove('encima'); if (paso !== 'listo') { ir('diseno'); recibir(e.dataTransfer.files[0]); } });
}
const hechas = Object.entries(MUESTRAS).map(([n, f]) => [n, f()]);
for (const [n, l] of [...hechas, ['Blanco', null]]) {
  const b = document.createElement('button'), c = document.createElement('canvas');
  b.type = 'button'; c.width = 120; c.height = 160;
  const x = c.getContext('2d');
  if (l) x.drawImage(l, 0, 500, 1200, 1600, 0, 0, 120, 160); else { x.fillStyle = '#fff'; x.fillRect(0, 0, 120, 160); }
  b.append(c, n);
  b.addEventListener('click', () => { if (l) ponerFoto(l); else { dis.foto = null; original = null; $('nota-diseno').textContent = ''; $('subir-texto').textContent = 'Subir una foto'; usarModo('girar'); pintar(); } });
  $('muestras').append(b);
}
function usarModo(m) {
  if ((m === 'foto' && !dis.foto) || (m === 'texto' && !dis.texto.str.trim())) m = 'girar';
  mueve = m;
  visor?.modo(m === 'girar' ? 'girar' : 'mover');
  $('ayuda').textContent = m === 'girar' ? 'Arrastra para girarlo' : `Arrastra para mover ${m === 'foto' ? 'la foto' : 'el texto'}. Con dos dedos cambias el tamaño.`;
  sincronizar();
}
todos('[data-modo]').filter((b) => b.tagName === 'BUTTON').forEach((b) => b.addEventListener('click', () => usarModo(b.dataset.modo)));
function sincronizar() {
  const t = mueve === 'texto', o = t ? dis.texto : dis.foto;
  marcar('.modos button', 'modo', mueve);
  todos('.modos button').forEach((b) => { b.disabled = (b.dataset.modo === 'foto' && !dis.foto) || (b.dataset.modo === 'texto' && !dis.texto.str.trim()); });
  $('zoom').disabled = $('giro').disabled = $('centrar').disabled = !o;
  $('zoom').min = t ? 4 : 0.3; $('zoom').max = t ? 40 : 4;
  if (o) { $('zoom').value = t ? o.tam : o.zoom; $('giro').value = ((o.giro + 540) % 360) - 180; }
  $('centrar').textContent = t ? 'Volver a centrar el texto' : 'Volver a centrar la foto';
  $('color-fondo').value = dis.fondo; $('color-texto').value = dis.texto.color;
}
$('zoom').addEventListener('input', (e) => { const v = +e.target.value; if (mueve === 'texto') dis.texto.tam = v; else if (dis.foto) dis.foto.zoom = v; pintar(); });
$('giro').addEventListener('input', (e) => { const o = mueve === 'texto' ? dis.texto : dis.foto; if (o) o.giro = +e.target.value; pintar(); });
$('centrar').addEventListener('click', () => { const t = mueve === 'texto', o = t ? dis.texto : dis.foto; if (!o) return; Object.assign(o, { x: 0, y: 0, giro: 0 }, t ? {} : { zoom: 1 }); sincronizar(); pintar(); });
$('texto').addEventListener('input', (e) => { const antes = dis.texto.str; dis.texto.str = e.target.value; if (!antes.trim() !== !dis.texto.str.trim()) usarModo(dis.texto.str.trim() ? 'texto' : 'girar'); pintar(); });
$('letras').innerHTML = LETRAS.map(([f, n], i) => `<button type="button" data-letra="${f}" aria-pressed="${!i}">${n}</button>`).join('');
todos('#letras button').forEach((b) => { b.style.fontFamily = `"${b.dataset.letra}"`; });
$('letras').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  dis.texto.letra = b.dataset.letra; marcar('#letras button', 'letra', b.dataset.letra);
  await document.fonts.load(`20px "${b.dataset.letra}"`); pintar();
});
$('color-texto').addEventListener('input', (e) => { dis.texto.color = e.target.value; pintar(); });
$('color-fondo').addEventListener('input', (e) => { dis.fondo = e.target.value; pintar(); });
$('tonos').innerHTML = [['Negro', '#23262c'], ['Blanco', '#eceef0'], ['Azul', '#3b5f95'], ['Rosado', '#f0b7c3'], ['Naranja', '#e0672b']].map(([n, c], i) => `<button type="button" data-tono="${c}" aria-label="${n}" title="${n}" aria-pressed="${!i}"></button>`).join('');
todos('#tonos button').forEach((b) => { b.style.background = b.dataset.tono; b.addEventListener('click', () => { visor?.color(b.dataset.tono); marcar('#tonos button', 'tono', b.dataset.tono); }); });

/* ---------- vistas y AR ---------- */
todos('[data-vista]').forEach((b) => b.addEventListener('click', () => { usarModo('girar'); visor?.vista(b.dataset.vista); }));
$('con-telefono').addEventListener('click', (e) => {
  const v = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.textContent = v ? 'Con teléfono puesto' : 'Solo el case'; visor?.conTelefono(v);
});
if (!DEMO) visor?.tipoAR().then((t) => {
  if (!t) return;
  const b = $('ver-ar'), rotulo = b.textContent; b.hidden = false;
  let sesion = null;
  b.addEventListener('click', async () => {
    if (sesion) return sesion.end();
    b.disabled = true;
    try {
      if (t === 'ios') {
        const a = document.createElement('a'); a.rel = 'ar'; a.append(document.createElement('img'));
        a.href = URL.createObjectURL(await visor.arIOS()); a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      } else {
        sesion = await visor.arXR(document.body);
        document.body.classList.add('en-ar'); b.textContent = 'Salir de la cámara';
        sesion.addEventListener('end', () => { sesion = null; b.textContent = rotulo; document.body.classList.remove('en-ar'); });
      }
    } catch (e) { console.error(e); $('ayuda').textContent = 'No se pudo abrir la cámara en este teléfono.'; }
    b.disabled = false;
  });
});

/* ---------- pedido ---------- */
const F = ['nombre', 'telefono', 'direccion', 'notas'];
const valor = (n) => document.querySelector(`input[name="${n}"]:checked`)?.value;
function totales() {
  const n = entre(Math.round(+$('cantidad').value) || 1, 1, 20), envio = valor('entrega') === 'envio';
  $('campo-direccion').hidden = !envio;
  const e = envio ? cfg.envio : 0;
  $('t-cases').textContent = `${n} × ${Q(cfg.precio)}`; $('t-envio').textContent = e ? Q(e) : 'Gratis';
  $('t-total').textContent = Q(n * cfg.precio + e); $('p-envio').textContent = Q(cfg.envio);
  $('comprar').textContent = 'Enviar pedido';
}
$('pedido').addEventListener('input', () => { totales(); try { sessionStorage.setItem('pedido', JSON.stringify(Object.fromEntries(F.map((k) => [k, $(k).value])))); } catch { /* sin almacenamiento */ } });
try { const g = JSON.parse(sessionStorage.getItem('pedido') || '{}'); F.forEach((k) => { if (g[k]) $(k).value = g[k]; }); } catch { /* nada guardado */ }

const fallo = (t, campo) => { const e = $('error-pedido'); e.textContent = t; e.hidden = !t; todos('#pedido [aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid')); if (campo) { $(campo).setAttribute('aria-invalid', 'true'); $(campo).focus(); } };
$('pedido').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  fallo('');
  const envio = valor('entrega') === 'envio';
  if (!dis.foto && !dis.texto.str.trim() && dis.fondo === '#ffffff') return fallo('El case está en blanco. Sube una foto o elige un diseño.');
  if ($('nombre').value.trim().length < 3) return fallo('Escribe tu nombre y apellido.', 'nombre');
  if ($('telefono').value.replace(/\D/g, '').length < 8) return fallo('Escribe un teléfono de 8 dígitos.', 'telefono');
  if (envio && $('direccion').value.trim().length < 10) return fallo('Escribe la dirección completa para el envío.', 'direccion');
  if (!$('acepto').checked) return fallo('Marca la casilla para confirmar la imagen y el modelo.', 'acepto');
  const b = $('comprar'); b.disabled = true; b.textContent = 'Enviando tu diseño…';
  try {
    const cantidad = entre(Math.round(+$('cantidad').value) || 1, 1, 20);
    const datos = { modelo: modelo.id, cantidad, entrega: envio ? 'envio' : 'tienda', texto: dis.texto.str.trim(), ...Object.fromEntries(F.map((k) => [k, $(k).value.trim()])) };
    if (!envio) datos.direccion = '';
    if (DEMO) return mostrar({ demo: true, id: 'EJEMPLO', modelo: modelo.nombre, cantidad, total: cantidad * cfg.precio + (envio ? cfg.envio : 0), pagado: false, estado: 'nuevo' }, $('mini').src);
    await document.fonts.ready;
    const grande = document.createElement('canvas');
    dibujar(grande, modelo, dis, 300 / 25.4);
    const f = new FormData();
    f.set('datos', JSON.stringify(datos));
    f.set('impresion', await aBlob(grande, 'image/png'), 'impresion.png');
    f.set('vista', await aBlob(fotoVista || grande, 'image/jpeg', 0.85), 'vista.jpg');
    if (original) f.set('original', original, 'original');
    const r = await pedir('/api/pedidos', { method: 'POST', body: f });
    history.replaceState(null, '', `?pedido=${r.id}&t=${r.t}`);
    await verPedido(r.id, r.t);
  } catch (e) { fallo(e.message); } finally { b.disabled = false; totales(); }
});
async function pedir(url, op) {
  let r;
  try { r = await fetch(url, op); } catch { throw new Error('No hay conexión. Revisa tu internet e inténtalo de nuevo.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Algo falló. Inténtalo de nuevo en un momento.');
  return j;
}

/* ---------- estado del pedido ---------- */
const ESTADOS = { nuevo: 'Recibido', imprimiendo: 'Imprimiendo tu case', enviado: 'En camino', listo: 'Listo para recoger', entregado: 'Entregado', cancelado: 'Cancelado' };
function mostrar(p, foto) {
  const d = $('listo'); d.replaceChildren();
  const pon = (tag, texto, clase) => { const e = document.createElement(tag); e.textContent = texto; if (clase) e.className = clase; d.append(e); return e; };
  if (p.demo) { pon('h2', 'Así termina el pedido'); pon('p', 'Esta es la vista previa: el pedido no se envió. En la tienda publicada, aquí te llega el diseño listo para imprimir con los datos del cliente.', 'cuenta'); }
  else { pon('h2', p.pagado ? 'Pedido pagado, ¡gracias!' : p.estado === 'cancelado' ? 'Pedido cancelado' : 'Recibimos tu pedido'); pon('p', `Pedido ${p.id}: ${ESTADOS[p.estado] || p.estado}. Guarda este enlace para ver cómo va.`); }
  const im = document.createElement('img'); im.src = foto; im.alt = `Case para ${p.modelo}`; d.append(im);
  pon('p', `${p.cantidad} × case para ${p.modelo}. Total ${Q(p.total)}`);
  if (!p.demo && !p.pagado && p.estado !== 'cancelado') pon('p', 'Te vamos a escribir para confirmar el diseño y coordinar el pago.', 'cuenta');
  if (cfg.whatsapp && !p.demo) { const a = pon('a', 'Escribirnos por WhatsApp', 'boton claro'); a.href = wa(`Hola, acabo de hacer el pedido ${p.id} (case para ${p.modelo}).`); a.target = '_blank'; a.rel = 'noopener'; }
  pon('button', 'Diseñar otro case', 'enlace').addEventListener('click', () => { if (!DEMO) history.replaceState(null, '', location.pathname); $('acepto').checked = false; ir('modelo'); });
  ir('listo');
}
async function verPedido(id, t) {
  const p = await pedir(`/api/pedidos/${encodeURIComponent(id)}?t=${encodeURIComponent(t)}`);
  const m = MODELOS.find((x) => x.nombre === p.modelo); if (m) elegir(m);
  mostrar(p, `/api/pedidos/${id}/vista?t=${t}`);
}

/* ---------- arranque ---------- */
listar(); elegir(modelo); ponerFoto(hechas[0][1]); ir('modelo');
document.fonts.ready.then(pintar);
if (!DEMO) (async () => {
  try { cfg = await pedir('/api/config'); listar(); totales(); } catch (e) { fallo(e.message); $('comprar').disabled = true; }
  const u = new URLSearchParams(location.search);
  if (u.get('pedido') && u.get('t')) verPedido(u.get('pedido'), u.get('t')).catch((e) => { $('nota-diseno').textContent = e.message; });
})();
