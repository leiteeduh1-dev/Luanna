"""Gera os efeitos sonoros e a trilha de fundo do vídeo (sintetizados, sem direitos autorais).

Uso: python3 tools/gerar_sfx.py   (precisa de numpy)
Saída: public/sfx/*.wav
"""
import os, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=None, curva=4.0):
    """envelope ataque linear + decaimento exponencial"""
    x = np.arange(n) / SR
    e = np.exp(-curva * x / (n / SR))
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def passa_banda(sig, lo, hi):
    f = np.fft.rfft(sig)
    fr = np.fft.rfftfreq(len(sig), 1 / SR)
    f[(fr < lo) | (fr > hi)] = 0
    return np.fft.irfft(f, len(sig))


def salvar(nome, sig, ganho=0.9):
    sig = np.asarray(sig, dtype=np.float64)
    pico = np.max(np.abs(sig)) or 1
    sig = sig / pico * ganho
    # fade-out curtinho pra não estalar
    nf = min(len(sig), int(0.01 * SR))
    sig[-nf:] *= np.linspace(1, 0, nf)
    d = (sig * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, nome), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())


def ruido(d):
    return rng.standard_normal(int(SR * d))


# whoosh: ruído filtrado com varredura de frequência e envelope em sino
def whoosh(d=0.45, lo=300, hi=4000):
    n = int(SR * d); x = ruido(d)
    out = np.zeros(n); blocos = 24
    for i in range(blocos):
        a, b = i * n // blocos, (i + 1) * n // blocos
        c = lo + (hi - lo) * (i / blocos)
        out[a:b] = passa_banda(x, c * 0.6, c * 1.6)[a:b]
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return out * e

salvar("whoosh.wav", whoosh(), 0.7)
salvar("whoosh_curto.wav", whoosh(0.25, 800, 6000), 0.6)

# pop: senoide com queda de afinação
x = t(0.12); f = 900 * np.exp(-x * 25) + 250
salvar("pop.wav", np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.002, curva=6), 0.8)

# tick (contador)
x = t(0.04)
salvar("tick.wav", (np.sin(2 * np.pi * 2200 * x) + 0.4 * ruido(0.04)) * env(len(x), 0.001, curva=10), 0.6)

# impacto grave (boom)
x = t(1.2); f = 90 * np.exp(-x * 3) + 35
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.003, curva=4)
boom += passa_banda(ruido(1.2), 40, 400) * env(len(x), 0.002, curva=9) * 0.8
salvar("boom.wav", boom, 0.95)

# carimbo / batida seca
x = t(0.35)
salvar("carimbo.wav", np.sin(2 * np.pi * 120 * x) * env(len(x), 0.001, curva=12) + passa_banda(ruido(0.35), 200, 3000) * env(len(x), 0.001, curva=25), 0.9)

# martelo de juiz: duas batidas de madeira
def batida_madeira():
    x = t(0.25)
    s = sum(np.sin(2 * np.pi * fr * x) * a for fr, a in [(420, 1), (1150, 0.5), (2300, 0.25)])
    return s * env(len(x), 0.001, curva=18) + passa_banda(ruido(0.25), 1000, 6000) * env(len(x), 0.0005, curva=60) * 0.6
b = batida_madeira(); m = np.zeros(int(SR * 0.55)); m[:len(b)] += b; m[int(SR * 0.22):int(SR * 0.22) + len(b)] += b * 0.8
salvar("martelo.wav", m, 0.9)

# raio: estalos elétricos + trovão
d = 1.6; n = int(SR * d); x = t(d)
crepita = ruido(d) * (rng.random(n) < 0.08) * 3
zap = passa_banda(ruido(d), 1500, 9000) * env(n, 0.001, curva=7) + crepita * env(n, 0.001, curva=5)
trovao = passa_banda(ruido(d), 30, 250) * env(n, 0.02, curva=2.5) * 2.5
salvar("raio.wav", zap + trovao + boom[:n] * 0.6 if len(boom) >= n else zap + trovao, 0.95)

# subida antes do raio (riser)
d = 0.9; n = int(SR * d); x = t(d); f = 200 + 1800 * (x / d) ** 2
riser = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + passa_banda(ruido(d), 2000, 8000) * 0.5
salvar("riser.wav", riser * (x / d) ** 2, 0.6)

# caixa registradora (ka-ching)
d = 1.0; x = t(d)
sino = sum(np.sin(2 * np.pi * fr * x) * a for fr, a in [(2637, 1), (3520, 0.7), (5274, 0.35)]) * env(len(x), 0.002, curva=5)
clique = np.zeros(len(x)); c = batida_madeira()[: int(SR * 0.08)]; clique[: len(c)] = c
salvar("kaching.wav", np.concatenate([np.zeros(int(SR * 0.08)), sino])[: len(x)] + clique * 0.8, 0.8)

# alerta de notícia (3 notas subindo)
partes = []
for fr in [659, 880, 1319]:
    x = t(0.16); partes.append((np.sin(2 * np.pi * fr * x) + 0.3 * np.sin(2 * np.pi * fr * 2 * x)) * env(len(x), 0.003, curva=5))
salvar("alerta.wav", np.concatenate(partes), 0.7)

# ding (notificação / sino)
x = t(1.2)
salvar("ding.wav", sum(np.sin(2 * np.pi * fr * x) * a for fr, a in [(1568, 1), (2349, 0.5), (3136, 0.25)]) * env(len(x), 0.002, curva=4), 0.7)

# erro / "nada disso" (duas notas descendo)
partes = []
for fr in [440, 330]:
    x = t(0.18); partes.append(np.sign(np.sin(2 * np.pi * fr * x)) * 0.4 * env(len(x), 0.003, curva=3))
salvar("erro.wav", np.concatenate(partes), 0.45)

# trilha de fundo: pulso em lá menor, 100 bpm, discreto
bpm = 100; beat = 60 / bpm; dur = 108; n = int(SR * dur)
mix = np.zeros(n)
kx = t(0.35); kick = np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-kx * 30)) / SR) * env(len(kx), 0.002, curva=8)
hx = t(0.05); hat = passa_banda(ruido(0.05), 6000, 14000) * env(len(hx), 0.001, curva=12) * 0.35
baixo_notas = [110.0, 87.31, 130.81, 98.0]  # A2 F2 C3 G2
for i in range(int(dur / beat)):
    p = int(i * beat * SR)
    if i % 2 == 0 and p + len(kick) < n: mix[p:p + len(kick)] += kick * 0.9
    ph = int((i + 0.5) * beat * SR)
    if ph + len(hat) < n: mix[ph:ph + len(hat)] += hat
for c in range(int(dur / (beat * 4)) + 1):
    fr = baixo_notas[c % 4]
    for k in range(8):
        p = int((c * 4 + k * 0.5) * beat * SR); L = int(beat * 0.45 * SR)
        if p + L >= n: break
        xx = np.arange(L) / SR
        nota = (np.sin(2 * np.pi * fr * xx) + 0.25 * np.sin(2 * np.pi * fr * 2 * xx)) * env(L, 0.005, curva=3)
        mix[p:p + L] += nota * 0.35
# entra e sai suave
fi = int(SR * 1.0); mix[:fi] *= np.linspace(0, 1, fi); fo = int(SR * 3); mix[-fo:] *= np.linspace(1, 0, fo)
salvar("trilha.wav", mix, 0.8)
print("ok:", sorted(os.listdir(OUT)))
