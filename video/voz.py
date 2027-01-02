"""Locución con ElevenLabs, sincronizada por escena, y mezcla con la música del video.
Uso: python3 voz.py ID_DE_VOZ   (requiere ELEVENLABS_API_KEY, o un proxy que agregue la clave)"""
import json, os, subprocess as sp, sys, urllib.request
VOZ = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)) + "/salida/"; V = D + "voz/" + VOZ + "/"; os.makedirs(V, exist_ok=True)
# (segundo en que empieza, texto). Cada escena dura 5 s; la última, 7 s.
GUION = [(.9, "¡Juventud! Este dos mil veintisiete, ¡Dios tiene una cita contigo!"), (5.5, "¡Llega el Congreso Juventud para Cristo! Con la voz de... ¡Jacobo Reynoso!"),
  (11.0, "Y también con nosotros... ¡Wayner Rodríguez!"), (15.6, "¡Dos días para cantar, adorar, y encontrarnos con Dios!"), (20.8, "¡Música en vivo!"), (25.8, "¡Voces que levantan el corazón!"),
  (30.7, "¡Y toda una juventud, unida en un mismo lugar!"), (35.6, "Con la participación especial de... ¡la Banda Casa de David!"),
  (40.3, "Siete y ocho de marzo: a la una de la tarde, ¡y a las seis de la tarde!"), (45.4, "Te esperamos en Pamochén, Santa Lucía La Reforma. ¡No te lo puedes perder!")]
dur = lambda f: float(sp.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
ent, fil = [], []
for i, (t, txt) in enumerate(GUION):
    mp3, wav = f"{V}{i}.mp3", f"{V}{i}.wav"
    if not os.path.exists(mp3):
        q = {"text": txt, "model_id": "eleven_multilingual_v2", "seed": int(os.environ.get("SEMILLA", 27)), "previous_text": " ".join(x[1] for x in GUION[max(0, i - 2):i]), "next_text": " ".join(x[1] for x in GUION[i + 1:i + 2]),
             "voice_settings": {"stability": .35, "similarity_boost": .8, "style": .4, "use_speaker_boost": True}}
        r = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOZ}?output_format=mp3_44100_128", json.dumps(q).encode(), {"content-type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")})
        try: b = urllib.request.urlopen(r, timeout=60).read()
        except urllib.error.HTTPError as e: sys.exit(f"ElevenLabs {e.code}: {e.read().decode()[:400]}")
        open(mp3, "wb").write(b)
    sil = "silenceremove=start_periods=1:start_threshold=-45dB"
    sp.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", f"{sil},areverse,{sil},areverse", "-ar", "44100", "-ac", "1", wav], check=True)
    d = dur(wav); tope = (GUION[i + 1][0] if i < 9 else 51.3) - .2 - t; v = max(1, d / tope); print(f"{i}: {t:5.2f}s dura {d:.2f} (cabe {tope:.2f})" + (f"  acelera x{v:.2f}" if v > 1 else ""))
    ent += ["-i", wav]; fil.append(f"[{i}]atempo={v:.4f},adelay={int(t * 1000)}[v{i}]")
n = len(GUION); voz, mus, mez = V + "voz.wav", D + "musica.wav", V + "mezcla.wav"
sp.run(["ffmpeg", "-v", "error", "-y", *ent, "-filter_complex", ";".join(fil) + ";" + "".join(f"[v{i}]" for i in range(n)) + f"amix={n}:normalize=0,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-2:LRA=7,aresample=44100,apad=whole_dur=52", "-t", "52", voz], check=True)
# la música baja sola mientras habla
sp.run(["ffmpeg", "-v", "error", "-y", "-i", mus, "-i", voz, "-filter_complex", "[1]aformat=channel_layouts=stereo,asplit[v][k];[0]volume=-7dB[m];[m][k]sidechaincompress=threshold=0.02:ratio=7:attack=40:release=450[d];[d][v]amix=2:normalize=0,alimiter=limit=0.9:level=0", "-t", "52", mez], check=True)
print("Mezcla:", mez)
