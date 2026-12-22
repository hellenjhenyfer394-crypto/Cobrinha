import {MELODIAS, MENU_MELODY} from './constants';
import type {BossType, ScaleName} from './types';

export class GameAudio {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private noteIdx = 0;
  private lastAlertTime = 0;

  public enabled: boolean;
  public volume: number;

  constructor(enabled: boolean, volume: number) {
    this.enabled = enabled;
    this.volume = volume;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public resetMusic(): void {
    this.noteIdx = 0;
  }

  private menuBeat = 0;

  public startMusic(
    isPlaying: () => boolean,
    getScale: () => ScaleName,
    isBossActive?: () => boolean,
    isMenuActive?: () => boolean,
  ): void {
    if (this.musicTimer !== null) return;
    this.musicTimer = window.setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      if (isPlaying()) {
        const boss = isBossActive ? isBossActive() : false;
        const melody = MELODIAS[getScale()] || MELODIAS.maior;
        const freq = melody[this.noteIdx % melody.length];

        if (boss) {
          // Tense boss-fight music variation: sharper pulse, urgent low heartbeat & minor tension
          const tenseFreq = this.noteIdx % 2 === 1 ? freq * 0.944 : freq;
          this.beep(tenseFreq, 0.14, 'triangle', 0.055);
          if (this.noteIdx % 2 === 0) {
            this.beep(Math.max(55, freq / 2.5), 0.16, 'sine', 0.075);
          }
          if (this.noteIdx % 4 === 0) {
            this.beep(78, 0.18, 'sawtooth', 0.035);
          }
        } else {
          // Exact original gameplay music
          this.beep(freq, 0.18, 'triangle', 0.05);
          if (this.noteIdx % 4 === 0) {
            this.beep(freq / 2, 0.3, 'sine', 0.05);
          }
        }
        this.noteIdx++;
      } else if (isMenuActive ? isMenuActive() : true) {
        // Gentle, atmospheric menu music (plays every 2nd beat ~440ms for a calm chill tempo)
        if (this.menuBeat % 2 === 0) {
          const step = Math.floor(this.menuBeat / 2);
          const freq = MENU_MELODY[step % MENU_MELODY.length];
          this.beep(freq, 0.42, 'sine', 0.036);
          if (step % 3 === 0) {
            this.beep(freq / 2, 0.58, 'triangle', 0.028);
          }
        }
        this.menuBeat++;
      }
    }, 220);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public beep(
    freq: number,
    dur: number,
    type: OscillatorType = 'square',
    vol = 0.08,
    delay = 0,
  ): void {
    if (!this.ctx || !this.enabled || this.volume <= 0.001) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(Math.max(0.0001, vol * this.volume), t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur);
    } catch {
      // Ignore oscillator errors on interrupted mobile audio sessions
    }
  }

  public eat(): void {
    this.beep(660, 0.08);
    this.beep(990, 0.1, 'square', 0.08, 0.07);
  }

  public phase(): void {
    [523, 659, 784, 1047].forEach((f, i) => this.beep(f, 0.14, 'triangle', 0.1, i * 0.1));
  }

  public die(): void {
    [440, 330, 220, 150].forEach((f, i) => this.beep(f, 0.18, 'sawtooth', 0.1, i * 0.14));
  }

  public explode(): void {
    if (!this.ctx || !this.enabled || this.volume <= 0.001) return;
    try {
      const n = Math.floor(this.ctx.sampleRate * 0.5);
      const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) {
        d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      }
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      gain.gain.value = 0.25 * this.volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ignore noise errors
    }
    this.beep(90, 0.4, 'sawtooth', 0.15);
  }

  public shatter(): void {
    [300, 200, 120, 80].forEach((f, i) => this.beep(f, 0.15, 'sawtooth', 0.12, i * 0.05));
  }

  public turn(): void {
    this.beep(300, 0.03, 'square', 0.025);
  }

  public coin(): void {
    this.beep(880, 0.06, 'triangle', 0.08);
    this.beep(1320, 0.08, 'triangle', 0.08, 0.05);
  }

  public shield(): void {
    [400, 600, 800].forEach((f, i) => this.beep(f, 0.1, 'sine', 0.09, i * 0.06));
  }

  public shrink(): void {
    this.beep(500, 0.08, 'triangle', 0.08);
    this.beep(350, 0.12, 'triangle', 0.08, 0.06);
  }

  public fear(): void {
    this.beep(200, 0.2, 'sawtooth', 0.12);
    this.beep(150, 0.3, 'sawtooth', 0.1, 0.15);
  }

  public bossTension(): void {
    // Ominous heartbeat double-thump + tense warning stinger when a boss spawns
    this.beep(95, 0.18, 'sine', 0.18, 0);
    this.beep(75, 0.24, 'sine', 0.2, 0.16);
    this.beep(140, 0.34, 'sawtooth', 0.1, 0.04);
    this.beep(220, 0.14, 'sawtooth', 0.09, 0.12);
    this.beep(208, 0.18, 'sawtooth', 0.09, 0.24);
    this.beep(294, 0.28, 'sawtooth', 0.1, 0.36);
  }

  public bossPower(tipo: BossType): void {
    if (tipo === 'guardiao') {
      // Raízes: heavy earthy root surge
      this.beep(110, 0.12, 'triangle', 0.12, 0);
      this.beep(155, 0.12, 'triangle', 0.11, 0.07);
      this.beep(125, 0.16, 'sawtooth', 0.07, 0.14);
    } else if (tipo === 'escorpiao') {
      // Investida: rapid sand-dash & sting
      this.beep(520, 0.06, 'sawtooth', 0.08, 0);
      this.beep(320, 0.07, 'sawtooth', 0.08, 0.05);
      this.beep(760, 0.1, 'square', 0.07, 0.1);
    } else if (tipo === 'glacial') {
      // Nevasca: freezing crystalline chill wave
      this.beep(880, 0.1, 'sine', 0.08, 0);
      this.beep(1240, 0.12, 'triangle', 0.08, 0.06);
      this.beep(620, 0.18, 'sine', 0.09, 0.14);
    } else if (tipo === 'magma') {
      // Erupção: volcanic fire burst
      this.beep(130, 0.18, 'sawtooth', 0.12, 0);
      this.beep(95, 0.22, 'sawtooth', 0.12, 0.08);
      this.beep(260, 0.09, 'square', 0.06, 0.04);
    } else if (tipo === 'hidra') {
      // Pântano Ácido: toxic swamp bubble burst
      this.beep(240, 0.07, 'triangle', 0.09, 0);
      this.beep(390, 0.07, 'triangle', 0.09, 0.06);
      this.beep(195, 0.14, 'sawtooth', 0.07, 0.12);
    } else if (tipo === 'prisma') {
      // Prisão Cristalina: resonant prism blink & shard chime
      this.beep(740, 0.07, 'triangle', 0.08, 0);
      this.beep(1108, 0.09, 'sine', 0.09, 0.05);
      this.beep(1480, 0.14, 'triangle', 0.08, 0.11);
    } else if (tipo === 'sol') {
      // Obeliscos Solares: radiant solar strike
      this.beep(330, 0.09, 'triangle', 0.1, 0);
      this.beep(495, 0.1, 'triangle', 0.1, 0.06);
      this.beep(660, 0.16, 'square', 0.07, 0.12);
    } else if (tipo === 'leviata') {
      // Maré Abissal: deep echoing underwater surge + sonar ping
      this.beep(140, 0.2, 'sine', 0.14, 0);
      this.beep(540, 0.14, 'sine', 0.08, 0.05);
      this.beep(110, 0.22, 'triangle', 0.11, 0.12);
    } else if (tipo === 'kitsune') {
      // Ilusão Floral: crisp pentatonic koto spirit chimes
      this.beep(587, 0.07, 'triangle', 0.09, 0);
      this.beep(880, 0.08, 'sine', 0.08, 0.05);
      this.beep(1174, 0.12, 'triangle', 0.07, 0.1);
    } else if (tipo === 'virus') {
      // Curto-Circuito: glitchy cyber data chirp
      this.beep(980, 0.05, 'square', 0.06, 0);
      this.beep(440, 0.05, 'square', 0.06, 0.045);
      this.beep(1320, 0.09, 'sawtooth', 0.05, 0.09);
    } else if (tipo === 'grifo') {
      // Ventania Celeste: sweeping sky-gust whistle + bright chord
      this.beep(523, 0.08, 'sine', 0.09, 0);
      this.beep(784, 0.1, 'triangle', 0.09, 0.05);
      this.beep(1047, 0.16, 'sine', 0.08, 0.1);
    } else if (tipo === 'automato') {
      // Engrenagem: mechanical metallic clank & steam hiss
      this.beep(180, 0.07, 'square', 0.08, 0);
      this.beep(270, 0.06, 'sawtooth', 0.08, 0.055);
      this.beep(145, 0.12, 'triangle', 0.11, 0.11);
    } else {
      // Espectro: ghostly teleport warp
      this.beep(680, 0.08, 'sine', 0.08, 0);
      this.beep(290, 0.1, 'sine', 0.08, 0.06);
      this.beep(840, 0.14, 'triangle', 0.07, 0.13);
    }
  }

  public bossHit(): void {
    this.beep(180, 0.15, 'sawtooth', 0.12);
  }

  public alertWithCooldown(now: number): void {
    if (now - this.lastAlertTime >= 260) {
      this.lastAlertTime = now;
      this.beep(440, 0.05, 'square', 0.04);
    }
  }

  public deny(): void {
    this.beep(130, 0.12, 'sawtooth', 0.08);
  }

  public tap(): void {
    this.beep(520, 0.06, 'triangle', 0.06);
  }

  public select(): void {
    this.beep(660, 0.08);
  }

  public dash(): void {
    this.beep(360, 0.06, 'triangle', 0.09, 0);
    this.beep(620, 0.08, 'triangle', 0.08, 0.04);
  }

  public ghost(): void {
    [480, 720, 960].forEach((f, i) => this.beep(f, 0.1, 'sine', 0.07, i * 0.045));
  }

  public weatherEvent(): void {
    [330, 440, 554].forEach((f, i) => this.beep(f, 0.12, 'triangle', 0.06, i * 0.07));
  }
}
