# Video "Congreso 2027, Juventud para Cristo"

Opener de 52 s (1920×1080, 30 fps) con estética de spray, recortes y garabatos. Las ilustraciones, el código y la música son originales; las tipografías son libres (licencia OFL, en `fuentes/`).

- **Cambiar textos, colores y fotos:** edita `config.js`.
- **Fotos:** PNG sin fondo en `fotos/`. Esa carpeta no se sube al repositorio; sin ellas hay que poner `foto: null` en `config.js` para usar la ilustración.
- **Generar el video:** `node render.mjs` → `salida/congreso-2027.mp4`. Requiere Node con Playwright, ffmpeg y Python con numpy.
- **Ver fotogramas sueltos:** `node render.mjs --prueba 1.5,8,23`.
- **Locución:** `python3 voz.py ID_DE_VOZ` genera la voz con ElevenLabs (`ELEVENLABS_API_KEY`), la sincroniza por escena y la mezcla con la música. El guion está al inicio de `voz.py`.
