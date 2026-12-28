// Catálogo de modelos. Para agregar uno: copia una línea y cambia los datos.
// [marca, nombre, ancho, alto, grosor, radio de esquina, cámara, otros nombres para el buscador]
// Medidas en milímetros. La posición de la cámara es aproximada y sirve para la vista previa:
// antes de imprimir un modelo por primera vez, compárala con el case en blanco real.
const L = [
  ['Apple', 'iPhone 18 Pro Max', 78, 163.4, 8.75, 14, 'meseta', 'ip18promax'],
  ['Apple', 'iPhone 18 Pro', 71.9, 150, 8.75, 14, 'meseta', 'ip18pro'],
  ['Apple', 'iPhone 17 Pro Max', 78, 163.4, 8.75, 14, 'meseta', 'ip17promax'],
  ['Apple', 'iPhone 17 Pro', 71.9, 150, 8.75, 14, 'meseta', 'ip17pro'],
  ['Apple', 'iPhone 17', 71.5, 149.6, 7.95, 13, 'pildora2', 'ip17'],
  ['Apple', 'iPhone Air', 74.7, 156.2, 5.64, 13, 'barra', 'iphone 17 air ip17air'],
  ['Apple', 'iPhone 17e', 71.5, 146.7, 7.8, 12, 'una', 'ip17e'],
  ['Apple', 'iPhone 16 Pro Max', 77.6, 163, 8.25, 13, 'cuadro3', 'ip16promax'],
  ['Apple', 'iPhone 16 Pro', 71.5, 149.6, 8.25, 13, 'cuadro3', 'ip16pro'],
  ['Apple', 'iPhone 16 Plus', 77.8, 160.9, 7.8, 12, 'pildora2', 'ip16plus'],
  ['Apple', 'iPhone 16', 71.6, 147.6, 7.8, 12, 'pildora2', 'ip16'],
  ['Apple', 'iPhone 16e', 71.5, 146.7, 7.8, 12, 'una', 'ip16e'],
  ['Apple', 'iPhone 15 Pro Max', 76.7, 159.9, 8.25, 12, 'cuadro3', 'ip15promax'],
  ['Apple', 'iPhone 15 Pro', 70.6, 146.6, 8.25, 12, 'cuadro3', 'ip15pro'],
  ['Apple', 'iPhone 15 Plus', 77.8, 160.9, 7.8, 12, 'cuadro2', 'ip15plus'],
  ['Apple', 'iPhone 15', 71.6, 147.6, 7.8, 12, 'cuadro2', 'ip15'],

  ['Samsung', 'Galaxy S26 Ultra', 78.1, 163.6, 7.9, 9, 'ultraIsla', 's26u'],
  ['Samsung', 'Galaxy S26+', 75.8, 158.4, 7.3, 11, 'pildora3', 's26 plus'],
  ['Samsung', 'Galaxy S26', 71.7, 149.6, 7.2, 11, 'pildora3', ''],
  ['Samsung', 'Galaxy S25 Ultra', 77.6, 162.8, 8.2, 7, 'ultra', 's25u'],
  ['Samsung', 'Galaxy S25+', 75.8, 158.4, 7.3, 10, 'lentes3', 's25 plus'],
  ['Samsung', 'Galaxy S25', 70.5, 146.9, 7.2, 10, 'lentes3', ''],
  ['Samsung', 'Galaxy S25 Edge', 75.6, 158.2, 5.8, 10, 'pildora2', ''],
  ['Samsung', 'Galaxy S25 FE', 76.6, 161.3, 7.4, 10, 'lentes3', ''],
  ['Samsung', 'Galaxy S24 Ultra', 79, 162.3, 8.6, 3.5, 'ultra', 's24u'],
  ['Samsung', 'Galaxy S24', 70.6, 147, 7.6, 10, 'lentes3', ''],
  ['Samsung', 'Galaxy A57', 76.8, 161.5, 6.9, 10, 'pildora3', ''],
  ['Samsung', 'Galaxy A56', 77.5, 162.2, 7.4, 10, 'pildora3', ''],
  ['Samsung', 'Galaxy A37', 78.2, 162.9, 7.4, 10, 'pildora3', ''],
  ['Samsung', 'Galaxy A36', 78.2, 162.9, 7.4, 10, 'pildora3', ''],
  ['Samsung', 'Galaxy A26', 77.5, 164, 7.7, 10, 'pildora3', ''],
  ['Samsung', 'Galaxy A17', 77.9, 164.4, 7.5, 9, 'pildora3', ''],
  ['Samsung', 'Galaxy A16', 77.9, 164.4, 7.9, 9, 'lentes3', ''],

  ['Xiaomi', 'Redmi Note 14 Pro 5G', 74.4, 162.3, 8.4, 9, 'centro4', ''],
  ['Xiaomi', 'Redmi Note 14', 76.6, 163.3, 8.2, 9, 'cuadro4', ''],
  ['Xiaomi', 'Xiaomi 15', 71.2, 152.3, 8.1, 11, 'cuadro4', 'mi 15'],

  ['Motorola', 'Edge 60 Pro', 73.1, 160.7, 8.2, 10, 'cuadro4', 'moto edge 60 pro'],
  ['Motorola', 'Edge 60', 73.1, 161.2, 7.9, 10, 'cuadro4', 'moto edge 60'],
  ['Motorola', 'Moto G86', 74.7, 161.2, 7.8, 9, 'cuadro4', 'g86'],
  ['Motorola', 'Moto G56', 76.3, 165.8, 8.4, 9, 'cuadro4', 'g56'],
];

const caja = (x, y, w, h, r) => ({ x, y, w, h, r });
const circ = (x, y, r) => caja(x - r, y - r, 2 * r, 2 * r, r);

// Vista desde atrás: x crece a la derecha, y hacia abajo, desde la esquina superior izquierda.
// mod = parte elevada del teléfono; lentes y luces = [x, y, radio]; corte = hueco en el case.
const CAMARAS = {
  meseta: (w) => { const k = w / 71.9; return {
    mod: [caja(3.6, 3.6, w - 7.2, 38 * k, 13)], luces: [[w - 12.5, 12, 3.2], [w - 12.5, 33 * k, 2.8]],
    lentes: [[14.5, 13.8, 7.6 * k], [14.5, 31.8 * k, 7.6 * k], [31.5 * k, 22.6 * k, 7.6 * k]] }; },
  barra: (w) => ({ mod: [caja(3.6, 3.6, w - 7.2, 21, 10.4)], lentes: [[14.6, 14.1, 8]], luces: [[w - 14, 14.1, 3]] }),
  cuadro3: () => ({ mod: [caja(4, 4, 37.5, 38.5, 10.5)], luces: [[33.5, 10.8, 2.8], [33.5, 35.4, 2.8]],
    lentes: [[13.8, 13.6, 7.6], [13.8, 32.6, 7.6], [30.6, 23.1, 7.6]] }),
  cuadro2: () => ({ mod: [caja(4.4, 4.4, 30.5, 30.5, 9)], lentes: [[12.8, 12.8, 6.7], [26.5, 26.5, 6.7]], luces: [[26.5, 11.4, 2.6]] }),
  cuadro4: () => ({ mod: [caja(4.8, 4.8, 35, 35, 10)], luces: [],
    lentes: [[14, 14, 6.6], [30.6, 14, 6.6], [14, 30.6, 6.6], [30.6, 30.6, 5]] }),
  centro4: (w) => ({ mod: [caja(w / 2 - 19, 6, 38, 38, 13)], luces: [],
    lentes: [[w / 2 - 8.6, 16.4, 6.6], [w / 2 + 8.6, 16.4, 6.6], [w / 2 - 8.6, 33.6, 6.6], [w / 2 + 8.6, 33.6, 5]] }),
  pildora2: () => ({ mod: [caja(5, 5, 19, 36.5, 9.5)], lentes: [[14.5, 14.5, 7.4], [14.5, 32, 7.4]], luces: [[31.5, 23, 2.6]] }),
  pildora3: () => ({ mod: [caja(5.5, 6, 17, 50, 8.5)], lentes: [[14, 14.5, 6.3], [14, 31, 6.3], [14, 47.3, 5.4]], luces: [[29.5, 14.5, 2.4]] }),
  una: () => ({ mod: [], lentes: [[13.4, 13.4, 7.6]], luces: [[27, 13.4, 2.6]] }),
  lentes3: () => ({ mod: [], lentes: [[13.6, 14.4, 6.8], [13.6, 33, 6.8], [13.6, 51.6, 6.8]], luces: [[27.5, 14.4, 2.5]] }),
  ultra: () => ({ mod: [], lentes: [[13.8, 14.6, 7.4], [13.8, 34.4, 7.4], [13.8, 54.2, 7.4], [31.4, 22.6, 4.6], [31.4, 42.8, 5]], luces: [[31.4, 32.4, 2.3]] }),
  ultraIsla: () => ({ mod: [caja(5.4, 6, 18, 57, 9)], lentes: [[14.4, 15.2, 7], [14.4, 34.4, 7], [14.4, 53.6, 7], [32.4, 24.6, 4.6], [32.4, 43.6, 4.8]], luces: [[32.4, 34.2, 2.3]] }),
};

const crecer = (c, m) => caja(c.x - m, c.y - m, c.w + 2 * m, c.h + 2 * m, c.r + m);
const dentro = ([x, y], c) => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h;

export const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, ' ').trim();

export const MODELOS = L.map(([marca, nombre, w, h, d, r, tipo, alias]) => {
  const cam = CAMARAS[tipo](w, h);
  const sueltos = [...cam.lentes, ...cam.luces].filter((l) => !cam.mod.some((m) => dentro(l, m)));
  const texto = normal(`${marca} ${nombre} ${alias}`);
  return {
    id: normal(nombre).replace(/ /g, '-'), marca, nombre, w, h, d, r, cam,
    cortes: [...cam.mod.map((m) => crecer(m, 0.8)), ...sueltos.map(([x, y, q]) => circ(x, y, q + 0.9))],
    texto, junto: texto.replace(/ /g, ''),
  };
});

export const MARCAS = [...new Set(MODELOS.map((m) => m.marca))];

// "ip 17", "iphone17", "samsung s26 ultra" y "S26ULTRA" encuentran lo que deben.
export function buscar(q, marca = '') {
  const lista = marca ? MODELOS.filter((m) => m.marca === marca) : MODELOS;
  const n = normal(q);
  if (!n) return lista;
  const junto = n.replace(/ /g, '');
  const partes = n.split(' ');
  return lista.map((m) => {
    const nom = normal(m.nombre).replace(/ /g, '');
    let p = 0;
    if (nom === junto || m.texto.split(' ').includes(junto)) p = 4;
    else if (nom.startsWith(junto)) p = 3;
    else if (m.junto.includes(junto)) p = 2;
    else if (partes.every((x) => m.texto.includes(x))) p = 1;
    return { m, p };
  }).filter((x) => x.p).sort((a, b) => b.p - a.p).map((x) => x.m);
}

export const BORDE = 1.2; // pared del case
export const SANGRE = 3; // margen extra de impresión por lado
export const areaImpresion = (m) => ({ w: m.w + 2 * (BORDE + SANGRE), h: m.h + 2 * (BORDE + SANGRE) });
