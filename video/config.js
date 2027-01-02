// Todo lo que normalmente querrás cambiar está aquí.
// foto: null dibuja la ilustración incluida. Para usar la tuya, guarda el archivo en fotos/ y escribe
//       foto: "fotos/dj.png" (PNG sin fondo: el borde blanco y el tono rojo se agregan solos).
// ajuste: posición horizontal (x) y tamaño (alto) de tu foto; su base siempre queda al pie de la pantalla.
// marco: null dibuja el concierto animado; "fotos/evento.jpg" pone tu foto dentro del marco.
window.CONFIG = {
  colores: { acento: "#ef1c2e", fondo: "#262626", claro: "#ffffff" },
  escenas: [
    { tipo: "titulo", titulo: ["MUSIC PARTY"], texto: ["La mejor selección musical para una", "noche que no vas a olvidar"] },
    { tipo: "artista", variante: 0, titulo: "MUSIC PARTY", dibujo: "audifonos", foto: "fotos/cantante1.png", ajuste: { x: 940, alto: 930 }, nombre: "JACOBO", apellido: "Reynoso", fecha: "FECHA", hora: "HORA", lugar: ["NOCHE", "MUSICAL"] },
    { tipo: "artista", variante: 1, titulo: "MUSIC PARTY", dibujo: "vinilo", foto: "fotos/cantante2.png", ajuste: { x: 960, alto: 1030 }, nombre: "WAYNER", apellido: "Rodríguez", fecha: "FECHA", hora: "HORA", lugar: ["NOCHE", "MUSICAL"] },
    { tipo: "collage", lado: "izq", muro: ["LA FIESTA NO PARA", "TODA LA NOCHE EN VIVO", "SUBE EL VOLUMEN YA"], dibujo: "parlante", foto: "fotos/cantante2.png", ajuste: { x: 430, alto: 1030 }, marco: null, escenario: "dj", nombre: "WAYNER", apellido: "Rodríguez", textoA: ["NOCHE", "MUSICAL"], textoB: ["MÚSICA", "EN VIVO"] },
    { tipo: "solista", muro: ["SHOW", "PARTY"], dibujo: "guitarra", foto: null, nombre: "CUERDAS", apellido: "En vivo", fecha: "FECHA", hora: "HORA", lugar: ["SIENTE", "EL FUEGO"] },
    { tipo: "artista", variante: 2, titulo: "SHOW NIGHT", dibujo: "microfono", foto: null, nombre: "VOCES", apellido: "Invitadas", fecha: "FECHA", hora: "HORA", lugar: ["NOCHE", "MUSICAL"] },
    { tipo: "marco", titulo: "SHOW NIGHT", marco: null, escenario: "publico", texto: "MÚSICA EN VIVO" },
    { tipo: "artista", variante: 3, tituloY: 610, titulo: "MUSIC PARTY", dibujo: "radio", foto: "fotos/grupo.png", ajuste: { x: 960, alto: 740 }, nombre: "CASA DE DAVID", apellido: "Banda", fecha: "FECHA", hora: "HORA", lugar: ["GRAN NOCHE", "MUSICAL"] },
    { tipo: "collage", lado: "der", muro: ["SHOW NIGHT SHOW", "MUSIC PARTY MUSIC", "SHOW NIGHT SHOW"], dibujo: "retro", foto: "fotos/cantante1.png", ajuste: { x: 1430, alto: 850 }, marco: null, escenario: "disco", nombre: "JACOBO", apellido: "Reynoso", textoA: ["MÚSICA", "EN VIVO"], textoB: ["FECHA", "HORA"] },
    { tipo: "titulo", final: true, titulo: ["GRACIAS", "POR VENIR"], texto: ["Gracias por acompañarnos,", "nos vemos muy pronto"] },
  ],
};
