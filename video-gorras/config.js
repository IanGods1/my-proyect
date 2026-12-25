// Edita estos textos y vuelve a ejecutar: node render.js
window.CFG = {
  negocio: "",      // nombre de la tienda (vacío = no se muestra)
  contacto: "",     // WhatsApp, dirección o @usuario (vacío = no se muestra)
  cierre: ["PIDE", "LA TUYA"],
  detalle: "Pregunta por tu modelo",
  // c = archivo, bg = fondo, ink = color de letra, zoom = punto del acercamiento
  gorras: [
    { c: 14, n: "NY ESPINAS",     d: "Cruces y espinas plateadas", bg: "#d3d7dc", ink: "#c4161c", zoom: [.47,.43] },
    { c: 13, n: "NY SAMURÁI",     d: "Flores de cerezo bordadas",  bg: "#e8435a", ink: "#ffffff" },
    { c: 2,  n: "77",             d: "Números con brillo",         bg: "#f5b11a", ink: "#111111", zoom: [.53,.4] },
    { c: 9,  n: "MANSORY",        d: "Bordado azul degradado",     bg: "#1f9fe0", ink: "#ffffff" },
    { c: 3,  n: "TRES CRUCES",    d: "Pedrería tono oro rosa",       bg: "#e0805c", ink: "#ffffff", zoom: [.49,.38] },
    { c: 6,  n: "STAR",           d: "Estrellas turquesa",         bg: "#1fc4b6", ink: "#ffffff" },
    { c: 8,  n: "RICO MUERTO",    d: "Letras amarillas bordadas",  bg: "#ffd60a", ink: "#c4161c" },
    { c: 12, n: "SANTA MUERTE",   d: "Figura en relieve",          bg: "#2a5fe0", ink: "#ffffff", zoom: [.42,.42] },
    { c: 1,  n: "SAKURA",         d: "Flores blancas bordadas",    bg: "#f59abb", ink: "#a80f45" },
    { c: 4,  n: "CRUCES DORADAS", d: "Pedrería dorada",            bg: "#f2c230", ink: "#111111" },
    { c: 5,  n: "MANSORY",        d: "Escudo metálico",            bg: "#d3222a", ink: "#ffffff" },
    { c: 10, n: "MAJIN BUU",      d: "Personajes bordados",        bg: "#ff7fb2", ink: "#ffffff" },
    { c: 11, n: "SHIPPUDEN",      d: "Personajes bordados",        bg: "#ff7a1a", ink: "#ffffff" },
    { c: 7,  n: "INRI",           d: "Cruz metálica y espinas",    bg: "#ead68a", ink: "#c4161c", zoom: [.38,.4] },
  ],
};
