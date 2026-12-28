import './fuentes.css';
import './admin.css';

const $ = (id) => document.getElementById(id);
const ESTADOS = ['nuevo', 'imprimiendo', 'enviado', 'listo', 'entregado', 'cancelado'];
let filtro = 'activos', pedidos = [];

async function api(ruta, op = {}) {
  const r = await fetch(`/api/admin/${ruta}`, { ...op, headers: op.body ? { 'content-type': 'application/json' } : {} });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && ruta !== 'entrar') { pantalla(false); throw new Error('Entra de nuevo'); }
  if (!r.ok) throw new Error(j.error || 'No se pudo');
  return j;
}
function pantalla(dentro) { $('entrar').hidden = dentro; $('lista').hidden = $('salir').hidden = !dentro; }
function el(tag, texto, props = {}) { const e = document.createElement(tag); if (texto != null) e.textContent = texto; Object.assign(e, props); return e; }

function pintar() {
  $('filtros').replaceChildren(...['activos', ...ESTADOS, 'todos'].map((f) => { const b = el('button', f[0].toUpperCase() + f.slice(1), { type: 'button', onclick: () => { filtro = f; pintar(); } }); b.setAttribute('aria-pressed', f === filtro); return b; }));
  const ver = pedidos.filter((p) => filtro === 'todos' || (filtro === 'activos' ? !['entregado', 'cancelado'].includes(p.estado) : p.estado === filtro));
  $('vacio').hidden = ver.length > 0;
  $('pedidos').replaceChildren(...ver.map((p) => {
    const a = el('article'), d = el('div'), arch = (n) => `/api/admin/pedidos/${p.id}/${n}`;
    d.append(el('h2', `${p.modeloNombre} × ${p.cantidad}`),
      el('p', `${p.id}, ${new Date(p.creado).toLocaleString('es-GT', { dateStyle: 'medium', timeStyle: 'short' })}`),
      el('span', `${p.pagado ? 'Pagado' : 'Sin pagar'}: Q${p.total}`, { className: p.pagado ? 'pago si' : 'pago' }),
      el('p', `${p.nombre}, ${p.telefono}`), el('p', p.entrega === 'envio' ? `Enviar a: ${p.direccion}` : 'Lo recoge en la tienda'));
    if (p.notas) d.append(el('p', `Nota: ${p.notas}`));
    const acc = el('div', null, { className: 'acc' });
    acc.append(el('a', 'Descargar para imprimir', { className: 'b p', href: arch('impresion') }));
    if (p.original) acc.append(el('a', 'Foto original', { className: 'b', href: arch('original') }));
    const num = p.telefono.replace(/\D/g, '');
    acc.append(el('a', 'WhatsApp', { className: 'b', href: `https://wa.me/${num.length === 8 ? `502${num}` : num}`, target: '_blank', rel: 'noopener' }));
    const s = el('select', null, { onchange: () => cambiar(p, { estado: s.value }) }); s.setAttribute('aria-label', 'Estado');
    s.append(...ESTADOS.map((e) => el('option', e, { value: e }))); s.value = p.estado;
    acc.append(s);
    acc.append(el('button', p.pagado ? 'Quitar pagado' : 'Marcar pagado', { type: 'button', onclick: () => cambiar(p, { pagado: !p.pagado }) }));
    d.append(acc, el('p', `Tamaño de impresión: ${p.impresion.w} × ${p.impresion.h} mm (incluye 3 mm de sobra por lado)`));
    a.append(el('img', null, { src: arch('vista'), alt: 'Vista del case', loading: 'lazy' }), d);
    return a;
  }));
}
async function cambiar(p, c) { try { Object.assign(p, await api(`pedidos/${p.id}`, { method: 'POST', body: JSON.stringify(c) })); } catch (e) { alert(e.message); } pintar(); }
async function cargar() { pedidos = (await api('pedidos')).pedidos; pantalla(true); pintar(); }

$('entrar').addEventListener('submit', async (e) => {
  e.preventDefault(); $('aviso').textContent = '';
  try { await api('entrar', { method: 'POST', body: JSON.stringify({ clave: $('clave').value }) }); $('clave').value = ''; await cargar(); } catch (x) { $('aviso').textContent = x.message; }
});
$('salir').addEventListener('click', async () => { await api('salir', { method: 'POST', body: '{}' }); pantalla(false); });
cargar().catch(() => pantalla(false));
setInterval(() => { if (!$('lista').hidden && document.activeElement?.tagName !== 'SELECT') cargar().catch(() => {}); }, 60000);
