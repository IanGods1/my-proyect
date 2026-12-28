import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { areaImpresion, BORDE } from './models.js';

const rad = Math.PI / 180;
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;

function rectangulo(x, y, w, h, r, Clase = THREE.Shape) {
  r = Math.min(r, w / 2, h / 2);
  const s = new Clase();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI, false);
  return s;
}
const centrado = (w, h, r, C) => rectangulo(-w / 2, -h / 2, w, h, r, C);

// `alto` es el grosor total; `b` el redondeo del borde. La pieza queda entre z=0 y z=alto.
function pieza(forma, alto, b) {
  const g = new THREE.ExtrudeGeometry(forma, { depth: alto - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 20 });
  g.translate(0, 0, b);
  const s = toCreasedNormals(g, 0.7), p = s.attributes.position, n = s.attributes.normal;
  // Las caras planas quedan planas de verdad; si no, el brillo dibuja rayas entre los huecos.
  for (let i = 0; i < p.count; i += 3) {
    const z = p.getZ(i);
    if (Math.abs(p.getZ(i + 1) - z) + Math.abs(p.getZ(i + 2) - z) < 1e-5) for (let k = i; k < i + 3; k++) n.setXYZ(k, 0, 0, z > alto / 2 ? 1 : -1);
  }
  return s;
}

export function crearVisor(contenedor, { alMover, alPellizcar }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  const el = renderer.domElement;
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', 'Vista 3D de tu case');
  contenedor.append(el);

  const escena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  escena.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  escena.environmentIntensity = 0.75;
  const sol = new THREE.DirectionalLight('#fff', 1.5);
  sol.position.set(-120, 220, 300);
  escena.add(sol);
  const camara = new THREE.PerspectiveCamera(26, 1, 10, 3000);
  const grupo = new THREE.Group();
  escena.add(grupo);

  const lienzo = document.createElement('canvas');
  let textura = null;
  const mat = {
    diseno: new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 }),
    case: new THREE.MeshPhysicalMaterial({ color: '#fbfbfa', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }),
    cuerpo: new THREE.MeshPhysicalMaterial({ color: '#23262c', metalness: 0.35, roughness: 0.35, clearcoat: 0.5 }),
    aro: new THREE.MeshStandardMaterial({ color: '#8b9099', metalness: 0.9, roughness: 0.3 }),
    vidrio: new THREE.MeshPhysicalMaterial({ color: '#07080c', roughness: 0.08, clearcoat: 1 }),
    lente: new THREE.MeshPhysicalMaterial({ color: '#1c2c5c', roughness: 0.05, metalness: 0.4, clearcoat: 1 }),
    luz: new THREE.MeshStandardMaterial({ color: '#fff3d0', roughness: 0.4 }),
    pantalla: new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.12, clearcoat: 1, map: fondoPantalla() }),
    negro: new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.6 }),
  };

  function fondoPantalla() {
    const l = document.createElement('canvas'); l.width = 256; l.height = 512;
    const c = l.getContext('2d'), g = c.createLinearGradient(0, 0, 256, 512);
    g.addColorStop(0, '#0f2f7a'); g.addColorStop(0.5, '#3d7bd9'); g.addColorStop(1, '#ff8f7d');
    c.fillStyle = g; c.fillRect(0, 0, 256, 512);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '600 62px sans-serif'; c.fillText('9:41', 128, 130);
    const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  // UV por posición (en mm), para que el diseño quede plano sobre la espalda.
  function uvPlano(g, w, h, espejo = false) {
    const p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      uv[2 * i] = (espejo ? -p.getX(i) : p.getX(i)) / w + 0.5;
      uv[2 * i + 1] = p.getY(i) / h + 0.5;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  }

  let modelo = null, telefono = null, conTelefono = true, sale = 0;
  let giro = -0.5, inclina = 0.14, metaGiro = -0.5, metaInclina = 0.14, sucio = true, modo = 'girar', distancia = 500;

  function construir(m) {
    modelo = m;
    grupo.traverse((o) => o.geometry?.dispose());
    grupo.clear();
    const { w, h, d } = m, W = w + 2 * BORDE, H = h + 2 * BORDE, R = m.r + BORDE;
    const poner = (g, material, z, padre) => { const q = new THREE.Mesh(g, material); q.position.z = z; padre.add(q); return q; };
    const caso = new THREE.Group();
    telefono = new THREE.Group();
    grupo.add(caso, telefono);
    const at = d / 2; // plano de la espalda del teléfono

    const espalda = centrado(W, H, R);
    for (const c of m.cortes) espalda.holes.push(rectangulo(c.x - w / 2, h / 2 - c.y - c.h, c.w, c.h, c.r, THREE.Path));
    const a = areaImpresion(m);
    // La placa mide 2 mm; la mitad interior queda dentro de la pared del case.
    poner(uvPlano(pieza(espalda, 2, 0.95), a.w, a.h), mat.diseno, at - 0.55, caso);
    const pared = centrado(W, H, R);
    pared.holes.push(centrado(w - 0.3, h - 0.3, m.r, THREE.Path));
    poner(pieza(pared, d + 1.4, 0.45), mat.case, -at - 1, caso);

    // Botones: Apple tiene volumen a un lado y encendido al otro; el resto, todo del mismo lado.
    const boton = (lado, y, largo) => { const q = poner(pieza(centrado(2.6, largo, 1.3), 1.5, 0.5), mat.case, 0, caso); q.rotation.y = lado * Math.PI / 2; q.position.set(lado * (W / 2 - 0.7), h / 2 - y, 0); };
    if (m.marca === 'Apple') { boton(-1, 50, 17); boton(1, 34, 6); boton(1, 46, 10); boton(1, 59, 10); } else { boton(-1, 38, 20); boton(-1, 58, 11); }
    const puerto = poner(pieza(centrado(10.5, 3.6, 1.8), 0.4, 0.1), mat.negro, 0, caso);
    puerto.rotation.x = Math.PI / 2; puerto.position.set(0, -H / 2 - 0.02, 0);

    poner(pieza(centrado(w - 0.4, h - 0.4, m.r), d, 1.1), mat.cuerpo, -at, telefono);
    const marco = poner(pieza(centrado(w - 1.6, h - 1.6, m.r - 0.6), 0.4, 0.1), mat.vidrio, -at - 0.12, telefono);
    marco.name = 'marco';
    const pg = uvPlano(new THREE.ShapeGeometry(centrado(w - 4.6, h - 4.6, m.r - 2), 20), w - 4.6, h - 4.6);
    const pan = poner(pg, mat.pantalla, -at - 0.16, telefono);
    pan.rotation.y = Math.PI;
    if (m.marca === 'Apple') { const isla = poner(new THREE.ShapeGeometry(centrado(20, 5.6, 2.8)), mat.negro, -at - 0.2, telefono); isla.rotation.y = Math.PI; isla.position.y = h / 2 - 8.5; }
    else { const ojo = poner(new THREE.CircleGeometry(2.1, 28), mat.negro, -at - 0.2, telefono); ojo.rotation.y = Math.PI; ojo.position.y = h / 2 - 7; }

    for (const c of m.cam.mod) poner(pieza(rectangulo(c.x - w / 2, h / 2 - c.y - c.h, c.w, c.h, c.r), 2.4, 0.7), mat.cuerpo, at - 0.8, telefono);
    const base = (x, y) => (m.cam.mod.some((c) => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) ? at + 1.6 : at);
    const disco = (x, y, r, alto, material, z) => { const q = poner(new THREE.CylinderGeometry(r, r, alto, 40), material, z, telefono); q.rotation.x = Math.PI / 2; q.position.x = x - w / 2; q.position.y = h / 2 - y; };
    for (const [x, y, r] of m.cam.lentes) {
      const z = base(x, y);
      disco(x, y, r, 1.7, mat.aro, z + 0.4);
      disco(x, y, r * 0.88, 0.3, mat.vidrio, z + 1.2);
      disco(x, y, r * 0.42, 0.2, mat.lente, z + 1.32);
    }
    for (const [x, y, r] of m.cam.luces) disco(x, y, r, 0.6, mat.luz, base(x, y) + 0.1);

    telefono.visible = conTelefono;
    sale = conTelefono ? 0 : 1;
    encuadrar();
  }

  function encuadrar() {
    const { clientWidth: an, clientHeight: al } = contenedor;
    if (!an || !al || renderer.xr.isPresenting) return;
    renderer.setSize(an, al);
    camara.aspect = an / al;
    const t = Math.tan(camara.fov * rad / 2), m = modelo || { w: 78, h: 163 };
    // Deja libre la franja de los botones de arriba y de abajo.
    const arriba = an < 600 ? 62 : 48, abajo = 104, util = (al - arriba - abajo) / al;
    distancia = Math.max(m.h * 1.06 / util / (2 * t), m.w / 0.7 / (2 * t * camara.aspect)) + 10;
    camara.position.set(0, -(abajo - arriba) / 2 * mmPorPx(), distancia);
    camara.updateProjectionMatrix();
    sucio = true;
  }
  new ResizeObserver(encuadrar).observe(contenedor);

  const mmPorPx = () => 2 * distancia * Math.tan(camara.fov * rad / 2) / contenedor.clientHeight;

  function cuadro() {
    const k = calma ? 1 : 0.14, dg = metaGiro - giro, di = metaInclina - inclina, ds = (conTelefono ? 0 : 1) - sale;
    if (Math.abs(dg) + Math.abs(di) + Math.abs(ds) > 0.0005) { giro += dg * k; inclina += di * k; sale += ds * k * 0.7; sucio = true; }
    if (!sucio || !modelo) return;
    sucio = false;
    grupo.rotation.set(inclina, giro, 0);
    telefono.visible = sale < 0.97;
    telefono.position.set(0, sale * modelo.h * 1.25, -Math.min(1, sale * 6) * (modelo.d + 6));
    renderer.render(escena, camara);
  }
  renderer.setAnimationLoop(cuadro);

  // Dedos y ratón: girar el case, o mover / agrandar / rotar el diseño.
  const dedos = new Map();
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); });
  const suelta = (e) => dedos.delete(e.pointerId);
  el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
  el.addEventListener('pointermove', (e) => {
    const antes = dedos.get(e.pointerId);
    if (!antes) return;
    const dx = e.clientX - antes[0], dy = e.clientY - antes[1];
    if (modo === 'girar') {
      metaGiro += dx * 0.011;
      metaInclina = Math.max(-1.1, Math.min(1.1, metaInclina + dy * 0.008));
    } else if (dedos.size === 1) alMover(dx * mmPorPx(), dy * mmPorPx());
    else if (dedos.size === 2) {
      const otro = [...dedos].find(([id]) => id !== e.pointerId)[1];
      const v = (p) => [p[0] - otro[0], p[1] - otro[1]], a = v(antes), b = v([e.clientX, e.clientY]);
      let ang = (Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])) / rad;
      if (ang > 180) ang -= 360; if (ang < -180) ang += 360;
      alPellizcar(Math.hypot(...b) / (Math.hypot(...a) || 1), ang);
    }
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
  });
  el.addEventListener('wheel', (e) => { if (modo === 'mover') { e.preventDefault(); alPellizcar(Math.exp(-e.deltaY * 0.0012), 0); } }, { passive: false });

  const VISTAS = { atras: [-0.5, 0.14], recto: [0, 0], lado: [-1.35, 0.06], frente: [Math.PI - 0.45, 0.1] };
  const api = {
    lienzo,
    modelo: (m) => { construir(m); if (!calma) giro = metaGiro - 1.6; },
    pintar() {
      // El tamaño del lienzo cambia con el modelo, así que la textura se crea de nuevo cuando hace falta.
      if (!textura || textura.userData.t !== `${lienzo.width}x${lienzo.height}`) {
        textura?.dispose();
        textura = new THREE.CanvasTexture(lienzo);
        textura.colorSpace = THREE.SRGBColorSpace;
        textura.anisotropy = renderer.capabilities.getMaxAnisotropy();
        textura.userData.t = `${lienzo.width}x${lienzo.height}`;
        mat.diseno.map = textura; mat.diseno.needsUpdate = true;
      }
      textura.needsUpdate = true; sucio = true;
    },
    vista(v) {
      const [g, i] = VISTAS[v], vuelta = 2 * Math.PI;
      metaGiro = g + Math.round((metaGiro - g) / vuelta) * vuelta; metaInclina = i;
    },
    modo(n) { modo = n; el.dataset.modo = n;
      // Al acomodar la foto se baja el brillo para ver los colores reales.
      mat.diseno.clearcoat = n === 'mover' ? 0.15 : 1; mat.diseno.roughness = n === 'mover' ? 0.75 : 0.32; sucio = true;
      if (n === 'mover') api.vista('recto'); },
    conTelefono(v) { conTelefono = v; sucio = true; },
    color(c) { mat.cuerpo.color.set(c); sucio = true; },
    // Foto de la vista previa que acompaña al pedido.
    foto() {
      const g = grupo.rotation.clone(), p = telefono.position.clone(), v = telefono.visible;
      grupo.rotation.set(0.1, -0.42, 0); telefono.position.set(0, 0, 0); telefono.visible = true;
      const antes = camara.position.clone();
      camara.position.set(0, 0, modelo.h / 0.82 / (2 * Math.tan(camara.fov * rad / 2)) + 10);
      renderer.render(escena, camara);
      camara.position.copy(antes);
      const l = document.createElement('canvas'); l.width = 700; l.height = 1000;
      const c = l.getContext('2d'), k = Math.min(700 / el.width, 1000 / el.height), kk = Math.max(k, 1000 / el.height);
      c.fillStyle = '#2f6fe0'; c.fillRect(0, 0, 700, 1000);
      c.drawImage(el, (700 - el.width * kk) / 2, (1000 - el.height * kk) / 2, el.width * kk, el.height * kk);
      grupo.rotation.copy(g); telefono.position.copy(p); telefono.visible = v; sucio = true;
      return l;
    },

    async tipoAR() {
      if (document.createElement('a').relList?.supports?.('ar')) return 'ios';
      try { if (await navigator.xr?.isSessionSupported('immersive-ar')) return 'xr'; } catch { /* sin permiso */ }
      return null;
    },
    async arIOS() {
      const { USDZExporter } = await import('three/addons/exporters/USDZExporter.js');
      const copia = grupo.clone(true), raiz = new THREE.Scene();
      copia.rotation.set(0, 0, 0); copia.scale.setScalar(0.001); copia.position.y = (modelo.h / 2 + BORDE) * 0.001;
      copia.children[1].position.set(0, 0, 0); copia.children[1].visible = conTelefono;
      if (!conTelefono) copia.remove(copia.children[1]);
      raiz.add(copia); raiz.updateMatrixWorld(true);
      return new Blob([await new USDZExporter().parseAsync(raiz)], { type: 'model/vnd.usdz+zip' });
    },
    async arXR(capa) {
      const sesion = await navigator.xr.requestSession('immersive-ar', { optionalFeatures: ['dom-overlay'], domOverlay: { root: capa } });
      renderer.xr.enabled = true;
      renderer.xr.setReferenceSpaceType('local');
      await renderer.xr.setSession(sesion);
      const mundo = new THREE.Group(); mundo.scale.setScalar(0.001);
      escena.add(mundo); mundo.add(grupo);
      camara.near = 0.02; camara.far = 20; camara.updateProjectionMatrix();
      let puesto = false;
      const colocar = () => { // medio metro delante de donde mira la cámara
        const cx = renderer.xr.getCamera(), p = new THREE.Vector3(), v = new THREE.Vector3();
        cx.getWorldPosition(p); cx.getWorldDirection(v);
        mundo.position.copy(p).addScaledVector(v, 0.45); mundo.lookAt(p.x, mundo.position.y, p.z); puesto = true;
      };
      sesion.addEventListener('select', colocar);
      let n = 0;
      renderer.setAnimationLoop(() => { renderer.render(escena, camara); if (!puesto && ++n > 5) colocar(); });
      sesion.addEventListener('end', () => {
        renderer.xr.enabled = false; escena.add(grupo); escena.remove(mundo);
        camara.near = 10; camara.far = 3000; camara.rotation.set(0, 0, 0);
        renderer.setAnimationLoop(cuadro); encuadrar();
      });
      return sesion;
    },
  };
  return api;
}
