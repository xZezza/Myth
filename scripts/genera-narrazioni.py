"""Genera gli MP3 delle storie e delle schede con la voce italiana Sara.

Richiede FFmpeg, kokoro-onnx==0.6.1 e soundfile. Passare la cartella che
contiene kokoro-v1.0.int8.onnx e voices-v1.0.bin, dalla release v1.0 di
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0.
Usare --schede per le voci mitologiche e indicare gli slug degli MP3 da generare.
"""

import argparse
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
import soundfile
from kokoro_onnx import Kokoro


RADICE = Path(__file__).resolve().parents[1]
CONTENUTI = RADICE / 'src/content'
DESTINAZIONE = RADICE / 'src/assets/narrazioni'


def paragrafi_da_leggere(file):
    corpo = file.read_text(encoding='utf-8').split('---\n', 2)[2]
    racconto = re.split(r'^#{1,6}\s', corpo, maxsplit=1, flags=re.MULTILINE)[0]
    racconto = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', racconto)
    racconto = racconto.replace('*', '').replace('_', '')
    # Accenti e numeri per la voce, senza ritoccare il Markdown.
    for scritto, letto in [('Dioniso', 'Dionìso'), ('Esiodo', 'Esìodo'), ('XII', 'dodicesimo')]:
        racconto = re.sub(rf'\b{scritto}\b', letto, racconto)
    return [' '.join(testo.split()) for testo in racconto.strip().split('\n\n') if testo.strip()]


def narra(sintesi, paragrafi):
    audio = []
    for paragrafo in paragrafi:
        frasi = re.split(r'(?<=[.!?…])\s+', paragrafo)
        ultima = len(frasi) - 1
        for indice, frase in enumerate(frasi):
            velocita = 0.90 if indice in (0, ultima) else 0.96
            voce, frequenza = sintesi.create(frase, voice='if_sara', lang='it', speed=velocita)
            audio.append(voce)
            if indice == ultima:
                pausa = 0.40
            elif indice in (0, ultima - 1):
                pausa = 0.32
            else:
                pausa = 0.24
            audio.append(np.zeros(round(frequenza * pausa), dtype=voce.dtype))
    return np.concatenate(audio), frequenza


def main():
    argomenti = argparse.ArgumentParser(description=__doc__)
    argomenti.add_argument('modelli', type=Path, help='Cartella dei file Kokoro v1.0')
    argomenti.add_argument('slug', nargs='*', help='Nomi dei file Markdown senza estensione')
    argomenti.add_argument('--schede', action='store_true', help='Genera l’audio delle schede mitologiche')
    scelta = argomenti.parse_args()
    sorgente = CONTENUTI / ('schede' if scelta.schede else 'storie')
    destinazione = DESTINAZIONE / 'schede' if scelta.schede else DESTINAZIONE
    contenuti = sorted(sorgente.glob('*.md'))
    if scelta.schede:
        contenuti = [file for file in contenuti if not re.search(
            r'^genere:\s*Autori\s*$', file.read_text(encoding='utf-8').split('---\n', 2)[1], re.MULTILINE
        )]
    if scelta.slug:
        richiesti = set(scelta.slug)
        mancanti = richiesti.difference(file.stem for file in contenuti)
        if mancanti:
            argomenti.error(f'Voci non trovate in {sorgente.name}: {", ".join(sorted(mancanti))}')
        contenuti = [file for file in contenuti if file.stem in richiesti]
    sintesi = Kokoro(str(scelta.modelli / 'kokoro-v1.0.int8.onnx'), str(scelta.modelli / 'voices-v1.0.bin'))
    destinazione.mkdir(parents=True, exist_ok=True)

    with TemporaryDirectory(prefix='.', dir=destinazione) as cartella:
        wav = Path(cartella) / 'voce.wav'
        mp3 = Path(cartella) / 'voce.mp3'
        for file in contenuti:
            paragrafi = paragrafi_da_leggere(file)
            if not paragrafi:
                argomenti.error(f'Nessun testo da leggere in {file.name}')
            audio, frequenza = narra(sintesi, paragrafi)
            soundfile.write(wav, audio, frequenza)
            subprocess.run([
                'ffmpeg', '-v', 'error', '-y', '-i', str(wav),
                '-af', 'equalizer=f=250:t=o:w=1.3:g=1.7,'
                'equalizer=f=3600:t=o:w=1.6:g=-1.8,loudnorm=I=-17:TP=-1.5:LRA=8',
                '-ar', '24000',
                '-c:a', 'libmp3lame', '-b:a', '64k', str(mp3),
            ], check=True)
            mp3.replace(destinazione / f'{file.stem}.mp3')
            print(file.stem, flush=True)


if __name__ == '__main__':
    main()
