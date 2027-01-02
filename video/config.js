// Todo lo que normalmente querrás cambiar está aquí.
// foto: null dibuja la ilustración incluida. Para usar la tuya, guarda el archivo en fotos/ y escribe
//       foto: "fotos/dj.png" (PNG sin fondo: el borde blanco y el tono rojo se agregan solos).
// ajuste: posición horizontal (x) y tamaño (alto) de tu foto; su base siempre queda al pie de la pantalla.
// marco: null dibuja el concierto animado; "fotos/evento.jpg" pone tu foto dentro del marco.
window.CONFIG = {
  colores: { acento: "#ef1c2e", fondo: "#262626", claro: "#ffffff" },
  escenas: [
    { tipo: "titulo", titulo: ["CONGRESO 2027"], texto: ["Juventud para Cristo", "7 y 8 de marzo de 2027"] },
    { tipo: "artista", variante: 0, titulo: "CONGRESO 2027", dibujo: "audifonos", foto: "fotos/cantante1.png", ajuste: { x: 940, alto: 930 }, nombre: "JACOBO", apellido: "Reynoso", fecha: "7 Y 8 MARZO", hora: "1 PM Y 6 PM", lugar: ["JUVENTUD", "PARA CRISTO"] },
    { tipo: "artista", variante: 1, titulo: "JUVENTUD", dibujo: "vinilo", foto: "fotos/cantante2.png", ajuste: { x: 960, alto: 1030 }, nombre: "WAYNER", apellido: "Rodríguez", fecha: "7 Y 8 MARZO", hora: "1 PM Y 6 PM", lugar: ["JUVENTUD", "PARA CRISTO"] },
    { tipo: "collage", lado: "izq", muro: ["JUVENTUD PARA CRISTO", "CONGRESO 2027 VIVE", "JUVENTUD PARA CRISTO"], dibujo: "parlante", foto: "fotos/cantante2.png", ajuste: { x: 430, alto: 1030 }, marco: null, escenario: "alabanza", nombre: "WAYNER", apellido: "Rodríguez", textoA: ["CONGRESO", "2027"], textoB: ["7 Y 8 MARZO", "1 PM Y 6 PM"] },
    { tipo: "solista", muro: ["PARA", "CRISTO"], dibujo: "guitarra", foto: null, nombre: "MÚSICA", apellido: "En vivo", fecha: "7 Y 8 MARZO", hora: "1 PM Y 6 PM", lugar: ["CONGRESO", "2027"] },
    { tipo: "artista", variante: 2, titulo: "CONGRESO 2027", dibujo: "microfono", foto: null, nombre: "VOCES", apellido: "En vivo", fecha: "7 Y 8 MARZO", hora: "1 PM Y 6 PM", lugar: ["JUVENTUD", "PARA CRISTO"] },
    { tipo: "marco", titulo: "JUVENTUD", marco: null, escenario: "guitarrista", texto: "PAMOCHEN, SANTA LUCÍA LA REFORMA" },
    { tipo: "artista", variante: 3, tituloY: 610, titulo: "CONGRESO 2027", dibujo: "radio", foto: "fotos/grupo.png", ajuste: { x: 960, alto: 740 }, nombre: "CASA DE DAVID", apellido: "Banda", fecha: "7 Y 8 MARZO", hora: "1 PM Y 6 PM", lugar: ["JUVENTUD", "PARA CRISTO"] },
    { tipo: "collage", lado: "der", muro: ["JUVENTUD CONGRESO", "CONGRESO JUVENTUD", "JUVENTUD CONGRESO"], dibujo: "retro", foto: "fotos/cantante1.png", ajuste: { x: 1430, alto: 850 }, marco: null, escenario: "cruz", nombre: "JACOBO", apellido: "Reynoso", textoA: ["PAMOCHEN", "SANTA LUCÍA LA REFORMA"], textoB: ["7 Y 8 MARZO", "1 PM Y 6 PM"] },
    { tipo: "titulo", final: true, titulo: ["JUVENTUD", "PARA CRISTO"], texto: ["7 y 8 de marzo de 2027  |  1:00 PM y 6:00 PM", "Pamochen, Santa Lucía La Reforma"] },
  ],
};
