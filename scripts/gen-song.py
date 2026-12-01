#!/usr/bin/env python3
"""Генерация «С днём рожденья, Папуля!» тоненьким «бурундучьим» голоском.

Мелодия Happy Birthday — общественное достояние. Голос синтезируется espeak-ng
по слогам с монотонной высотой (вариант голоса с нулевым диапазоном интонации),
затем каждый слог через ffmpeg/rubberband поднимается на октаву (форманты тоже —
отсюда «бурундучий» тембр) и растягивается до длительности ноты. Аккомпанемент —
синтезированная музыкальная шкатулка. Требования: espeak-ng, ffmpeg, numpy.
Запуск: python3 scripts/gen-song.py public/audio/happy-birthday.mp3
"""
import os, subprocess, sys, tempfile, wave
import numpy as np

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else 'public/audio/happy-birthday.mp3'
VARIANT_DIR = '/usr/lib/x86_64-linux-gnu/espeak-ng-data/voices/!v'
BEAT = 0.56  # секунды на четверть (3/4, ~107 bpm)

def midi_hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)

# (слог, midi, длительность в долях)
G4, A4, B4, C5, D5, E5, F5, G5 = 67, 69, 71, 72, 74, 76, 77, 79
LYRICS = [
    ('сднём', G4, 0.75), ('рож', G4, 0.25), ('де', A4, 1), ('нья', G4, 1), ('те', C5, 1), ('бя', B4, 2),
    ('сднём', G4, 0.75), ('рож', G4, 0.25), ('де', A4, 1), ('нья', G4, 1), ('те', D5, 1), ('бя', C5, 2),
    ('сднём', G4, 0.75), ('рож', G4, 0.25), ('де', G5, 1), ('нья', E5, 1), ('па', C5, 1), ('пу', B4, 1), ('ля', A4, 2),
    ('сднём', F5, 0.75), ('рож', F5, 0.25), ('де', E5, 1), ('нья', C5, 1), ('те', D5, 1), ('бя', C5, 3),
]

def read_wav(path):
    with wave.open(path) as w:
        sr = w.getframerate(); n = w.getnframes(); ch = w.getnchannels()
        data = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
        if ch > 1:
            data = data.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        x = np.linspace(0, len(data) - 1, int(len(data) * SR / sr))
        data = np.interp(x, np.arange(len(data)), data)
    return data

def trim(a, thr=0.02):
    idx = np.where(np.abs(a) > thr)[0]
    return a[idx[0]:idx[-1] + 1] if len(idx) else a

def make_variant(name, hz):
    with open(os.path.join(VARIANT_DIR, name), 'w') as f:
        f.write(f'name {name}\ngender female\npitch {int(hz)} {int(hz)}\nintonation 0\n')

def syllable(text, midi, dur, tmp):
    # синтезируем на октаву ниже, потом поднимаем; 1.057 — поправка на занижение тона espeak
    base = midi_hz(midi) / 2 * 1.057
    vname = f'chip{midi}'
    make_variant(vname, base)
    raw = os.path.join(tmp, f'{text}_{midi}_raw.wav')
    subprocess.run(['espeak-ng', '-v', f'ru+{vname}', '-s', '130', '-w', raw, text], check=True, capture_output=True)
    a = trim(read_wav(raw))
    src_dur = len(a) / SR
    target = max(0.18, dur * BEAT * 0.92)
    cut = os.path.join(tmp, f'{text}_{midi}_cut.wav')
    write_wav(cut, a)
    shifted = os.path.join(tmp, f'{text}_{midi}_{dur}_sh.wav')
    tempo = src_dur / target
    tempo = min(max(tempo, 0.25), 4.0)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', cut, '-af',
                    f'rubberband=pitch=2:tempo={tempo:.4f}:pitchq=quality', '-ar', str(SR), '-ac', '1', shifted], check=True)
    b = read_wav(shifted)
    # мягкие края
    fade = int(0.012 * SR)
    if len(b) > 2 * fade:
        b[:fade] *= np.linspace(0, 1, fade); b[-fade:] *= np.linspace(1, 0, fade)
    return b

def write_wav(path, a):
    a = np.clip(a, -1, 1)
    with wave.open(path, 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype(np.int16).tobytes())

def bell(freq, dur, gain=0.18):
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t * 4.5)
    s = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 3) + 0.12 * np.sin(2 * np.pi * freq * 3.01 * t) * np.exp(-t * 8)
    attack = np.minimum(1, t / 0.004)
    return gain * s * env * attack

def add(buf, sig, at):
    i = int(at * SR)
    end = min(len(buf), i + len(sig))
    buf[i:end] += sig[:end - i]

def main():
    intro = 4 * BEAT
    total_beats = sum(d for _, _, d in LYRICS)
    length = intro + total_beats * BEAT + 3.5
    voice = np.zeros(int(length * SR)); music = np.zeros_like(voice)

    # Вступление: арпеджио шкатулки
    for i, n in enumerate([C5, E5, G5, 84]):
        add(music, bell(midi_hz(n + 12), 1.2, 0.12), i * BEAT * 0.5)

    chords = {0: [48, 52, 55], 1: [43, 47, 50], 2: [41, 45, 48]}  # C, G, F
    # гармония по тактам (простая): C G G C C F C G C
    bar_chords = [0, 1, 1, 0, 0, 2, 0, 1, 0]
    t = intro
    with tempfile.TemporaryDirectory() as tmp:
        for text, midi, dur in LYRICS:
            add(voice, syllable(text, midi, dur, tmp), t)
            add(music, bell(midi_hz(midi + 12), max(0.6, dur * BEAT * 1.3), 0.07), t)
            t += dur * BEAT
        # «Ура!» в конце
        add(voice, syllable('ура', 84, 1.6, tmp), t + 0.15)
    # аккомпанемент: аккорд на каждую сильную долю
    bar = 3 * BEAT
    start = intro + 1 * BEAT  # первый полный такт после затакта
    for bi, ci in enumerate(bar_chords):
        for n in chords[ci]:
            add(music, bell(midi_hz(n + 12), bar * 1.1, 0.045), start + bi * bar)
    for n in [72, 76, 79, 84, 88]:
        add(music, bell(midi_hz(n + 12), 2.5, 0.07), t + 0.1 + (n - 72) * 0.015)

    mix = voice * 0.9 + music
    mix /= max(1e-6, np.max(np.abs(mix))) / 0.92
    wav = OUT.replace('.mp3', '.wav')
    write_wav(wav, mix)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '96k', OUT], check=True)
    os.remove(wav)
    print('OK', OUT, f'{length:.1f}s')

if __name__ == '__main__':
    main()
