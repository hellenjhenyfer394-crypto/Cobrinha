import type {
  AmbientParticle,
  BossEntity,
  BossTelegraphCell,
  DeadPiece,
  EyeExpression,
  GroundTrack,
  Particle,
  SkinDef,
  TimedCell,
  TrailDot,
  UpgradesMap,
  Vec2,
  WallCell,
  WeatherEventState,
} from '../../types';

export interface BoardMetrics {
  W: number;
  H: number;
  T: number;
  COLS: number;
  ROWS: number;
  ox: number;
  oy: number;
  topo: number;
}

export interface RenderPayload {
  metrics: BoardMetrics;
  agora: number;
  cenarioAtual: number;
  cenarioAnterior: number;
  transicao: number;
  tremor: number;
  zoomChefe: number;
  flashTransicao: number;
  flashCabeca: number;
  piscar: number;
  expressaoOlhos: EyeExpression;
  escudo: number;
  invencivelTicks: number;
  lenta: number;
  fantasmaTicks?: number;
  dashTicks?: number;
  combo?: number;
  skinDef: SkinDef;
  cobra: Vec2[] | null;
  cobraAnt: Vec2[];
  progresso: number;
  dir: Vec2;
  comida: Vec2 | null;
  falsa: TimedCell | null;
  verde: TimedCell | null;
  moeda: TimedCell | null;
  dourada: TimedCell | null;
  fantasma?: TimedCell | null;
  chuvaMoedaItem?: TimedCell | null;
  moedasExtras?: TimedCell[];
  chefe: BossEntity | null;
  telegraphSpots?: BossTelegraphCell[];
  eventoClima?: WeatherEventState | null;
  paredes: WallCell[];
  cobraDespedacada: boolean;
  cobraMorta: DeadPiece[];
  rastroCabeca: TrailDot[];
  rastroChao?: GroundTrack[];
  particulas: Particle[];
  ambiente: AmbientParticle[];
  upgrades?: UpgradesMap;
  emJogo: boolean;
}
