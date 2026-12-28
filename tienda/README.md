# Tienda de cases personalizados

El cliente busca su modelo, sube una foto, la acomoda sobre un case blanco brillante en 3D (con o sin teléfono) y envía el pedido. En `/admin` recibes los pedidos con el archivo listo para imprimir.

**Todavía no cobra en línea.** El cliente envía el pedido sin pagar y tú coordinas el pago; en el panel lo marcas como pagado.

## Usarla

```
npm install
npm run build
ADMIN_PASSWORD=tu-clave npm start      # http://localhost:3000 y /admin
npm test
node build.mjs --previa                # vista-previa/index.html, sin servidor
```

## Lo que cambias tú

| Qué | Dónde |
|---|---|
| Precio, envío y número de WhatsApp (con 502, sin espacios) | `config.json` |
| Modelos | `src/models.js`, una línea por modelo |
| Contraseña del panel | variable `ADMIN_PASSWORD` |
| Carpeta de los pedidos | variable `DATA_DIR` (por defecto `~/tienda-cases-datos`, fuera de la app para que una actualización no los borre) |
| Dirección pública | variable `PUBLIC_URL`, por ejemplo `https://cases.midominio.com` |

El precio y el envío de `config.json` son **de ejemplo**: cámbialos antes de publicar.

## Archivo de impresión

PNG a 300 dpi del tamaño de la espalda del case más 3 mm de sobra por lado, sin el hueco de la cámara. Las medidas y la posición de las cámaras son aproximadas: **haz una prueba con el case en blanco real de cada modelo** antes de venderlo y corrige su línea en `src/models.js`.

## AR

El botón “Ver con la cámara (AR)” solo aparece en teléfonos compatibles: iPhone (Quick Look) y Android con ARCore en Chrome. Requiere https.
