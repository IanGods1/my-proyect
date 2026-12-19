// Pantalla principal: buscador con sugerencias.
import { h, clear, icon, emptyState, logoMark, modelRow } from './dom.js';
import { searchModels } from '../core/search.js';
import { modelsList } from '../core/data.js';

export function HomeScreen(app) {
  const isAdmin = app.auth.role === 'ADMIN';
  let query = '';

  const input = h('input', {
    class: 'input',
    type: 'search',
    placeholder: 'Buscar modelo (ej. iPhone 13)',
    autocomplete: 'off',
    autocapitalize: 'none',
    autocorrect: 'off',
    spellcheck: 'false',
    enterkeyhint: 'search',
    'aria-label': 'Buscar modelo',
    oninput: (e) => {
      query = e.target.value;
      renderBody();
    },
    onkeydown: (e) => {
      if (e.key !== 'Enter') return;
      const first = searchModels(modelsList(app.store.data), query, 1)[0];
      if (first) {
        input.blur();
        app.router.go(`/m/${first.id}`);
      }
    },
  });
  const clearBtn = h('button', { class: 'icon-btn clear', type: 'button', 'aria-label': 'Borrar búsqueda', hidden: true, onclick: () => {
    query = '';
    input.value = '';
    renderBody();
    input.focus();
  } }, icon('close'));
  const body = h('div', { class: 'stack' });

  const stat = (value, label, ic) =>
    h('div', { class: 'stat' }, h('span', { class: 'stat-ic' }, icon(ic, 20)), h('div', { class: 'stat-v' }, value), h('div', { class: 'stat-l' }, label));

  const action = (title, sub, ic, to, primary) =>
    h(
      'button',
      { class: `action${primary ? ' primary' : ''}`, type: 'button', onclick: () => app.router.go(to) },
      h('span', { class: 'action-ic' }, icon(ic, 24)),
      h('span', { class: 'grow' }, h('span', { class: 'action-t' }, title), h('span', { class: 'action-s' }, sub)),
      h('span', { class: 'chev' }, icon('chevron')),
    );

  function renderBody() {
    clearBtn.hidden = query === '';
    const models = modelsList(app.store.data);
    if (query.trim() === '') {
      const nModels = models.length;
      const nGroups = Object.keys(app.store.data.groups).length;
      const nBrands = new Set(models.map((m) => m.brand)).size;
      clear(
        body,
        app.store.ready
          ? h('div', { class: 'stats' }, stat(nModels, 'modelos', 'phone'), stat(nGroups, 'grupos', 'layers'), stat(nBrands, 'marcas', 'grid'))
          : h('p', { class: 'muted small center' }, 'Cargando datos…'),
        h('div', { class: 'section-label' }, 'Accesos'),
        h(
          'div',
          { class: 'actions' },
          action('Lista de modelos', 'Todos los modelos por marca', 'list', '/models', true),
          isAdmin ? action('Administrar datos', 'Grupos, importar y exportar', 'edit', '/admin') : null,
          isAdmin ? action('Configuración', 'Contraseñas, nube y tema', 'settings', '/settings') : null,
        ),
        h(
          'div',
          { class: 'tip' },
          h('span', { class: 'tip-ic' }, icon('bulb', 20)),
          h('p', null, 'Escribe un modelo para ver qué otros teléfonos usan el mismo case o el mismo vidrio templado.'),
        ),
      );
      return;
    }
    const results = searchModels(models, query, 30);
    if (results.length === 0) {
      clear(
        body,
        emptyState(
          app.store.ready ? 'No se encontró ningún modelo' : 'Cargando datos…',
          app.store.ready ? (isAdmin ? 'Revisa cómo está escrito o agrégalo desde "Administrar datos".' : 'Revisa cómo está escrito.') : null,
        ),
      );
      return;
    }
    clear(
      body,
      h('div', { class: 'section-label' }, results.length === 1 ? '1 resultado' : `${results.length} resultados`),
      h('div', { class: 'card' }, results.map((m) => modelRow(m, () => app.router.go(`/m/${m.id}`)))),
    );
  }

  renderBody();
  return {
    el: h(
      'div',
      { class: 'screen' },
      h(
        'header',
        { class: 'hero' },
        h(
          'div',
          { class: 'hero-top' },
          logoMark(40),
          h('div', { class: 'appbar-title' }, h('div', { class: 'at' }, 'Guastaccesorio'), h('div', { class: 'as' }, 'Compatibilidad de cases y vidrios')),
          isAdmin ? h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Configuración', onclick: () => app.router.go('/settings') }, icon('settings')) : null,
        ),
        h('h1', { class: 'hero-title' }, '¿Qué modelo buscas?'),
        h('p', { class: 'hero-sub' }, isAdmin ? 'Sesión de administrador' : 'Busca y comparte compatibilidades al instante'),
        h('div', { class: 'search-wrap' }, icon('search'), input, clearBtn),
      ),
      h('main', { class: 'content' }, body),
    ),
    update: renderBody,
  };
}
