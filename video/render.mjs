// Uso: node render.mjs [salida.mp4]        → video completo con música
//      node render.mjs --prueba 1.5,8,23   → fotogramas sueltos en salida/
import { createServer } from "node:http"; import { readFile, mkdir, writeFile } from "node:fs/promises"; import { spawn, spawnSync } from "node:child_process"; import { once } from "node:events";
import path from "node:path"; import os from "node:os"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const dir = path.dirname(fileURLToPath(import.meta.url)), sal = path.join(dir, "salida"), FPS = 30; await mkdir(sal, { recursive: true });
const tipos = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };
const srv = createServer(async (q, r) => { try { const f = path.join(dir, path.normalize(decodeURIComponent(q.url == "/" ? "/index.html" : q.url))); const d = await readFile(f); r.writeHead(200, { "content-type": tipos[path.extname(f)] || "application/octet-stream" }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(0, "127.0.0.1"); await once(srv, "listening");
const nav = await chromium.launch(); const abrir = async () => { const p = await nav.newPage(); p.on("pageerror", e => console.error("ERROR:", e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.evaluate(() => window.listo); return p; };
const foto = (p, t) => p.evaluate(t => { render(t); return document.getElementById("c").toDataURL("image/jpeg", .95).slice(23); }, t).then(s => Buffer.from(s, "base64"));
if (process.argv[2] == "--prueba") { const p = await abrir(); for (const t of process.argv[3].split(",").map(Number)) await writeFile(path.join(sal, `t${t.toFixed(2).padStart(5, "0")}.jpg`), await foto(p, t)); }
else {
  const out = path.resolve(process.argv[2] || path.join(sal, "congreso-2027.mp4")), wav = path.join(sal, "musica.wav"); if (spawnSync("python3", [path.join(dir, "musica.py"), wav], { stdio: "inherit" }).status) process.exit(1);
  const ps = await Promise.all(Array.from({ length: Math.max(1, Math.min(4, os.cpus().length)) }, abrir)), n = Math.round(await ps[0].evaluate(() => DURACION) * FPS);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", FPS, "-c:v", "mjpeg", "-i", "-", "-i", wav, "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out].map(String), { stdio: ["pipe", "inherit", "inherit"] }), fin = once(ff, "close");
  for (let i = 0; i < n; i += ps.length) { for (const b of await Promise.all(ps.map((p, k) => i + k < n ? foto(p, (i + k) / FPS) : null))) if (b && !ff.stdin.write(b)) await once(ff.stdin, "drain"); if (i % 120 == 0) console.log(`${i}/${n}`); }
  ff.stdin.end(); const [cod] = await fin; if (cod) process.exitCode = 1; else console.log("Listo:", out);
}
await nav.close(); srv.close();
