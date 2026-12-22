import {GameAudio} from './audio';
import {
  CENARIOS,
  COBRA_MIN,
  DIGESTAO_A_CADA,
  INVENCIVEL_TICKS,
  LENTA_BONUS_MS,
  LENTA_TICKS_VERDE,
  LOJA,
  MAX_COBRA,
  MIN_PONTOS_MISSAO_FALSA,
  SKIN_COST,
  SKINS,
  VEL_INICIAL,
  VEL_MIN,
  VEL_MIN_FRIA,
} from './constants';
import {renderFrame, type BoardMetrics} from './renderer';
import {gerarMissoes, loadPersistedState, store} from './storage';
import type {
  AmbientParticle,
  BossEntity,
  BossTelegraphCell,
  BossType,
  DeadPiece,
  EyeExpression,
  GameMode,
  GameState,
  GroundTrack,
  MissionsData,
  Particle,
  TimedCell,
  TrailDot,
  UISnapshot,
  UpgradesMap,
  Vec2,
  WallCell,
  WeatherEventState,
} from './types';

export class SnakeGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private audio: GameAudio;
  private onSnapshot: (snap: UISnapshot) => void;

  private rafId: number | null = null;
  private metrics: BoardMetrics = {W: 390, H: 844, T: 24, COLS: 16, ROWS: 30, ox: 0, oy: 64, topo: 64};

  private estado: GameState = 'inicio';
  private modoJogo: GameMode = 'classico';
  private pontos = 0;
  private recorde = 0;
  private recordeBossRush = 0;
  private novoRecorde = false;
  private moedas = 0;
  private desbloqueadas: number[] = [0];
  private biomasDesbloqueados: number[] = [0];
  private cenarioSelecionado = 0;
  private upgrades: UpgradesMap = {};
  private recordesCenario: number[] = CENARIOS.map(() => 0);
  private missoes: MissionsData;
  private skin = 0;

  private cobra: Vec2[] | null = null;
  private cobraAnt: Vec2[] = [];
  private dir: Vec2 = {x: 1, y: 0};
  private filaDir: Vec2[] = [];
  private progresso = 1;

  private comida: Vec2 | null = null;
  private falsa: TimedCell | null = null;
  private verde: TimedCell | null = null;
  private moeda: TimedCell | null = null;
  private dourada: TimedCell | null = null;
  private fantasma: TimedCell | null = null;
  private chuvaMoedaItem: TimedCell | null = null;
  private moedasExtras: TimedCell[] = [];
  private chefe: BossEntity | null = null;
  private paredes: WallCell[] = [];
  private telegraphSpots: BossTelegraphCell[] = [];
  private queuedBossDrops: Vec2[] = [];

  private tickChefe = 0;
  private proximoChefe = 10;
  private bossRushDerrotados = 0;
  private bossRushNextSpawnTick = 0;
  private ultimoDrop = 0;
  private escudo = 0;
  private invencivelTicks = 0;
  private lenta = 0;
  private fantasmaTicks = 0;
  private combo = 0;
  private comboTicks = 0;
  private dashCooldown = 0;
  private dashRemaining = 0;
  private eventoClima: WeatherEventState | null = null;
  private nextWeatherTick = 85;
  private velocidade = VEL_INICIAL;
  private comeuFalsa = false;
  private morreuFalsa = false;

  private cenarioAtual = 0;
  private cenarioAnterior = 0;
  private transicao = 1;
  private flashTransicao = 0;
  private flashCabeca = 0;
  private tremor = 0;
  private zoomChefe = 0;
  private medo = 0;
  private piscar = 0;
  private proximoPiscar = 2000;
  private expressaoOlhos: EyeExpression = 'normal';
  private tempoExpressao = 0;

  private cobraMorta: DeadPiece[] = [];
  private cobraDespedacada = false;
  private rastroCabeca: TrailDot[] = [];
  private rastroChao: GroundTrack[] = [];
  private particulas: Particle[] = [];
  private ambiente: AmbientParticle[] = [];

  private ultimoTick = 0;
  private ultimoFrame = 0;
  private inicioPartida = 0;
  private tempoPausadoInicio = 0;
  private touchOrigin: Vec2 | null = null;
  private lastTapTime = 0;
  private lastTapPos: Vec2 = {x: 0, y: 0};
  private toast: string | null = null;
  private toastTimer: number | null = null;

  private boundResize: () => void;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundTouchStart: (e: TouchEvent) => void;
  private boundTouchMove: (e: TouchEvent) => void;
  private boundTouchEnd: () => void;
  private boundVisibility: () => void;
  private boundAudioUnlock: () => void;

  constructor(canvas: HTMLCanvasElement, onSnapshot: (snap: UISnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.onSnapshot = onSnapshot;

    const saved = loadPersistedState();
    this.recorde = saved.recorde;
    this.recordeBossRush = saved.recordeBossRush;
    this.moedas = saved.moedas;
    this.desbloqueadas = saved.desbloqueadas;
    this.biomasDesbloqueados = saved.biomasDesbloqueados;
    this.cenarioSelecionado = saved.cenarioSelecionado;
    this.cenarioAtual = saved.cenarioSelecionado;
    this.cenarioAnterior = saved.cenarioSelecionado;
    this.modoJogo = saved.modoJogo;
    this.upgrades = saved.upgrades;
    this.recordesCenario = saved.recordesCenario;
    this.missoes = saved.missoes;
    this.skin = saved.skin;
    this.audio = new GameAudio(saved.somLigado, saved.volume);

    this.boundResize = () => this.resize();
    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundTouchStart = (e) => this.handleTouchStart(e);
    this.boundTouchMove = (e) => this.handleTouchMove(e);
    this.boundTouchEnd = () => {
      this.touchOrigin = null;
    };
    this.boundVisibility = () => {
      if (document.hidden && this.estado === 'jogando') {
        this.pauseGame();
      }
    };
    this.boundAudioUnlock = () => {
      this.audio.unlock();
    };

    this.resize();
    this.initAmbient();
    this.emitSnapshot();

    this.audio.startMusic(
      () => this.estado === 'jogando',
      () => CENARIOS[this.cenarioAtual].escala,
      () => !!this.chefe,
      () => this.estado !== 'jogando',
    );

    window.addEventListener('resize', this.boundResize);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('pointerdown', this.boundAudioUnlock, {passive: true});
    window.addEventListener('keydown', this.boundAudioUnlock, {passive: true});
    document.addEventListener('visibilitychange', this.boundVisibility);
    canvas.addEventListener('touchstart', this.boundTouchStart, {passive: true});
    canvas.addEventListener('touchmove', this.boundTouchMove, {passive: false});
    canvas.addEventListener('touchend', this.boundTouchEnd, {passive: true});
    canvas.addEventListener('touchcancel', this.boundTouchEnd, {passive: true});

    this.ultimoFrame = performance.now();
    this.loop(this.ultimoFrame);
  }

  public destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.audio.stopMusic();
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('pointerdown', this.boundAudioUnlock);
    window.removeEventListener('keydown', this.boundAudioUnlock);
    document.removeEventListener('visibilitychange', this.boundVisibility);
    this.canvas.removeEventListener('touchstart', this.boundTouchStart);
    this.canvas.removeEventListener('touchmove', this.boundTouchMove);
    this.canvas.removeEventListener('touchend', this.boundTouchEnd);
    this.canvas.removeEventListener('touchcancel', this.boundTouchEnd);
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(W * dpr));
    this.canvas.height = Math.max(1, Math.floor(H * dpr));
    this.canvas.style.width = `${W}px`;
    this.canvas.style.height = `${H}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Compact mobile HUD top reserve (measures safe-area-inset-top automatically)
    const hudEl = document.querySelector('[data-game-hud]');
    const topo = Math.max(64, Math.ceil(hudEl?.getBoundingClientRect().height || 64));
    const isNarrow = W < 360;
    const COLS = isNarrow ? 14 : 16;

    // Mobile-first full width, while reserving space for the 3D extruded diorama slab edge
    const sideReserve = isNarrow ? 12 : 16;
    const bottomSlabReserve = 20;
    const maxTileByWidth = Math.floor((W - sideReserve) / COLS);
    const maxTileByHeight = Math.floor((H - topo - bottomSlabReserve - 6) / (W > H ? 16 : 14));
    const T = Math.max(18, Math.min(maxTileByWidth, maxTileByHeight));
    const ROWS = Math.max(12, Math.floor((H - topo - bottomSlabReserve) / T));
    const ox = Math.floor((W - T * COLS) / 2);
    const oy = topo + Math.floor((H - topo - bottomSlabReserve - T * ROWS) / 2);

    this.metrics = {W, H, T, COLS, ROWS, ox, oy, topo};
    CENARIOS.forEach((c) => {
      c.tufos = null;
      c.textura = null;
    });
    this.rastroChao = [];

    // Keep snake/items inside bounds if screen shrinks mid-game
    if (this.cobra) {
      this.cobra = this.cobra.map((p) => ({
        x: Math.max(0, Math.min(COLS - 1, p.x)),
        y: Math.max(0, Math.min(ROWS - 1, p.y)),
      }));
      this.cobraAnt = this.cobra.map((p) => ({...p}));
    }
    if (this.comida && (this.comida.x >= COLS || this.comida.y >= ROWS)) {
      this.comida = this.celulaLivre();
    }
    this.initAmbient();
  }

  public startGame(): void {
    this.audio.unlock();
    this.audio.resetMusic();
    const {COLS, ROWS} = this.metrics;
    const cx = Math.floor(COLS / 2);
    const cy = Math.floor(ROWS / 2);
    this.cobra = [
      {x: cx, y: cy},
      {x: Math.max(0, cx - 1), y: cy},
      {x: Math.max(0, cx - 2), y: cy},
      {x: Math.max(0, cx - 3), y: cy},
    ];
    this.cobraAnt = this.cobra.map((p) => ({...p}));
    this.dir = {x: 1, y: 0};
    this.filaDir = [];
    this.progresso = 1;
    this.pontos = 0;
    this.novoRecorde = false;
    this.velocidade = VEL_INICIAL;
    this.particulas = [];
    this.paredes = [];
    this.falsa = null;
    this.comida = null;
    this.moeda = null;
    this.dourada = null;
    this.verde = null;
    this.fantasma = null;
    this.chuvaMoedaItem = null;
    this.moedasExtras = [];
    this.chefe = null;
    this.telegraphSpots = [];
    this.queuedBossDrops = [];
    this.tickChefe = 0;
    this.proximoChefe = this.modoJogo === 'boss_rush' ? 999999 : 10;
    this.bossRushDerrotados = 0;
    this.bossRushNextSpawnTick = this.modoJogo === 'boss_rush' ? 5 : 0;
    this.ultimoDrop = 0;
    this.escudo = (this.upgrades.casca ? 1 : 0) + (this.upgrades.escudo_extra ? 1 : 0);
    this.invencivelTicks = 0;
    this.lenta = 0;
    this.fantasmaTicks = 0;
    this.combo = 0;
    this.comboTicks = 0;
    this.dashCooldown = 0;
    this.dashRemaining = 0;
    this.eventoClima = null;
    this.nextWeatherTick = 85;
    this.comeuFalsa = false;
    this.morreuFalsa = false;
    this.rastroCabeca = [];
    this.rastroChao = [];
    this.zoomChefe = 0;
    this.flashCabeca = 0;
    this.piscar = 0;
    this.proximoPiscar = performance.now() + 2000;
    this.medo = 0;
    this.expressaoOlhos = 'normal';
    this.tempoExpressao = 0;
    this.flashTransicao = 0;
    this.cobraMorta = [];
    this.cobraDespedacada = false;
    this.cenarioAtual = this.cenarioSelecionado;
    this.cenarioAnterior = this.cenarioSelecionado;
    this.transicao = 1;
    this.initAmbient();
    this.comida = this.celulaLivre();
    this.estado = 'jogando';
    const now = performance.now();
    this.ultimoTick = now;
    this.inicioPartida = now;
    this.audio.startMusic(
      () => this.estado === 'jogando',
      () => CENARIOS[this.cenarioAtual].escala,
      () => !!this.chefe,
      () => this.estado !== 'jogando',
    );
    this.emitSnapshot();
  }

  public pauseGame(): void {
    if (this.estado !== 'jogando') return;
    this.estado = 'pausa';
    this.tempoPausadoInicio = performance.now();
    this.audio.tap();
    this.emitSnapshot();
  }

  public resumeGame(): void {
    if (this.estado !== 'pausa') return;
    const pausedMs = performance.now() - this.tempoPausadoInicio;
    this.inicioPartida += pausedMs;
    this.ultimoTick = performance.now();
    this.estado = 'jogando';
    this.audio.tap();
    this.emitSnapshot();
  }

  public openScreen(screen: Exclude<GameState, 'jogando' | 'pausa' | 'fim'>): void {
    this.audio.unlock();
    this.audio.tap();
    this.estado = screen;
    if (screen === 'inicio') {
      this.cenarioAtual = this.cenarioSelecionado;
      this.cenarioAnterior = this.cenarioSelecionado;
      this.transicao = 1;
      this.initAmbient();
    }
    this.emitSnapshot();
  }

  public setGameMode(mode: GameMode): void {
    this.audio.unlock();
    this.audio.tap();
    this.modoJogo = mode;
    store.set('modoJogo', mode);
    this.emitSnapshot();
  }

  private unlockBiome(idx: number, silent = false): boolean {
    if (idx < 0 || idx >= CENARIOS.length || this.biomasDesbloqueados.includes(idx)) return false;
    this.biomasDesbloqueados = [...this.biomasDesbloqueados, idx].sort((a, b) => a - b);
    store.set('biomasDesbloqueados', JSON.stringify(this.biomasDesbloqueados));
    if (!silent) {
      this.showToast(`Bioma ${CENARIOS[idx].nome} desbloqueado!`);
    }
    return true;
  }

  public selectOrUnlockBiome(idx: number): void {
    this.audio.unlock();
    if (idx < 0 || idx >= CENARIOS.length) return;
    if (this.biomasDesbloqueados.includes(idx)) {
      this.cenarioSelecionado = idx;
      store.set('cenarioSelecionado', idx);
      if (this.estado !== 'jogando') {
        this.cenarioAtual = idx;
        this.cenarioAnterior = idx;
        this.transicao = 1;
        this.initAmbient();
      }
      this.audio.select();
      this.showToast(`Mapa inicial: ${CENARIOS[idx].nome}`);
    } else {
      const cost = CENARIOS[idx].custo;
      if (this.moedas >= cost) {
        this.moedas -= cost;
        store.set('moedas', this.moedas);
        this.unlockBiome(idx, true);
        this.cenarioSelecionado = idx;
        store.set('cenarioSelecionado', idx);
        if (this.estado !== 'jogando') {
          this.cenarioAtual = idx;
          this.cenarioAnterior = idx;
          this.transicao = 1;
          this.initAmbient();
        }
        this.audio.phase();
        this.showToast(`Bioma ${CENARIOS[idx].nome} liberado!`);
      } else {
        this.audio.deny();
      }
    }
    this.emitSnapshot();
  }

  public claimMissionBonus(): void {
    this.audio.unlock();
    const allDone = this.missoes.itens.length > 0 && this.missoes.itens.every((m) => m.feito);
    if (!allDone) {
      this.audio.deny();
      return;
    }
    this.moedas += 120;
    store.set('moedas', this.moedas);
    this.missoes = gerarMissoes();
    store.set('missoes', JSON.stringify(this.missoes));
    this.audio.phase();
    this.showToast('Bônus +120 moedas! Novas missões');
    this.emitSnapshot();
  }

  public triggerDash(): void {
    if (this.estado !== 'jogando' || this.dashCooldown > 0 || !this.cobra || this.cobra.length === 0) return;
    this.audio.unlock();
    this.dashCooldown = 30;
    this.dashRemaining = 3;
    this.invencivelTicks = Math.max(this.invencivelTicks, 3);
    this.audio.dash();
    this.progMissao('dash', 1);
    const {ox, oy, T} = this.metrics;
    this.explodir(ox + this.cobra[0].x * T + T / 2, oy + this.cobra[0].y * T + T / 2, '120,245,255', 14);
    if (navigator.vibrate) navigator.vibrate(18);
    this.emitSnapshot();
  }

  public toggleMute(): void {
    this.audio.unlock();
    this.audio.enabled = !this.audio.enabled;
    store.set('som', this.audio.enabled ? 'on' : 'off');
    if (this.audio.enabled) this.audio.tap();
    this.emitSnapshot();
  }

  public setVolume(v: number): void {
    this.audio.unlock();
    const clamped = Math.max(0, Math.min(1, v));
    this.audio.volume = clamped;
    store.set('volume', clamped.toFixed(2));
    this.emitSnapshot();
  }

  public selectOrBuySkin(idx: number): void {
    this.audio.unlock();
    if (idx < 0 || idx >= SKINS.length) return;
    const cost = SKINS[idx].custo ?? SKIN_COST;
    if (this.desbloqueadas.includes(idx)) {
      this.skin = idx;
      store.set('skin', idx);
      this.audio.select();
    } else if (this.moedas >= cost) {
      this.moedas -= cost;
      this.desbloqueadas = [...this.desbloqueadas, idx];
      this.skin = idx;
      store.set('moedas', this.moedas);
      store.set('skinsDesbloqueadas', JSON.stringify(this.desbloqueadas));
      store.set('skin', idx);
      this.audio.phase();
      this.showToast(`Skin ${SKINS[idx].nome} desbloqueada!`);
    } else {
      this.audio.deny();
    }
    this.emitSnapshot();
  }

  public buyUpgrade(id: keyof UpgradesMap): void {
    this.audio.unlock();
    const item = LOJA.find((u) => u.id === id);
    if (!item) return;
    if (this.upgrades[id]) {
      this.audio.deny();
      return;
    }
    if (this.moedas >= item.custo) {
      this.moedas -= item.custo;
      this.upgrades = {...this.upgrades, [id]: true};
      store.set('moedas', this.moedas);
      store.set('upgrades', JSON.stringify(this.upgrades));
      this.audio.phase();
      this.showToast(`${item.nome} ativado!`);
    } else {
      this.audio.deny();
    }
    this.emitSnapshot();
  }

  public turn(x: number, y: number): void {
    if (this.estado !== 'jogando') return;
    const ultima = this.filaDir.length ? this.filaDir[this.filaDir.length - 1] : this.dir;
    if (x === -ultima.x && y === -ultima.y) return;
    if (x === ultima.x && y === ultima.y) return;
    if (this.filaDir.length < 2) {
      this.filaDir.push({x, y});
      this.audio.turn();
    }
  }

  private showToast(msg: string): void {
    this.toast = msg;
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.emitSnapshot();
    this.toastTimer = window.setTimeout(() => {
      this.toast = null;
      this.emitSnapshot();
    }, 2400);
  }

  private emitSnapshot(): void {
    this.onSnapshot({
      estado: this.estado,
      modoJogo: this.modoJogo,
      pontos: this.pontos,
      recorde: this.recorde,
      recordeBossRush: this.recordeBossRush,
      novoRecorde: this.novoRecorde,
      moedas: this.moedas,
      escudo: this.escudo,
      lentaAtiva: this.lenta > 0,
      fantasmaTicks: this.fantasmaTicks,
      combo: this.combo,
      dashPronto: this.dashCooldown <= 0,
      dashPct: Math.max(0, Math.min(1, 1 - this.dashCooldown / 30)),
      eventoClima: this.eventoClima ? this.eventoClima.label : null,
      chefeAtivo: !!this.chefe,
      chefeVida: this.chefe ? this.chefe.vida : 0,
      chefeFase: this.chefe ? this.chefe.fase : 1,
      chefeNome: this.chefe ? this.chefe.nome : '',
      chefeTipo: this.chefe ? this.chefe.tipo : 'magma',
      bossRushDerrotados: this.bossRushDerrotados,
      somLigado: this.audio.enabled,
      volume: this.audio.volume,
      skin: this.skin,
      desbloqueadas: [...this.desbloqueadas],
      upgrades: {...this.upgrades},
      cenarioAtual: this.cenarioAtual,
      cenarioNome: CENARIOS[this.cenarioAtual].nome,
      cenarioSelecionado: this.cenarioSelecionado,
      biomasDesbloqueados: [...this.biomasDesbloqueados],
      recordesCenario: [...this.recordesCenario],
      missoes: {
        dia: this.missoes.dia,
        itens: this.missoes.itens.map((m) => ({...m})),
        bonusResgatado: !!this.missoes.bonusResgatado,
      },
      morreuFalsa: this.morreuFalsa,
      toast: this.toast,
    });
  }

  private handleTouchStart(e: TouchEvent): void {
    this.audio.unlock();
    if (this.estado !== 'jogando') return;
    const t = e.touches[0];
    const now = performance.now();
    if (
      now - this.lastTapTime < 260 &&
      Math.hypot(t.clientX - this.lastTapPos.x, t.clientY - this.lastTapPos.y) < 36
    ) {
      this.lastTapTime = 0;
      this.triggerDash();
    } else {
      this.lastTapTime = now;
      this.lastTapPos = {x: t.clientX, y: t.clientY};
    }
    this.touchOrigin = {x: t.clientX, y: t.clientY};
  }

  private handleTouchMove(e: TouchEvent): void {
    if (!this.touchOrigin || this.estado !== 'jogando') return;
    e.preventDefault();
    const t = e.touches[0];
    const dx = t.clientX - this.touchOrigin.x;
    const dy = t.clientY - this.touchOrigin.y;
    const threshold = Math.max(18, Math.min(26, this.metrics.T * 0.7));
    if (Math.max(Math.abs(dx), Math.abs(dy)) > threshold) {
      if (Math.abs(dx) > Math.abs(dy)) {
        this.turn(dx > 0 ? 1 : -1, 0);
      } else {
        this.turn(0, dy > 0 ? 1 : -1);
      }
      this.touchOrigin = {x: t.clientX, y: t.clientY};
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      this.turn(0, -1);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      this.turn(0, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      this.turn(-1, 0);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      this.turn(1, 0);
    } else if ((e.key === 'Shift' || e.key === 'e' || e.key === 'E') && this.estado === 'jogando') {
      e.preventDefault();
      this.triggerDash();
    } else if (e.key === 'Escape') {
      if (this.estado === 'jogando') this.pauseGame();
      else if (this.estado === 'pausa') this.resumeGame();
      else if (
        this.estado === 'skins' ||
        this.estado === 'loja' ||
        this.estado === 'missoes' ||
        this.estado === 'biomas'
      ) {
        this.openScreen('inicio');
      }
    } else if (e.key === ' ') {
      e.preventDefault();
      if (this.estado === 'inicio' || this.estado === 'fim') this.startGame();
      else if (this.estado === 'jogando') this.pauseGame();
      else if (this.estado === 'pausa') this.resumeGame();
    }
  }

  private progMissao(id: MissionsData['itens'][number]['id'], val: number): void {
    let mudou = false;
    this.missoes.itens.forEach((m) => {
      if (m.id !== id || m.feito) return;
      if (id === 'falsa') {
        m.prog = Math.max(m.prog, val);
        if (val >= m.alvo) {
          m.feito = true;
          this.moedas += m.rec;
          store.set('moedas', this.moedas);
          this.audio.phase();
          this.showToast(`Missão concluída! +${m.rec} moedas`);
        }
      } else {
        m.prog += val;
        if (m.prog >= m.alvo) {
          m.feito = true;
          this.moedas += m.rec;
          store.set('moedas', this.moedas);
          this.audio.phase();
          this.showToast(`Missão concluída! +${m.rec} moedas`);
        }
      }
      mudou = true;
    });
    if (mudou) {
      store.set('missoes', JSON.stringify(this.missoes));
    }
  }

  private livre(x: number, y: number): boolean {
    const inSnake = this.cobra ? this.cobra.some((p) => p.x === x && p.y === y) : false;
    return (
      !inSnake &&
      !this.paredes.some((p) => p.x === x && p.y === y) &&
      !(this.comida && this.comida.x === x && this.comida.y === y) &&
      !(this.falsa && this.falsa.x === x && this.falsa.y === y) &&
      !(this.chefe && this.chefe.x === x && this.chefe.y === y) &&
      !(this.moeda && this.moeda.x === x && this.moeda.y === y) &&
      !(this.dourada && this.dourada.x === x && this.dourada.y === y) &&
      !(this.verde && this.verde.x === x && this.verde.y === y) &&
      !(this.fantasma && this.fantasma.x === x && this.fantasma.y === y) &&
      !(this.chuvaMoedaItem && this.chuvaMoedaItem.x === x && this.chuvaMoedaItem.y === y) &&
      !this.moedasExtras.some((m) => m.x === x && m.y === y)
    );
  }

  private celulaLivre(): Vec2 | null {
    const {COLS, ROWS} = this.metrics;
    for (let t = 0; t < 400; t++) {
      const c = {x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS)};
      if (this.livre(c.x, c.y)) return c;
    }
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (this.livre(x, y)) return {x, y};
      }
    }
    return null;
  }

  private explodir(px: number, py: number, cor = '255,120,120', qtd = 14): void {
    for (let i = 0; i < qtd; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 1 + Math.random() * 3.5;
      this.particulas.push({
        x: px,
        y: py,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        vida: 1,
        cor,
      });
    }
  }

  private initAmbient(): void {
    this.ambiente = [];
    const {W, H} = this.metrics;
    const tipo = CENARIOS[this.cenarioAtual].amb;
    const qtd = tipo === 'cinza' ? 88 : tipo === 'neve' ? 84 : tipo === 'estrela' ? 78 : tipo === 'areia' ? 76 : 68;
    for (let i = 0; i < qtd; i++) {
      const r = Math.random();
      let subtipo = 0;
      let vx = 0;
      let vy = 0;
      let tam = 2;
      let camada: 0 | 1 = i % 5 < 3 ? 0 : 1;

      if (tipo === 'folha') {
        if (r < 0.44) {
          // Drifting leaf
          subtipo = 0;
          vx = 0.25 + Math.random() * 0.45;
          vy = 0.35 + Math.random() * 0.55;
          tam = 2.4 + Math.random() * 2.8;
        } else if (r < 0.84) {
          // Sunlit pollen mote
          subtipo = 1;
          vx = (Math.random() - 0.5) * 0.28;
          vy = -0.18 + Math.random() * 0.32;
          tam = 1.4 + Math.random() * 2.1;
          camada = r < 0.68 ? 0 : 1;
        } else {
          // Fluttering little butterfly
          subtipo = 2;
          vx = (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.45);
          vy = (Math.random() - 0.5) * 0.35;
          tam = 3.2 + Math.random() * 2.0;
          camada = 1;
        }
      } else if (tipo === 'areia') {
        if (r < 0.72) {
          // Swirling warm sand grain
          subtipo = 0;
          vx = -1.1 - Math.random() * 1.4;
          vy = 0.18 + Math.random() * 0.45;
          tam = 1.2 + Math.random() * 2.4;
        } else if (r < 0.9) {
          // Diagonal wind dust streak
          subtipo = 1;
          vx = -2.2 - Math.random() * 1.8;
          vy = 0.35 + Math.random() * 0.35;
          tam = 16 + Math.random() * 22;
          camada = 1;
        } else {
          // Golden desert shimmer glint
          subtipo = 2;
          vx = -0.35 - Math.random() * 0.3;
          vy = (Math.random() - 0.5) * 0.15;
          tam = 2.2 + Math.random() * 2.0;
          camada = 0;
        }
      } else if (tipo === 'neve') {
        if (r < 0.52) {
          // Crisp crystalline snowflake
          subtipo = 0;
          vx = -0.15 + Math.random() * 0.35;
          vy = 0.65 + Math.random() * 0.85;
          tam = 2.2 + Math.random() * 2.8;
        } else if (r < 0.84) {
          // Soft bokeh snow puff (depth parallax)
          subtipo = 1;
          vx = -0.25 + Math.random() * 0.5;
          vy = 0.4 + Math.random() * 0.65;
          tam = 2.6 + Math.random() * 3.8;
          camada = 1;
        } else {
          // Sparkling ice glint on/above terrain
          subtipo = 2;
          vx = 0;
          vy = 0.08 + Math.random() * 0.1;
          tam = 2.0 + Math.random() * 2.2;
          camada = 0;
        }
      } else if (tipo === 'cinza') {
        if (r < 0.58) {
          // Rising bright fiery ember spark
          subtipo = 0;
          vx = (Math.random() - 0.5) * 0.65;
          vy = -0.85 - Math.random() * 1.35;
          tam = 1.6 + Math.random() * 2.6;
          camada = r < 0.34 ? 0 : 1;
        } else if (r < 0.88) {
          // Floating dark volcanic ash flake
          subtipo = 1;
          vx = (Math.random() - 0.5) * 0.55;
          vy = -0.25 - Math.random() * 0.45;
          tam = 1.8 + Math.random() * 2.6;
          camada = 0;
        } else {
          // Warm rising heat glow puff
          subtipo = 2;
          vx = (Math.random() - 0.5) * 0.3;
          vy = -0.35 - Math.random() * 0.35;
          tam = 12 + Math.random() * 14;
          camada = 0;
        }
      } else if (tipo === 'esporo') {
        // Pântano: glowing emerald/lime marsh spores, weaving swamp wisps & rising bog mist
        if (r < 0.5) {
          subtipo = 0; // rising bioluminescent spore
          vx = (Math.random() - 0.5) * 0.35;
          vy = -0.2 - Math.random() * 0.35;
          tam = 1.8 + Math.random() * 2.2;
          camada = r < 0.3 ? 0 : 1;
        } else if (r < 0.84) {
          subtipo = 1; // jade/lime bog will-o'-the-wisp
          vx = (Math.random() - 0.5) * 0.45;
          vy = (Math.random() - 0.5) * 0.38;
          tam = 2.0 + Math.random() * 2.0;
          camada = 1;
        } else {
          subtipo = 2; // creeping swamp mist puff
          vx = 0.22 + Math.random() * 0.24;
          vy = (Math.random() - 0.5) * 0.08;
          tam = 18 + Math.random() * 20;
          camada = 0;
        }
      } else if (tipo === 'cristal') {
        // Cristal: rotating faceted prism shards, violet/cyan aura motes & star sparkles
        if (r < 0.48) {
          subtipo = 0; // rotating crystal diamond facet
          vx = (Math.random() - 0.5) * 0.26;
          vy = -0.14 + Math.random() * 0.28;
          tam = 2.4 + Math.random() * 2.6;
          camada = r < 0.28 ? 0 : 1;
        } else if (r < 0.84) {
          subtipo = 1; // shimmering amethyst/cyan energy orb
          vx = (Math.random() - 0.5) * 0.34;
          vy = -0.25 - Math.random() * 0.22;
          tam = 2.0 + Math.random() * 2.4;
          camada = 1;
        } else {
          subtipo = 2; // sparkling prism glint
          vx = 0;
          vy = 0;
          tam = 2.2 + Math.random() * 2.4;
          camada = 0;
        }
      } else if (tipo === 'dourado') {
        // Ruínas: sunlit temple dust motes, drifting vine leaves & warm torch embers
        if (r < 0.46) {
          subtipo = 0; // warm golden sunlight dust mote
          vx = 0.12 + Math.random() * 0.24;
          vy = -0.14 + Math.random() * 0.26;
          tam = 1.6 + Math.random() * 2.2;
          camada = r < 0.3 ? 0 : 1;
        } else if (r < 0.82) {
          subtipo = 1; // tumbling ancient temple vine leaf
          vx = 0.3 + Math.random() * 0.42;
          vy = 0.3 + Math.random() * 0.42;
          tam = 2.5 + Math.random() * 2.4;
          camada = 1;
        } else {
          subtipo = 2; // warm rising torch ember spark
          vx = (Math.random() - 0.5) * 0.32;
          vy = -0.55 - Math.random() * 0.55;
          tam = 1.5 + Math.random() * 1.8;
          camada = 0;
        }
      } else if (tipo === 'bolha') {
        // Abismo: rising bioluminescent bubbles, jellyfish motes & deep sea sparkle
        if (r < 0.58) {
          subtipo = 0; // rising translucent bubble
          vx = (Math.random() - 0.5) * 0.28;
          vy = -0.45 - Math.random() * 0.65;
          tam = 2.0 + Math.random() * 3.0;
          camada = r < 0.35 ? 0 : 1;
        } else if (r < 0.86) {
          subtipo = 1; // bioluminescent plankton pulse
          vx = (Math.random() - 0.5) * 0.4;
          vy = (Math.random() - 0.5) * 0.35;
          tam = 1.8 + Math.random() * 2.2;
          camada = 1;
        } else {
          subtipo = 2; // deep cyan current shimmer
          vx = 0.25 + Math.random() * 0.3;
          vy = -0.08 + Math.random() * 0.16;
          tam = 16 + Math.random() * 16;
          camada = 0;
        }
      } else if (tipo === 'petala') {
        // Sakura: soft fluttering cherry blossom petals & warm sunlit pollen
        if (r < 0.64) {
          subtipo = 0; // tumbling sakura petal
          vx = 0.35 + Math.random() * 0.55;
          vy = 0.45 + Math.random() * 0.55;
          tam = 2.8 + Math.random() * 2.6;
          camada = r < 0.38 ? 0 : 1;
        } else if (r < 0.88) {
          subtipo = 1; // warm pink blossom glint
          vx = 0.15 + Math.random() * 0.25;
          vy = -0.15 + Math.random() * 0.3;
          tam = 1.6 + Math.random() * 2.0;
          camada = 1;
        } else {
          subtipo = 2; // petal cluster flurry
          vx = 0.65 + Math.random() * 0.45;
          vy = 0.35 + Math.random() * 0.35;
          tam = 3.2 + Math.random() * 2.0;
          camada = 1;
        }
      } else if (tipo === 'pixel') {
        // Cyber: rising neon data squares, laser scan streaks & matrix glints
        if (r < 0.55) {
          subtipo = 0; // floating cyber voxel square
          vx = (Math.random() - 0.5) * 0.25;
          vy = -0.55 - Math.random() * 0.7;
          tam = 2.2 + Math.random() * 2.4;
          camada = r < 0.3 ? 0 : 1;
        } else if (r < 0.85) {
          subtipo = 1; // horizontal neon data streak
          vx = (Math.random() > 0.5 ? 1 : -1) * (1.4 + Math.random() * 1.4);
          vy = 0;
          tam = 14 + Math.random() * 18;
          camada = 1;
        } else {
          subtipo = 2; // cyber node pulse
          vx = 0;
          vy = 0;
          tam = 2.0 + Math.random() * 2.0;
          camada = 0;
        }
      } else if (tipo === 'pena') {
        // Nuvens: drifting golden/white feathers, sunlit cloud wisps & sky sparkles
        if (r < 0.52) {
          subtipo = 0; // drifting sky feather
          vx = 0.32 + Math.random() * 0.45;
          vy = 0.2 + Math.random() * 0.35;
          tam = 2.6 + Math.random() * 2.6;
          camada = r < 0.3 ? 0 : 1;
        } else if (r < 0.82) {
          subtipo = 1; // golden sunbeam glint
          vx = (Math.random() - 0.5) * 0.25;
          vy = -0.2 + Math.random() * 0.25;
          tam = 1.8 + Math.random() * 2.2;
          camada = 1;
        } else {
          subtipo = 2; // fluffy cloud puff
          vx = 0.28 + Math.random() * 0.32;
          vy = (Math.random() - 0.5) * 0.08;
          tam = 18 + Math.random() * 18;
          camada = 0;
        }
      } else if (tipo === 'vapor') {
        // Relógio: rising steam puffs, brass gear sparks & warm ember motes
        if (r < 0.46) {
          subtipo = 0; // rising warm steam puff
          vx = (Math.random() - 0.5) * 0.35;
          vy = -0.45 - Math.random() * 0.55;
          tam = 10 + Math.random() * 12;
          camada = 0;
        } else if (r < 0.84) {
          subtipo = 1; // bright brass/copper spark
          vx = (Math.random() - 0.5) * 0.6;
          vy = -0.65 - Math.random() * 0.8;
          tam = 1.6 + Math.random() * 2.2;
          camada = 1;
        } else {
          subtipo = 2; // drifting tiny cog sparkle
          vx = (Math.random() - 0.5) * 0.25;
          vy = -0.2 - Math.random() * 0.25;
          tam = 2.8 + Math.random() * 2.0;
          camada = 1;
        }
      } else {
        // Noturno: twinkling stars, glowing fireflies, drifting violet mist
        if (r < 0.48) {
          subtipo = 0; // twinkling star sparkle
          vx = 0;
          vy = 0;
          tam = 1.4 + Math.random() * 2.4;
          camada = 0;
        } else if (r < 0.86) {
          subtipo = 1; // glowing firefly
          vx = (Math.random() - 0.5) * 0.48;
          vy = (Math.random() - 0.5) * 0.42;
          tam = 2.0 + Math.random() * 2.2;
          camada = r < 0.68 ? 0 : 1;
        } else {
          subtipo = 2; // drifting twilight mist wisp
          vx = 0.18 + Math.random() * 0.25;
          vy = (Math.random() - 0.5) * 0.08;
          tam = 18 + Math.random() * 20;
          camada = 0;
        }
      }

      this.ambiente.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx,
        vy,
        fase: Math.random() * Math.PI * 2,
        tam,
        tipo,
        rot: Math.random() * Math.PI * 2,
        cor: Math.random(),
        camada,
        subtipo,
      });
    }
  }

  private atualizarAmbiente(dtFactor: number, agora: number): void {
    const {W, H} = this.metrics;
    const pad = 34;
    this.ambiente.forEach((p) => {
      if (p.tipo === 'folha' && p.subtipo === 2) {
        // Butterfly fluttering arc
        p.x += p.vx * dtFactor;
        p.y += (p.vy + Math.sin(agora / 220 + p.fase) * 0.85) * dtFactor;
        p.rot = Math.sin(agora / 95 + p.fase) * 0.25;
      } else if ((p.tipo === 'estrela' || p.tipo === 'esporo' || p.tipo === 'bolha') && p.subtipo === 1) {
        // Firefly / swamp wisp / abyssal plankton organic weaving
        p.x += (p.vx + Math.sin(agora / 650 + p.fase) * 0.45) * dtFactor;
        p.y += (p.vy + Math.cos(agora / 580 + p.fase * 1.3) * 0.4) * dtFactor;
      } else if ((p.tipo === 'areia' || p.tipo === 'pixel') && p.subtipo === 1) {
        p.x += p.vx * dtFactor;
        p.y += (p.vy + Math.sin(agora / 900 + p.fase) * 0.15) * dtFactor;
      } else if ((p.tipo === 'cinza' && p.subtipo === 0) || (p.tipo === 'vapor' && p.subtipo === 1)) {
        // Embers flicker upward with turbulent side sway
        p.x += (p.vx + Math.sin(agora / 380 + p.fase) * 0.55) * dtFactor;
        p.y += p.vy * dtFactor;
        p.rot += 0.04 * dtFactor;
      } else {
        const swayAmp =
          p.tipo === 'neve' || p.tipo === 'petala' || p.tipo === 'pena'
            ? 0.52
            : p.tipo === 'folha' || p.tipo === 'dourado'
              ? 0.55
              : 0.28;
        p.x += (p.vx + Math.sin(agora / 780 + p.fase) * swayAmp) * dtFactor;
        p.y += p.vy * dtFactor;
        p.rot += (p.tipo === 'folha' || p.tipo === 'cristal' || p.tipo === 'dourado' || p.tipo === 'petala' || p.tipo === 'vapor' ? 0.032 : 0.02) * dtFactor;
      }

      if (p.x < -pad) p.x = W + pad;
      if (p.x > W + pad) p.x = -pad;
      if (p.y < -pad) p.y = H + pad;
      if (p.y > H + pad) p.y = -pad;
    });
  }

  private isHazardousCell(x: number, y: number, bodyCheck: Vec2[]): boolean {
    const {COLS, ROWS} = this.metrics;
    return (
      x < 0 ||
      y < 0 ||
      x >= COLS ||
      y >= ROWS ||
      bodyCheck.some((p) => p.x === x && p.y === y) ||
      this.paredes.some((p) => p.x === x && p.y === y) ||
      !!(this.chefe && this.chefe.x === x && this.chefe.y === y)
    );
  }

  private pickSafeDirection(head: Vec2, bodyCheck: Vec2[]): Vec2 | null {
    const candidates: Vec2[] = [
      {x: this.dir.y, y: -this.dir.x},
      {x: -this.dir.y, y: this.dir.x},
      {x: -this.dir.x, y: -this.dir.y},
    ];
    for (const d of candidates) {
      if (!this.isHazardousCell(head.x + d.x, head.y + d.y, bodyCheck)) {
        return d;
      }
    }
    return null;
  }

  private encolherCobra(qtd: number): void {
    if (!this.cobra) return;
    const {T, ox, oy} = this.metrics;
    for (let k = 0; k < qtd; k++) {
      if (this.cobra.length > COBRA_MIN) {
        const cauda = this.cobra[this.cobra.length - 1];
        this.explodir(ox + cauda.x * T + T / 2, oy + cauda.y * T + T / 2, '120,220,140', 5);
        this.cobra.pop();
        if (this.cobraAnt.length > this.cobra.length) this.cobraAnt.pop();
      }
    }
  }

  private quantoEncolher(): number {
    const n = this.cobra ? this.cobra.length : 0;
    if (n <= 6) return 1;
    if (n <= 15) return 3;
    if (n <= 25) return 5;
    return 8;
  }

  private morrer(explosao: boolean): void {
    if (!this.cobra) return;
    this.estado = 'fim';
    this.morreuFalsa = explosao;
    const {T, ox, oy} = this.metrics;
    const c = this.cobra[0];
    const cx = ox + c.x * T + T / 2;
    const cy = oy + c.y * T + T / 2;

    if (explosao) {
      this.comeuFalsa = true;
      this.audio.explode();
      this.audio.shatter();
      this.tremor = 22;
      const S = SKINS[this.skin];
      const n = this.cobra.length;
      this.cobraMorta = this.cobra.map((seg, idx) => {
        const sx = ox + seg.x * T + T / 2;
        const sy = oy + seg.y * T + T / 2;
        const dx = sx - cx;
        const dy = sy - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const forca = 2 + Math.min(dist / 50, 4) + Math.random() * 2;
        const larg = T * (0.82 - 0.4 * Math.pow(idx / Math.max(1, n - 1), 1.4)) * (idx === 0 ? 1.05 : 1);
        const proxSeg = this.cobra![idx + 1] || seg;
        const ang = Math.atan2(proxSeg.y - seg.y, proxSeg.x - seg.x);
        return {
          x: sx + (Math.random() - 0.5) * 4,
          y: sy + (Math.random() - 0.5) * 4,
          vx: (dx / dist) * forca + (Math.random() - 0.5) * 2,
          vy: (dy / dist) * forca - 3 - Math.random() * 3,
          rot: ang + Math.PI / 2,
          rotVel: (Math.random() - 0.5) * 0.4,
          larg,
          comp: T * 0.9,
          vida: 1,
          corA: S.a,
          corB: S.b,
          corMancha: S.mancha,
          corBarriga: S.barriga,
          noChao: false,
          ehCabeca: idx === 0,
        };
      });
      this.cobraDespedacada = true;
      for (let i = 0; i < 55; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 2 + Math.random() * 5;
        this.particulas.push({
          x: cx + (Math.random() - 0.5) * 26,
          y: cy + (Math.random() - 0.5) * 26,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 2,
          vida: 1,
          cor: Math.random() < 0.7 ? '180,20,20' : '220,40,40',
          tipo: 'sangue',
          tamanho: 2 + Math.random() * 3,
        });
      }
      this.explodir(cx, cy, '190,90,255', 28);
      if (navigator.vibrate) navigator.vibrate([150, 80, 150, 80, 200]);
    } else {
      this.audio.die();
      for (let i = 0; i < 28; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 1 + Math.random() * 3;
        this.particulas.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1,
          vida: 1,
          cor: '180,20,20',
          tipo: 'sangue',
          tamanho: 2 + Math.random() * 3,
        });
      }
      if (navigator.vibrate) navigator.vibrate(200);
    }

    if (this.modoJogo === 'boss_rush') {
      if (this.pontos > this.recordeBossRush) {
        this.recordeBossRush = this.pontos;
        this.novoRecorde = true;
        store.set('recordeBossRush', this.recordeBossRush);
      }
    } else if (this.pontos > this.recorde) {
      this.recorde = this.pontos;
      this.novoRecorde = true;
      store.set('recorde', this.recorde);
    }
    if (this.pontos > (this.recordesCenario[this.cenarioAtual] || 0)) {
      this.recordesCenario[this.cenarioAtual] = this.pontos;
      store.set('recordesCenario', JSON.stringify(this.recordesCenario));
    }

    // Properly award "do not eat false apple" mission ONLY if player didn't eat it AND scored enough
    if (!this.comeuFalsa && this.pontos >= MIN_PONTOS_MISSAO_FALSA) {
      this.progMissao('falsa', this.pontos);
    }

    const segundos = Math.max(0, Math.floor((performance.now() - this.inicioPartida) / 1000));
    if (segundos > 0) this.progMissao('tempo', segundos);

    this.emitSnapshot();
  }

  private spawnCoinRain(count: number): void {
    for (let i = 0; i < count; i++) {
      const c = this.celulaLivre();
      if (c) {
        this.moedasExtras.push({...c, vida: this.upgrades.sortuda ? 120 : 90});
      }
    }
  }

  private triggerBiomeWeather(hudDirtyOut: {v: boolean}): void {
    const cenNome = CENARIOS[this.cenarioAtual].nome;
    if (cenNome === 'Pântano' || cenNome === 'Relógio') {
      const label = cenNome === 'Relógio' ? 'Vapor Temporal' : 'Tempestade Verde';
      this.eventoClima = {kind: 'chuva_verde', label, ticksLeft: 38, maxTicks: 38};
      if (!this.verde) {
        const c = this.celulaLivre();
        if (c) this.verde = {...c, vida: 95};
      }
      this.showToast(`${label}! Maçãs verdes extras`);
    } else if (cenNome === 'Neve' || cenNome === 'Noturno' || cenNome === 'Sakura') {
      const label =
        cenNome === 'Neve' ? 'Nevasca Calma' : cenNome === 'Sakura' ? 'Vento de Pétalas' : 'Luar Místico';
      this.eventoClima = {kind: 'nevasca', label, ticksLeft: 42, maxTicks: 42};
      this.showToast(`${label}! Ritmo suavizado`);
    } else if (cenNome === 'Lava' || cenNome === 'Deserto' || cenNome === 'Cristal' || cenNome === 'Cyber' || cenNome === 'Abismo') {
      const label = cenNome === 'Abismo' ? 'Maré Luminosa' : cenNome === 'Cyber' ? 'Sobrecarga Neon' : 'Chuva de Meteoros';
      this.eventoClima = {kind: 'meteoro', label, ticksLeft: 36, maxTicks: 36};
      this.spawnCoinRain(3);
      if (!this.dourada) {
        const c = this.celulaLivre();
        if (c) this.dourada = {...c, vida: 75};
      }
      this.showToast(`${label}! Tesouros em campo`);
    } else {
      const label = cenNome === 'Nuvens' ? 'Vento Dourado' : 'Brisa Dourada';
      this.eventoClima = {kind: 'brisa_dourada', label, ticksLeft: 38, maxTicks: 38};
      this.spawnCoinRain(4);
      this.showToast(`${label}! Moedas extras pelo mapa`);
    }
    this.audio.weatherEvent();
    hudDirtyOut.v = true;
  }

  private spawnBiomeBoss(hudDirtyOut: {v: boolean}): void {
    const c = this.celulaLivre();
    if (!c) return;
    const cenNome = CENARIOS[this.cenarioAtual].nome;
    const bossSpec: {tipo: BossType; nome: string; poderLabel: string} =
      cenNome === 'Campo'
        ? {tipo: 'guardiao', nome: 'Guardião', poderLabel: 'Raízes'}
        : cenNome === 'Deserto'
          ? {tipo: 'escorpiao', nome: 'Escorpião', poderLabel: 'Investida'}
          : cenNome === 'Neve'
            ? {tipo: 'glacial', nome: 'Golem', poderLabel: 'Nevasca'}
            : cenNome === 'Lava'
              ? {tipo: 'magma', nome: 'Titã', poderLabel: 'Erupção'}
              : cenNome === 'Noturno'
                ? {tipo: 'espectro', nome: 'Espectro', poderLabel: 'Teleporte'}
                : cenNome === 'Pântano'
                  ? {tipo: 'hidra', nome: 'Hidra', poderLabel: 'Pântano Ácido'}
                  : cenNome === 'Cristal'
                    ? {tipo: 'prisma', nome: 'Prisma', poderLabel: 'Prisão Cristalina'}
                    : cenNome === 'Ruínas'
                      ? {tipo: 'sol', nome: 'Totem Solar', poderLabel: 'Obeliscos Solares'}
                      : cenNome === 'Abismo'
                        ? {tipo: 'leviata', nome: 'Leviatã', poderLabel: 'Maré Abissal'}
                        : cenNome === 'Sakura'
                          ? {tipo: 'kitsune', nome: 'Kitsune', poderLabel: 'Ilusão Floral'}
                          : cenNome === 'Cyber'
                            ? {tipo: 'virus', nome: 'Vírus', poderLabel: 'Curto-Circuito'}
                            : cenNome === 'Nuvens'
                              ? {tipo: 'grifo', nome: 'Grifo', poderLabel: 'Ventania Celeste'}
                              : {tipo: 'automato', nome: 'Autômato', poderLabel: 'Engrenagem'};
    this.chefe = {
      ...c,
      tipo: bossSpec.tipo,
      nome: bossSpec.nome,
      vida: 3,
      fase: 1,
      dir: {x: 0, y: 1},
      poderTick: 0,
      poderFlash: 1,
    };
    this.telegraphSpots = [];
    this.queuedBossDrops = [];
    this.moeda = null;
    this.audio.bossTension();
    this.zoomChefe = 1;
    this.medo = 1;
    this.expressaoOlhos = 'raiva';
    this.tempoExpressao = 9999;
    this.showToast(`${bossSpec.nome} surgiu! (${bossSpec.poderLabel})`);
    if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    hudDirtyOut.v = true;
  }

  private passo(): void {
    if (!this.cobra || this.cobra.length === 0) return;
    const {T, ox, oy, COLS, ROWS} = this.metrics;
    const hudDirty = {v: false};

    if (this.dashCooldown > 0) {
      this.dashCooldown--;
      if (this.dashCooldown === 0 || this.dashCooldown % 3 === 0) hudDirty.v = true;
    }
    if (this.dashRemaining > 0) {
      this.dashRemaining--;
    }
    if (this.comboTicks > 0) {
      this.comboTicks--;
      if (this.comboTicks === 0 && this.combo > 0) {
        this.combo = 0;
        hudDirty.v = true;
      }
    }
    if (this.fantasmaTicks > 0) {
      this.fantasmaTicks--;
      if (this.fantasmaTicks === 0 || this.fantasmaTicks % 5 === 0) hudDirty.v = true;
    }
    if (this.eventoClima) {
      this.eventoClima.ticksLeft--;
      if (this.eventoClima.ticksLeft <= 0) {
        this.eventoClima = null;
        hudDirty.v = true;
      }
    } else {
      this.nextWeatherTick--;
      if (this.nextWeatherTick <= 0 && this.pontos >= 2) {
        this.triggerBiomeWeather(hudDirty);
        this.nextWeatherTick = 95 + Math.floor(Math.random() * 35);
      }
    }

    this.cobraAnt = this.cobra.map((p) => ({...p}));
    if (this.filaDir.length) {
      this.dir = this.filaDir.shift()!;
    }

    let cab: Vec2 = {x: this.cobra[0].x + this.dir.x, y: this.cobra[0].y + this.dir.y};
    const vaiComer = !!(this.comida && cab.x === this.comida.x && cab.y === this.comida.y);
    const corpoVerificado = vaiComer ? this.cobra : this.cobra.slice(0, -1);

    const ghostActive = this.fantasmaTicks > 0;
    if (ghostActive) {
      // Ghost mode wraps safely around edges and phases cleanly through rock/hazard walls!
      cab = {
        x: (cab.x + COLS) % COLS,
        y: (cab.y + ROWS) % ROWS,
      };
    }

    const hitEdgeOrWall = !ghostActive && (cab.x < 0 || cab.y < 0 || cab.x >= COLS || cab.y >= ROWS || this.paredes.some((p) => p.x === cab.x && p.y === cab.y));
    const hitBodyOrBoss =
      corpoVerificado.some((p) => p.x === cab.x && p.y === cab.y) ||
      !!(this.chefe && this.chefe.x === cab.x && this.chefe.y === cab.y);

    const bateu = hitEdgeOrWall || hitBodyOrBoss;
    if (bateu) {
      if (this.escudo > 0) {
        this.escudo--;
        this.invencivelTicks = INVENCIVEL_TICKS;
        this.audio.shield();
        this.tremor = 8;
        this.explodir(ox + this.cobra[0].x * T + T / 2, oy + this.cobra[0].y * T + T / 2, '120,200,255', 22);
        const safe = this.pickSafeDirection(this.cobra[0], corpoVerificado);
        if (safe) {
          this.dir = safe;
          this.filaDir = [];
        }
        this.progresso = 1;
        this.emitSnapshot();
        return;
      }
      if (this.invencivelTicks > 0) {
        const safe = this.pickSafeDirection(this.cobra[0], corpoVerificado);
        if (safe) {
          this.dir = safe;
          this.filaDir = [];
        }
        this.progresso = 1;
        return;
      }
      this.morrer(false);
      return;
    }

    if (this.invencivelTicks > 0) this.invencivelTicks--;

    if (this.falsa && cab.x === this.falsa.x && cab.y === this.falsa.y) {
      this.morrer(true);
      return;
    }

    this.cobra.unshift(cab);
    if (this.cobra.length > MAX_COBRA) {
      this.cobra.pop();
      if (this.cobraAnt.length > this.cobra.length) this.cobraAnt.pop();
    }
    this.progresso = 0;

    this.rastroCabeca.push({
      x: ox + cab.x * T + T / 2,
      y: oy + cab.y * T + T / 2,
      vida: 1,
      tipo: CENARIOS[this.cenarioAtual].amb,
    });
    if (this.rastroCabeca.length > 14) this.rastroCabeca.shift();

    // Persistent ground track pressed/carved behind the snake into the terrain
    const prevHead = this.cobraAnt[0] || cab;
    const trX = ox + prevHead.x * T + T / 2;
    const trY = oy + prevHead.y * T + T / 2;
    const trAng = Math.atan2(this.dir.y, this.dir.x);
    this.rastroChao.push({
      x: trX,
      y: trY,
      ang: trAng,
      vida: 1,
      tipo: CENARIOS[this.cenarioAtual].amb,
    });
    if (this.rastroChao.length > 64) this.rastroChao.shift();

    // Magnet upgrades (apples + golden apple, and coin super-magnet)
    const pullCell = (target: Vec2 | null, maxDist: number) => {
      if (!target) return;
      const dist = Math.abs(cab.x - target.x) + Math.abs(cab.y - target.y);
      if (dist <= maxDist && dist > 0) {
        if (target.x < cab.x && this.livre(target.x + 1, target.y)) target.x++;
        else if (target.x > cab.x && this.livre(target.x - 1, target.y)) target.x--;
        else if (target.y < cab.y && this.livre(target.x, target.y + 1)) target.y++;
        else if (target.y > cab.y && this.livre(target.x, target.y - 1)) target.y--;
      }
    };
    if (this.upgrades.ima) {
      pullCell(this.comida, 2);
      pullCell(this.dourada, 2);
    }
    if (this.upgrades.ima_moeda) {
      pullCell(this.moeda, 3);
      this.moedasExtras.forEach((m) => pullCell(m, 3));
    }

    if (this.comida && cab.x === this.comida.x && cab.y === this.comida.y) {
      this.pontos++;
      const prevCombo = this.combo;
      this.combo = this.comboTicks > 0 ? Math.min(4, this.combo + 1) : 1;
      this.comboTicks = 26;
      if (this.combo === 3 && prevCombo < 3) {
        this.progMissao('combo', 1);
      }
      if (this.combo >= 3) {
        this.moedas += 1;
        store.set('moedas', this.moedas);
      }
      hudDirty.v = true;
      this.flashCabeca = 1;
      this.expressaoOlhos = 'feliz';
      this.tempoExpressao = 30;
      this.progMissao('macas', 1);
      this.progMissao('pontos', 1);
      if (!this.comeuFalsa && this.pontos >= MIN_PONTOS_MISSAO_FALSA) {
        this.progMissao('falsa', this.pontos);
      }

      if (this.chefe) {
        this.chefe.vida--;
        if (this.chefe.vida <= 0) {
          const bossReward = this.modoJogo === 'boss_rush' ? 20 : 15;
          this.moedas += bossReward;
          this.explodir(ox + this.chefe.x * T + T / 2, oy + this.chefe.y * T + T / 2, '255,190,50', 56);
          this.chefe = null;
          this.telegraphSpots = [];
          this.queuedBossDrops = [];
          this.audio.explode();
          this.progMissao('chefe', 1);
          this.medo = 0;
          this.falsa = null;

          if (this.modoJogo === 'boss_rush') {
            this.bossRushDerrotados++;
            this.progMissao('boss_rush', 1);
            if (this.bossRushDerrotados % CENARIOS.length === 0) {
              this.moedas += 80;
              this.showToast(`Todos os ${CENARIOS.length} chefes derrotados! +80 moedas`);
            } else {
              this.showToast(`Chefe #${this.bossRushDerrotados} derrotado! +${bossReward} moedas`);
            }
            this.paredes = [];
            const nextCen = (this.cenarioAtual + 1) % CENARIOS.length;
            this.cenarioAnterior = this.cenarioAtual;
            this.cenarioAtual = nextCen;
            this.transicao = 0;
            this.flashTransicao = 1;
            this.initAmbient();
            this.bossRushNextSpawnTick = 7;
          } else {
            const bonus = this.celulaLivre();
            if (bonus) {
              this.dourada = {...bonus, vida: 150};
              this.audio.phase();
            }
            this.showToast(`Chefão derrotado! +${bossReward} moedas`);
          }
          store.set('moedas', this.moedas);
        } else {
          this.audio.bossHit();
        }
      }

      this.audio.eat();
      this.explodir(ox + this.comida.x * T + T / 2, oy + this.comida.y * T + T / 2, '255,140,140', 16);
      if (navigator.vibrate) navigator.vibrate(25);
      const velMinReal = this.upgrades.fria ? VEL_MIN_FRIA : VEL_MIN;
      if (this.velocidade > velMinReal) this.velocidade -= 2;

      this.comida = null;
      this.comida = this.celulaLivre();

      if (this.modoJogo !== 'boss_rush' && this.pontos >= 5 && this.pontos % 3 === 0 && this.paredes.length < 16) {
        const p = this.celulaLivre();
        if (p) this.paredes.push(p);
      }
      if (this.pontos >= 3 && !this.falsa && Math.random() < 0.55) {
        const c = this.celulaLivre();
        if (c) this.falsa = {...c, vida: 70, nascimento: performance.now()};
      }
      if (this.pontos >= 4 && Math.random() < 0.15 && !this.dourada) {
        const c = this.celulaLivre();
        if (c) this.dourada = {...c, vida: 60};
      }
      if (this.pontos >= 6 && Math.random() < 0.14 && !this.verde) {
        const c = this.celulaLivre();
        if (c) this.verde = {...c, vida: 80};
      }
      if (this.pontos >= 3 && !this.fantasma && this.fantasmaTicks <= 0 && Math.random() < 0.1) {
        const c = this.celulaLivre();
        if (c) this.fantasma = {...c, vida: 75};
      }
      if (this.pontos >= 4 && !this.chuvaMoedaItem && Math.random() < 0.085) {
        const c = this.celulaLivre();
        if (c) this.chuvaMoedaItem = {...c, vida: 70};
      }
      // Lucky upgrade genuinely adds +20% coin spawn chance on apple eat
      if (this.upgrades.sortuda && !this.moeda && !this.chefe && Math.random() < 0.2) {
        const c = this.celulaLivre();
        if (c) this.moeda = {...c, vida: 120};
      }
      if (this.pontos % DIGESTAO_A_CADA === 0 && this.cobra.length > 6) {
        this.encolherCobra(1);
      }
      if (this.modoJogo === 'classico') {
        const novo = (this.cenarioSelecionado + Math.floor(this.pontos / 10)) % CENARIOS.length;
        if (novo !== this.cenarioAtual) {
          this.cenarioAnterior = this.cenarioAtual;
          this.cenarioAtual = novo;
          this.transicao = 0;
          this.flashTransicao = 1;
          this.audio.phase();
          this.initAmbient();
        }
      }
      this.cobraAnt.push({...this.cobraAnt[this.cobraAnt.length - 1]});
    } else {
      this.cobra.pop();
    }

    if (this.moeda) {
      this.moeda.vida--;
      if (cab.x === this.moeda.x && cab.y === this.moeda.y) {
        const gain = (this.upgrades.moeda_dupla ? 2 : 1) + (this.combo >= 3 ? 1 : 0);
        this.moedas += gain;
        store.set('moedas', this.moedas);
        this.moeda = null;
        this.audio.coin();
        this.progMissao('moedas', 1);
        this.explodir(ox + cab.x * T + T / 2, oy + cab.y * T + T / 2, '255,210,60', this.upgrades.moeda_dupla ? 26 : 18);
        if (navigator.vibrate) navigator.vibrate(15);
        hudDirty.v = true;
      } else if (this.moeda.vida <= 0) {
        this.moeda = null;
      }
    }

    // Collect & expire Coin Rain / Weather extra coins
    if (this.moedasExtras.length > 0) {
      this.moedasExtras = this.moedasExtras.filter((m) => {
        m.vida--;
        if (cab.x === m.x && cab.y === m.y) {
          const gain = this.upgrades.moeda_dupla ? 2 : 1;
          this.moedas += gain;
          store.set('moedas', this.moedas);
          this.audio.coin();
          this.progMissao('moedas', 1);
          this.explodir(ox + cab.x * T + T / 2, oy + cab.y * T + T / 2, '255,220,80', 16);
          if (navigator.vibrate) navigator.vibrate(12);
          hudDirty.v = true;
          return false;
        }
        return m.vida > 0;
      });
    }

    if (this.pontos > 0 && this.pontos % 5 === 0 && this.pontos !== this.ultimoDrop && !this.moeda && !this.chefe) {
      const c = this.celulaLivre();
      if (c) {
        this.moeda = {...c, vida: this.upgrades.sortuda ? 120 : 90};
      }
      this.ultimoDrop = this.pontos;
    }

    if (this.fantasma) {
      this.fantasma.vida--;
      if (cab.x === this.fantasma.x && cab.y === this.fantasma.y) {
        this.fantasma = null;
        this.fantasmaTicks = 30;
        this.audio.ghost();
        this.progMissao('fantasma', 1);
        this.explodir(ox + cab.x * T + T / 2, oy + cab.y * T + T / 2, '145,235,255', 24);
        this.showToast('Modo Fantasma! Atravesse obstáculos');
        if (navigator.vibrate) navigator.vibrate([15, 25, 15]);
        hudDirty.v = true;
      } else if (this.fantasma.vida <= 0) {
        this.fantasma = null;
      }
    }

    if (this.chuvaMoedaItem) {
      this.chuvaMoedaItem.vida--;
      if (cab.x === this.chuvaMoedaItem.x && cab.y === this.chuvaMoedaItem.y) {
        this.chuvaMoedaItem = null;
        this.spawnCoinRain(6);
        this.audio.coin();
        this.audio.phase();
        this.explodir(ox + cab.x * T + T / 2, oy + cab.y * T + T / 2, '255,225,90', 26);
        this.showToast('Chuva de Moedas! Colete rápido');
        if (navigator.vibrate) navigator.vibrate([20, 20, 20]);
        hudDirty.v = true;
      } else if (this.chuvaMoedaItem.vida <= 0) {
        this.chuvaMoedaItem = null;
      }
    }

    if (this.dourada) {
      this.dourada.vida--;
      if (cab.x === this.dourada.x && cab.y === this.dourada.y) {
        this.pontos += 5;
        this.moedas += 3;
        store.set('moedas', this.moedas);
        this.dourada = null;
        this.audio.phase();
        this.expressaoOlhos = 'feliz';
        this.tempoExpressao = 60;
        this.progMissao('pontos', 5);
        this.progMissao('dourada', 1);
        if (!this.comeuFalsa && this.pontos >= MIN_PONTOS_MISSAO_FALSA) {
          this.progMissao('falsa', this.pontos);
        }
        this.explodir(ox + cab.x * T + T / 2, oy + cab.y * T + T / 2, '255,230,120', 30);
        if (navigator.vibrate) navigator.vibrate([20, 30, 20]);
        hudDirty.v = true;
      } else if (this.dourada.vida <= 0) {
        this.dourada = null;
      }
    }

    if (this.verde) {
      this.verde.vida--;
      if (cab.x === this.verde.x && cab.y === this.verde.y) {
        const qtd = this.quantoEncolher();
        this.encolherCobra(qtd);
        this.verde = null;
        this.lenta = LENTA_TICKS_VERDE;
        this.audio.shrink();
        this.expressaoOlhos = 'sonolento';
        this.tempoExpressao = 40;
        this.explodir(ox + cab.x * T + T / 2, oy + cab.y * T + T / 2, '120,220,140', 22 + qtd * 2);
        this.progMissao('verde', 1);
        if (navigator.vibrate) navigator.vibrate(25);
        hudDirty.v = true;
      } else if (this.verde.vida <= 0) {
        this.verde = null;
      }
    }

    if (this.lenta > 0) {
      this.lenta--;
      if (this.lenta === 0) hudDirty.v = true;
    }

    if (!this.chefe) {
      if (this.modoJogo === 'boss_rush') {
        if (this.bossRushNextSpawnTick > 0) {
          this.bossRushNextSpawnTick--;
        }
        if (this.bossRushNextSpawnTick <= 0) {
          this.spawnBiomeBoss(hudDirty);
        }
      } else if (this.pontos >= this.proximoChefe) {
        this.spawnBiomeBoss(hudDirty);
        while (this.proximoChefe <= this.pontos) {
          this.proximoChefe += 10;
        }
      }
    }

    if (this.chefe) {
      this.tickChefe++;
      this.chefe.poderTick++;
      const boss = this.chefe;
      const cobraRef = this.cobra;
      const head = cobraRef[0];
      const canStepBoss = (nx: number, ny: number) =>
        nx >= 0 &&
        ny >= 0 &&
        nx < COLS &&
        ny < ROWS &&
        !cobraRef.some((p) => p.x === nx && p.y === ny) &&
        !this.paredes.some((p) => p.x === nx && p.y === ny) &&
        !(this.comida && this.comida.x === nx && this.comida.y === ny) &&
        !(this.moeda && this.moeda.x === nx && this.moeda.y === ny) &&
        !(this.falsa && this.falsa.x === nx && this.falsa.y === ny) &&
        !(this.verde && this.verde.x === nx && this.verde.y === ny) &&
        !(this.dourada && this.dourada.x === nx && this.dourada.y === ny);

      const safeHazardSpot = (originX: number, originY: number, maxDist: number): Vec2 | null => {
        for (let attempt = 0; attempt < 24; attempt++) {
          const rx = originX + Math.floor(Math.random() * (maxDist * 2 + 1)) - maxDist;
          const ry = originY + Math.floor(Math.random() * (maxDist * 2 + 1)) - maxDist;
          if (
            rx >= 0 &&
            ry >= 0 &&
            rx < COLS &&
            ry < ROWS &&
            !(rx === boss.x && ry === boss.y) &&
            Math.hypot(rx - head.x, ry - head.y) >= 2.3 &&
            canStepBoss(rx, ry) &&
            !this.queuedBossDrops.some((q) => q.x === rx && q.y === ry)
          ) {
            return {x: rx, y: ry};
          }
        }
        return null;
      };

      const prevX = boss.x;
      const prevY = boss.y;
      const intervalo = boss.fase === 1 ? 5 : boss.fase === 2 ? 3 : 2;
      if (this.tickChefe % intervalo === 0) {
        const dx = Math.sign(head.x - boss.x);
        const dy = Math.sign(head.y - boss.y);
        let opcoes: Vec2[];
        if (Math.random() < 0.25) {
          opcoes = [
            {x: 1, y: 0},
            {x: -1, y: 0},
            {x: 0, y: 1},
            {x: 0, y: -1},
          ].sort(() => Math.random() - 0.5);
        } else {
          opcoes = [];
          if (Math.abs(head.x - boss.x) >= Math.abs(head.y - boss.y)) {
            if (dx) opcoes.push({x: dx, y: 0});
            if (dy) opcoes.push({x: 0, y: dy});
          } else {
            if (dy) opcoes.push({x: 0, y: dy});
            if (dx) opcoes.push({x: dx, y: 0});
          }
          opcoes.push({x: 1, y: 0}, {x: -1, y: 0}, {x: 0, y: 1}, {x: 0, y: -1});
        }
        for (const d of opcoes) {
          const nx = boss.x + d.x;
          const ny = boss.y + d.y;
          if (canStepBoss(nx, ny)) {
            boss.x = nx;
            boss.y = ny;
            boss.dir = d;
            break;
          }
        }
      }

      // Telegraph boss signature power ~1 second (6 ticks) before unleashing!
      const powerCd = boss.fase === 1 ? 18 : boss.fase === 2 ? 13 : 9;
      const telegraphLead = 6;
      const telegraphStart = Math.max(1, powerCd - telegraphLead);

      if (boss.poderTick === telegraphStart) {
        this.telegraphSpots = [];
        this.queuedBossDrops = [];
        if (
          boss.tipo === 'guardiao' ||
          boss.tipo === 'glacial' ||
          boss.tipo === 'magma' ||
          boss.tipo === 'hidra' ||
          boss.tipo === 'prisma' ||
          boss.tipo === 'sol' ||
          boss.tipo === 'leviata' ||
          boss.tipo === 'kitsune' ||
          boss.tipo === 'virus' ||
          boss.tipo === 'grifo' ||
          boss.tipo === 'automato'
        ) {
          const count =
            boss.tipo === 'glacial' || boss.tipo === 'prisma' || boss.tipo === 'virus' || boss.tipo === 'automato'
              ? boss.fase >= 2
                ? 2
                : 1
              : boss.fase === 3
                ? 2
                : 1;
          const rad = boss.tipo === 'glacial' || boss.tipo === 'prisma' || boss.tipo === 'virus' ? 2 : 3;
          for (let k = 0; k < count && this.paredes.length + k < 22; k++) {
            const spot = safeHazardSpot(boss.x, boss.y, rad);
            if (spot) {
              this.queuedBossDrops.push(spot);
              this.telegraphSpots.push({x: spot.x, y: spot.y, tipo: boss.tipo, progress: 0.05});
            }
          }
        }
        if (
          boss.tipo === 'escorpiao' ||
          boss.tipo === 'grifo' ||
          boss.tipo === 'leviata' ||
          (boss.tipo === 'sol' && boss.fase >= 2)
        ) {
          const ddx = Math.abs(head.x - boss.x) >= Math.abs(head.y - boss.y) ? Math.sign(head.x - boss.x) : 0;
          const ddy = ddx === 0 ? Math.sign(head.y - boss.y) : 0;
          for (let step = 1; step <= 2; step++) {
            const tx = boss.x + ddx * step;
            const ty = boss.y + ddy * step;
            if (tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS) {
              this.telegraphSpots.push({x: tx, y: ty, tipo: boss.tipo, progress: 0.05});
            }
          }
        }
        if (boss.tipo === 'espectro' || boss.tipo === 'prisma' || boss.tipo === 'kitsune' || boss.tipo === 'virus') {
          this.telegraphSpots.push({x: boss.x, y: boss.y, tipo: boss.tipo, progress: 0.05});
        }
      } else if (boss.poderTick > telegraphStart && boss.poderTick < powerCd) {
        const p = Math.min(1, (boss.poderTick - telegraphStart) / Math.max(1, powerCd - telegraphStart));
        this.telegraphSpots.forEach((s) => {
          s.progress = p;
        });
      }

      if (boss.poderTick >= powerCd) {
        boss.poderTick = 0;
        boss.poderFlash = 1;
        this.audio.bossPower(boss.tipo);
        const bxPx = ox + boss.x * T + T / 2;
        const byPx = oy + boss.y * T + T / 2;

        const spawnQueuedWalls = (estilo: WallCell['estilo'], vida: number, rgb: string, fogo = false) => {
          const targets = this.queuedBossDrops.length ? this.queuedBossDrops : [];
          targets.forEach((spot) => {
            if (this.paredes.length < 22 && !cobraRef.some((p) => p.x === spot.x && p.y === spot.y)) {
              this.paredes.push({x: spot.x, y: spot.y, estilo, vida, ...(fogo ? {fogo: true} : {})});
              this.explodir(ox + spot.x * T + T / 2, oy + spot.y * T + T / 2, rgb, 14);
            }
          });
        };

        const dashTowardHead = (steps: number, rgb: string) => {
          const ddx = Math.abs(head.x - boss.x) >= Math.abs(head.y - boss.y) ? Math.sign(head.x - boss.x) : 0;
          const ddy = ddx === 0 ? Math.sign(head.y - boss.y) : 0;
          if (ddx !== 0 || ddy !== 0) {
            for (let step = 0; step < steps; step++) {
              const nx = boss.x + ddx;
              const ny = boss.y + ddy;
              if (canStepBoss(nx, ny)) {
                boss.x = nx;
                boss.y = ny;
                boss.dir = {x: ddx, y: ddy};
                this.explodir(ox + nx * T + T / 2, oy + ny * T + T / 2, rgb, 10);
              }
            }
          }
        };

        if (boss.tipo === 'guardiao') {
          spawnQueuedWalls('raiz', 9, '104,196,82');
          this.explodir(bxPx, byPx, '124,218,86', 16);
        } else if (boss.tipo === 'escorpiao') {
          dashTowardHead(2, '244,194,96');
          if (!this.falsa) {
            const bait = this.celulaLivre();
            if (bait) this.falsa = {...bait, vida: 55, nascimento: performance.now()};
          }
        } else if (boss.tipo === 'glacial') {
          const dist = Math.hypot(head.x - boss.x, head.y - boss.y);
          if (dist <= 4.6) {
            this.lenta = Math.max(this.lenta, 10);
            hudDirty.v = true;
          }
          spawnQueuedWalls('gelo', 8, '135,228,255');
          this.explodir(bxPx, byPx, '175,240,255', 22);
        } else if (boss.tipo === 'magma') {
          spawnQueuedWalls('fogo', 8, '255,120,24', true);
          this.explodir(bxPx, byPx, '255,165,42', 20);
        } else if (boss.tipo === 'hidra') {
          spawnQueuedWalls('veneno', 9, '102,245,120');
          if (!this.falsa) {
            const bait = this.celulaLivre();
            if (bait) this.falsa = {...bait, vida: 55, nascimento: performance.now()};
          }
          this.explodir(bxPx, byPx, '78,232,140', 18);
        } else if (boss.tipo === 'prisma') {
          spawnQueuedWalls('cristal', 8, '212,132,255');
          this.explodir(bxPx, byPx, '224,138,255', 18);
          for (let attempt = 0; attempt < 24; attempt++) {
            const rx = boss.x + Math.floor(Math.random() * 7) - 3;
            const ry = boss.y + Math.floor(Math.random() * 7) - 3;
            if (Math.hypot(rx - boss.x, ry - boss.y) >= 2 && Math.hypot(rx - head.x, ry - head.y) >= 2.6 && canStepBoss(rx, ry)) {
              boss.x = rx;
              boss.y = ry;
              this.explodir(ox + rx * T + T / 2, oy + ry * T + T / 2, '112,242,255', 18);
              break;
            }
          }
        } else if (boss.tipo === 'sol') {
          spawnQueuedWalls('solar', 9, '255,212,72');
          if (boss.fase >= 2) {
            dashTowardHead(2, '255,220,92');
          }
          this.explodir(bxPx, byPx, '255,220,92', 22);
        } else if (boss.tipo === 'leviata') {
          // Abismo: coral reefs + abyssal surge
          spawnQueuedWalls('coral', 9, '34,211,238');
          dashTowardHead(2, '56,189,248');
          this.explodir(bxPx, byPx, '34,211,238', 22);
        } else if (boss.tipo === 'kitsune') {
          // Sakura: bamboo illusion + bait apple + spirit dash
          spawnQueuedWalls('bambu', 9, '244,114,182');
          if (!this.falsa) {
            const bait = this.celulaLivre();
            if (bait) this.falsa = {...bait, vida: 55, nascimento: performance.now()};
          }
          for (let attempt = 0; attempt < 24; attempt++) {
            const rx = boss.x + Math.floor(Math.random() * 7) - 3;
            const ry = boss.y + Math.floor(Math.random() * 7) - 3;
            if (Math.hypot(rx - boss.x, ry - boss.y) >= 2 && Math.hypot(rx - head.x, ry - head.y) >= 2.8 && canStepBoss(rx, ry)) {
              boss.x = rx;
              boss.y = ry;
              this.explodir(ox + rx * T + T / 2, oy + ry * T + T / 2, '251,182,206', 18);
              break;
            }
          }
        } else if (boss.tipo === 'virus') {
          // Cyber: neon firewall + glitch teleport
          spawnQueuedWalls('neon', 8, '0,245,212');
          this.explodir(bxPx, byPx, '244,63,142', 18);
          for (let attempt = 0; attempt < 28; attempt++) {
            const rx = Math.floor(Math.random() * COLS);
            const ry = Math.floor(Math.random() * ROWS);
            if (Math.hypot(rx - head.x, ry - head.y) >= 3.0 && canStepBoss(rx, ry)) {
              boss.x = rx;
              boss.y = ry;
              this.explodir(ox + rx * T + T / 2, oy + ry * T + T / 2, '0,245,212', 20);
              break;
            }
          }
        } else if (boss.tipo === 'grifo') {
          // Nuvens: cloud lightning pillars + wind dash
          spawnQueuedWalls('nuvem', 8, '250,204,21');
          dashTowardHead(2, '224,242,254');
          this.explodir(bxPx, byPx, '250,204,21', 22);
        } else if (boss.tipo === 'automato') {
          // Relógio: iron gears + hot steam blast
          spawnQueuedWalls('ferro', 9, '245,158,11');
          this.explodir(bxPx, byPx, '245,158,11', 22);
        } else {
          this.explodir(bxPx, byPx, '136,110,255', 20);
          for (let attempt = 0; attempt < 36; attempt++) {
            const rx = Math.floor(Math.random() * COLS);
            const ry = Math.floor(Math.random() * ROWS);
            if (Math.hypot(rx - head.x, ry - head.y) >= 3.2 && canStepBoss(rx, ry)) {
              boss.x = rx;
              boss.y = ry;
              this.explodir(ox + rx * T + T / 2, oy + ry * T + T / 2, '118,242,255', 22);
              break;
            }
          }
        }

        this.telegraphSpots = [];
        this.queuedBossDrops = [];
      }

      if (
        (boss.tipo === 'magma' || boss.tipo === 'automato') &&
        boss.fase >= 2 &&
        (prevX !== boss.x || prevY !== boss.y) &&
        Math.random() < (boss.fase === 3 ? 0.45 : 0.22) &&
        this.paredes.length < 22 &&
        canStepBoss(prevX, prevY)
      ) {
        if (boss.tipo === 'magma') {
          this.paredes.push({x: prevX, y: prevY, fogo: true, estilo: 'fogo', vida: 7});
        } else {
          this.paredes.push({x: prevX, y: prevY, estilo: 'ferro', vida: 7});
        }
      }

      const nextFase: 1 | 2 | 3 = boss.vida >= 3 ? 1 : boss.vida === 2 ? 2 : 3;
      if (nextFase !== boss.fase) {
        boss.fase = nextFase;
        boss.poderFlash = 1;
        hudDirty.v = true;
      }
    }

    this.paredes = this.paredes.filter((p) => p.vida === undefined || p.vida-- > 0);

    if (this.falsa) {
      this.falsa.vida--;
      if (this.falsa.vida <= 0) this.falsa = null;
    }

    if (!this.chefe && this.medo > 0) {
      this.medo = Math.max(0, this.medo - 0.05);
      if (this.medo <= 0 && this.expressaoOlhos === 'raiva') {
        this.expressaoOlhos = 'normal';
        this.tempoExpressao = 0;
      }
    }

    if (this.tempoExpressao > 0) {
      this.tempoExpressao--;
      if (this.tempoExpressao === 0 && this.expressaoOlhos !== 'raiva') {
        this.expressaoOlhos = 'normal';
      }
    }

    if (this.falsa && this.cobra && this.cobra.length > 0) {
      const dist = Math.hypot(this.falsa.x - this.cobra[0].x, this.falsa.y - this.cobra[0].y);
      if (dist < 2.5) {
        this.audio.alertWithCooldown(performance.now());
      }
    }

    if (hudDirty.v) {
      this.emitSnapshot();
    }
  }

  private loop = (agora: number): void => {
    const dtMs = Math.min(50, Math.max(0, agora - this.ultimoFrame));
    const dtFactor = dtMs / 16.6667;
    this.ultimoFrame = agora;

    // Shattered pieces physics
    if (this.cobraDespedacada && this.cobraMorta.length > 0) {
      const chaoY = this.metrics.oy + this.metrics.T * this.metrics.ROWS - 10;
      this.cobraMorta.forEach((p) => {
        p.vy += 0.35 * dtFactor;
        p.vx *= Math.pow(0.99, dtFactor);
        p.x += p.vx * dtFactor;
        p.y += p.vy * dtFactor;
        p.rot += p.rotVel * dtFactor;
        if (p.y > chaoY) {
          p.y = chaoY;
          p.vy = -p.vy * 0.3;
          p.vx *= 0.7;
          p.rotVel *= 0.6;
          p.noChao = true;
          if (Math.abs(p.vy) < 1.5) {
            p.vy = 0;
            p.rotVel *= 0.9;
          }
        }
        if (p.x < 20) {
          p.x = 20;
          p.vx = -p.vx * 0.5;
        }
        if (p.x > this.metrics.W - 20) {
          p.x = this.metrics.W - 20;
          p.vx = -p.vx * 0.5;
        }
        if (p.noChao && Math.abs(p.vy) < 0.5) {
          p.vida -= 0.004 * dtFactor;
        }
      });
      this.cobraMorta = this.cobraMorta.filter((p) => p.vida > 0);
    }

    // Game simulation step with dash speed burst, slow effect & nevasca weather speed applied
    const weatherSlow = this.eventoClima?.kind === 'nevasca' ? 26 : 0;
    const stepInterval =
      this.dashRemaining > 0
        ? 46
        : this.velocidade + (this.lenta > 0 ? LENTA_BONUS_MS : 0) + weatherSlow;
    if (this.estado === 'jogando' && agora - this.ultimoTick >= stepInterval) {
      this.ultimoTick = agora;
      this.passo();
    }

    // Smooth visual animations
    if (this.transicao < 1) this.transicao = Math.min(1, this.transicao + 0.02 * dtFactor);
    if (this.progresso < 1) this.progresso = Math.min(1, this.progresso + dtMs / Math.max(40, stepInterval));
    if (this.zoomChefe > 0) this.zoomChefe = Math.max(0, this.zoomChefe - 0.04 * dtFactor);
    if (this.chefe && this.chefe.poderFlash > 0) {
      this.chefe.poderFlash = Math.max(0, this.chefe.poderFlash - 0.045 * dtFactor);
    }
    if (this.tremor > 0) this.tremor = Math.max(0, this.tremor - 0.6 * dtFactor);
    if (this.flashCabeca > 0) this.flashCabeca = Math.max(0, this.flashCabeca - 0.08 * dtFactor);
    if (this.flashTransicao > 0) this.flashTransicao = Math.max(0, this.flashTransicao - 0.05 * dtFactor);

    if (this.estado === 'jogando') {
      this.piscar = Math.max(0, this.piscar - 0.1 * dtFactor);
      if (agora > this.proximoPiscar && this.piscar <= 0) {
        this.piscar = 1;
        this.proximoPiscar = agora + 2500 + Math.random() * 3000;
      }
      // Also check poison alert smoothly while moving between ticks
      if (this.falsa && this.cobra && this.cobra.length > 0) {
        const dist = Math.hypot(this.falsa.x - this.cobra[0].x, this.falsa.y - this.cobra[0].y);
        if (dist < 2.5) {
          this.audio.alertWithCooldown(agora);
        }
      }
    }

    if (this.estado !== 'pausa') {
      this.atualizarAmbiente(dtFactor, agora);
      this.rastroCabeca.forEach((r) => {
        r.vida -= 0.08 * dtFactor;
      });
      this.rastroCabeca = this.rastroCabeca.filter((r) => r.vida > 0);
      this.rastroChao.forEach((t) => {
        t.vida -= 0.0042 * dtFactor;
      });
      this.rastroChao = this.rastroChao.filter((t) => t.vida > 0);
      this.particulas.forEach((p) => {
        if (p.tipo === 'sangue') {
          p.vy += 0.15 * dtFactor;
          p.vx *= Math.pow(0.98, dtFactor);
        }
        p.x += p.vx * dtFactor;
        p.y += p.vy * dtFactor;
        p.vida -= 0.025 * dtFactor;
      });
      this.particulas = this.particulas.filter((p) => p.vida > 0);
    }

    renderFrame(this.ctx, {
      metrics: this.metrics,
      agora,
      cenarioAtual: this.cenarioAtual,
      cenarioAnterior: this.cenarioAnterior,
      transicao: this.transicao,
      tremor: this.tremor,
      zoomChefe: this.zoomChefe,
      flashTransicao: this.flashTransicao,
      flashCabeca: this.flashCabeca,
      piscar: this.piscar,
      expressaoOlhos: this.expressaoOlhos,
      escudo: this.escudo,
      invencivelTicks: this.invencivelTicks,
      lenta: this.lenta,
      fantasmaTicks: this.fantasmaTicks,
      dashTicks: this.dashRemaining,
      combo: this.combo,
      skinDef: SKINS[this.skin],
      cobra: this.cobra,
      cobraAnt: this.cobraAnt,
      progresso: this.progresso,
      dir: this.dir,
      comida: this.comida,
      falsa: this.falsa,
      verde: this.verde,
      moeda: this.moeda,
      dourada: this.dourada,
      fantasma: this.fantasma,
      chuvaMoedaItem: this.chuvaMoedaItem,
      moedasExtras: this.moedasExtras,
      chefe: this.chefe,
      telegraphSpots: this.telegraphSpots,
      eventoClima: this.eventoClima,
      paredes: this.paredes,
      cobraDespedacada: this.cobraDespedacada,
      cobraMorta: this.cobraMorta,
      rastroCabeca: this.rastroCabeca,
      rastroChao: this.rastroChao,
      particulas: this.particulas,
      ambiente: this.ambiente,
      upgrades: this.upgrades,
      emJogo: this.estado === 'jogando',
    });

    this.rafId = requestAnimationFrame(this.loop);
  };
}
