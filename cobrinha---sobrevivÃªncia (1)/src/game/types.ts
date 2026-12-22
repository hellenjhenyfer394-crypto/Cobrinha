export type GameState = 'inicio' | 'jogando' | 'pausa' | 'fim' | 'skins' | 'loja' | 'missoes' | 'biomas';
export type GameMode = 'classico' | 'boss_rush';

export type ScaleName = 'maior' | 'menor' | 'arabe' | 'grave' | 'zen' | 'synth' | 'abismo';
export type AmbientType =
  | 'folha'
  | 'areia'
  | 'neve'
  | 'cinza'
  | 'estrela'
  | 'esporo'
  | 'cristal'
  | 'dourado'
  | 'bolha'
  | 'petala'
  | 'pixel'
  | 'pena'
  | 'vapor';
export type BorderType =
  | 'grama'
  | 'cacto'
  | 'gelo'
  | 'lava'
  | 'nevoa'
  | 'pantano'
  | 'cristal'
  | 'ruinas'
  | 'abismo'
  | 'sakura'
  | 'cyber'
  | 'nuvens'
  | 'relogio';
export type EyeExpression = 'normal' | 'feliz' | 'sonolento' | 'raiva';
export type AppleKind = 'normal' | 'falsa' | 'verde' | 'dourada';

export interface Vec2 {
  x: number;
  y: number;
}

export type SkinPattern =
  | 'losango'
  | 'listras'
  | 'aneis'
  | 'escamas'
  | 'brilho'
  | 'plasma'
  | 'gelo'
  | 'sakura'
  | 'cyber'
  | 'arcoiris';
export type SkinRarity = 'comum' | 'rara' | 'epica' | 'lendaria';

export interface SkinDef {
  nome: string;
  a: string;
  b: string;
  barriga: string;
  mancha: string;
  olho: string;
  custo: number;
  raridade: SkinRarity;
  padrao: SkinPattern;
}

export interface BorderTuft {
  lado: number;
  p: number;
  h: number;
  f?: number;
  c?: number;
}

export interface ScenarioDef {
  nome: string;
  custo: number;
  fundoA: string;
  fundoB: string;
  terraA: string;
  terraB: string;
  manchas: string;
  pedra: string;
  borda: BorderType;
  bordaCor: string;
  bordaCor2: string;
  escala: ScaleName;
  amb: AmbientType;
  corSombra: string;
  rastroCor: string;
  tufos?: BorderTuft[] | null;
  textura?: HTMLCanvasElement | null;
  texturaW?: number;
  texturaH?: number;
}

export type UpgradeCategory = 'sobrevivencia' | 'tesouros';

export interface UpgradeDef {
  id: 'ima' | 'casca' | 'sortuda' | 'fria' | 'ima_moeda' | 'escudo_extra' | 'detector' | 'moeda_dupla' | 'rastro_brilho';
  nome: string;
  custo: number;
  desc: string;
  categoria: UpgradeCategory;
}

export type UpgradesMap = Partial<Record<UpgradeDef['id'], boolean>>;

export type MissionId =
  | 'macas'
  | 'tempo'
  | 'moedas'
  | 'chefe'
  | 'falsa'
  | 'pontos'
  | 'verde'
  | 'dourada'
  | 'combo'
  | 'dash'
  | 'fantasma'
  | 'boss_rush';

export interface MissionItem {
  id: MissionId;
  alvo: number;
  desc: string;
  rec: number;
  prog: number;
  feito: boolean;
}

export interface MissionsData {
  dia: string;
  itens: MissionItem[];
  bonusResgatado?: boolean;
}

export interface TimedCell extends Vec2 {
  vida: number;
  nascimento?: number;
}

export type BossType =
  | 'guardiao'
  | 'escorpiao'
  | 'glacial'
  | 'magma'
  | 'espectro'
  | 'hidra'
  | 'prisma'
  | 'sol'
  | 'leviata'
  | 'kitsune'
  | 'virus'
  | 'grifo'
  | 'automato';

export interface WallCell extends Vec2 {
  fogo?: boolean;
  estilo?: 'fogo' | 'raiz' | 'gelo' | 'veneno' | 'cristal' | 'solar' | 'coral' | 'bambu' | 'neon' | 'nuvem' | 'ferro';
  vida?: number;
}

export interface BossEntity extends Vec2 {
  tipo: BossType;
  nome: string;
  vida: number;
  fase: 1 | 2 | 3;
  dir: Vec2;
  poderTick: number;
  poderFlash: number;
}

export interface BossTelegraphCell extends Vec2 {
  tipo: BossType;
  progress: number;
}

export type WeatherEventKind = 'chuva_verde' | 'nevasca' | 'meteoro' | 'brisa_dourada';

export interface WeatherEventState {
  kind: WeatherEventKind;
  label: string;
  ticksLeft: number;
  maxTicks: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  cor: string;
  tipo?: 'sangue' | 'pedaco';
  tamanho?: number;
  rotacao?: number;
  rotVel?: number;
}

export interface TrailDot {
  x: number;
  y: number;
  vida: number;
  tipo: AmbientType;
}

export interface GroundTrack {
  x: number;
  y: number;
  ang: number;
  vida: number;
  tipo: AmbientType;
}

export interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fase: number;
  tam: number;
  tipo: AmbientType;
  rot: number;
  cor: number;
  camada?: 0 | 1;
  subtipo?: number;
}

export interface DeadPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  rotVel: number;
  larg: number;
  comp: number;
  vida: number;
  corA: string;
  corB: string;
  corMancha: string;
  corBarriga: string;
  noChao: boolean;
  ehCabeca: boolean;
}

export interface UISnapshot {
  estado: GameState;
  modoJogo: GameMode;
  pontos: number;
  recorde: number;
  recordeBossRush: number;
  novoRecorde: boolean;
  moedas: number;
  escudo: number;
  lentaAtiva: boolean;
  fantasmaTicks: number;
  combo: number;
  dashPronto: boolean;
  dashPct: number;
  eventoClima: string | null;
  chefeAtivo: boolean;
  chefeVida: number;
  chefeFase: 1 | 2 | 3;
  chefeNome: string;
  chefeTipo: BossType;
  bossRushDerrotados: number;
  somLigado: boolean;
  volume: number;
  skin: number;
  desbloqueadas: number[];
  upgrades: UpgradesMap;
  cenarioAtual: number;
  cenarioNome: string;
  cenarioSelecionado: number;
  biomasDesbloqueados: number[];
  recordesCenario: number[];
  missoes: MissionsData;
  morreuFalsa: boolean;
  toast: string | null;
}
