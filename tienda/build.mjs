// npm run build           -> dist/ (lo que sirve server.mjs)
// node build.mjs --previa -> vista-previa/index.html, una sola página sin servidor
import { build } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const previa = process.argv.includes('--previa');
const comun = { bundle: true, minify: true, format: 'esm', target: ['es2022', 'safari16'], logLevel: 'warning' };
if (previa) {
  const cfg = JSON.parse(await readFile('config.json', 'utf8'));
  const demo = { precio: cfg.precio, envio: cfg.envio, whatsapp: '' };
  const r = await build({ ...comun, entryPoints: { app: 'src/main.js' }, outdir: 'x', write: false, loader: { '.woff2': 'dataurl' }, banner: { js: `globalThis.VISTA_PREVIA=${JSON.stringify(demo)};` } });
  const de = (ext) => r.outputFiles.find((f) => f.path.endsWith(ext)).text;
  let html = await readFile('public/index.html', 'utf8');
  html = html.replace(/<link rel="icon".*\n/, '').replace(/<link rel="stylesheet".*>/, () => `<meta name="claude:search" content="Tienda para diseñar un case de teléfono: se busca el modelo, se sube una foto, se ve en 3D sobre un case blanco y se hace el pedido. Configurador de fundas personalizadas con fondo azul.">\n<style>${de('.css')}</style>`)
    .replace(/<script type="module".*<\/script>/, () => `<script type="module">${de('.js').replaceAll('</script', '<\\/script')}</script>`)
    .replace('El color impreso puede variar', 'Precios de ejemplo. El color impreso puede variar');
  await mkdir('vista-previa', { recursive: true });
  await writeFile('vista-previa/index.html', html);
} else {
  await rm('dist', { recursive: true, force: true });
  await cp('public', 'dist', { recursive: true });
  await build({ ...comun, entryPoints: { app: 'src/main.js', admin: 'src/admin.js' }, outdir: 'dist', splitting: true, loader: { '.woff2': 'file' }, assetNames: 'fuentes/[name]' });
}
