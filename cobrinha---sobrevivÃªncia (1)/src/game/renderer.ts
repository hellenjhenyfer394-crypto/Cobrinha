import {CENARIOS} from './constants';
import type {
  AmbientParticle,
  AppleKind,
  BossEntity,
  BossTelegraphCell,
  BossType,
  DeadPiece,
  EyeExpression,
  GroundTrack,
  Particle,
  ScenarioDef,
  SkinDef,
  TimedCell,
  TrailDot,
  UpgradesMap,
  Vec2,
  WallCell,
  WeatherEventState,
} from './types';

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

function retRedondo(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function misturar(c1: string, c2: string, t: number): string {
  const p = (s: string) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const a = p(c1);
  const b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
}

export function drawSkinPreview(ctx: CanvasRenderingContext2D, cx: number, cy: number, S: SkinDef, scale = 1): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft feathered dual-layer ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.beginPath();
  ctx.ellipse(2, 16, 33, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(1, 14.5, 25, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rear coil with cylindrical gradient & scale texture
  const drawCoil = (px: number, py: number, r: number) => {
    const g = ctx.createRadialGradient(px - r * 0.32, py - r * 0.36, r * 0.1, px, py, r * 1.1);
    g.addColorStop(0, S.b);
    g.addColorStop(0.55, S.a);
    g.addColorStop(1, S.mancha);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();

    // Overlapping subtle scales
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 0.8;
    for (let s = -1; s <= 1; s++) {
      ctx.beginPath();
      ctx.arc(px + s * r * 0.28, py + r * 0.08, r * 0.3, -0.7, 0.7);
      ctx.stroke();
    }
    // Glossy spine sheen
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.ellipse(px - r * 0.12, py - r * 0.44, r * 0.46, r * 0.18, -0.15, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCoil(-18, 8.5, 9);
  drawCoil(-5, 4, 10.6);

  // Pattern-specific marking on mid coil
  ctx.globalAlpha = 0.72;
  if (S.padrao === 'listras') {
    ctx.strokeStyle = S.mancha;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, -8.5);
    ctx.lineTo(-4.5, 11);
    ctx.moveTo(-19, -0.5);
    ctx.lineTo(-16.5, 15.5);
    ctx.stroke();
  } else if (S.padrao === 'aneis') {
    ctx.strokeStyle = S.b;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(-5, 4, 4.5, 9.5, 0.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-18, 8.5, 3.8, 7.8, 0.15, 0, Math.PI * 2);
    ctx.stroke();
  } else if (S.padrao === 'gelo') {
    ctx.fillStyle = 'rgba(230,252,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(-5, -2);
    ctx.lineTo(-1.5, 4);
    ctx.lineTo(-5, 10);
    ctx.lineTo(-8.5, 4);
    ctx.closePath();
    ctx.fill();
  } else if (S.padrao === 'plasma') {
    const pg = ctx.createRadialGradient(-5, 4, 0, -5, 4, 11);
    pg.addColorStop(0, 'rgba(82,240,255,0.92)');
    pg.addColorStop(0.55, 'rgba(182,88,255,0.55)');
    pg.addColorStop(1, 'rgba(82,240,255,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(-5, 4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath();
    ctx.arc(-7, 2, 1.5, 0, Math.PI * 2);
    ctx.arc(-16, 7, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (S.padrao === 'brilho') {
    const bg = ctx.createRadialGradient(-5, 4, 0, -5, 4, 9);
    bg.addColorStop(0, 'rgba(255,250,190,0.88)');
    bg.addColorStop(1, 'rgba(255,190,40,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(-5, 4, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (S.padrao === 'escamas') {
    ctx.fillStyle = S.barriga;
    ctx.globalAlpha = 0.55;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.arc(-5 + k * 3.8, 3.5 + Math.abs(k) * 1.6, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (S.padrao === 'sakura') {
    ctx.fillStyle = '#fff1f5';
    ctx.globalAlpha = 0.85;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(-5 + Math.cos(a) * 3.8, 4 + Math.sin(a) * 3.8, 2.3, 1.4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-5, 4, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (S.padrao === 'cyber') {
    ctx.strokeStyle = S.b;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-19, 8);
    ctx.lineTo(-10, 8);
    ctx.lineTo(-6, 4);
    ctx.lineTo(1, 4);
    ctx.stroke();
    ctx.fillStyle = S.mancha;
    ctx.beginPath();
    ctx.arc(-5, 4, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (S.padrao === 'arcoiris') {
    const rb = ctx.createLinearGradient(-22, 0, 2, 12);
    rb.addColorStop(0, '#f43f5e');
    rb.addColorStop(0.25, '#facc15');
    rb.addColorStop(0.5, '#4ade80');
    rb.addColorStop(0.75, '#38bdf8');
    rb.addColorStop(1, '#c084fc');
    ctx.fillStyle = rb;
    ctx.beginPath();
    ctx.arc(-5, 4, 7.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = S.mancha;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-5.5, 0.5);
    ctx.lineTo(-9, 4);
    ctx.lineTo(-5.5, 7.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Sculpted head with directional sheen
  ctx.save();
  ctx.translate(12, -3);
  ctx.rotate(-0.12);
  const hg = ctx.createRadialGradient(-3, -4, 1.5, 0, 1, 13.5);
  hg.addColorStop(0, S.b);
  hg.addColorStop(0.62, S.a);
  hg.addColorStop(1, S.mancha);
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12.6, 9.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Head crown diamond plate
  ctx.fillStyle = S.mancha;
  ctx.globalAlpha = 0.68;
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(-5.5, -3.5);
  ctx.lineTo(-9.5, 0);
  ctx.lineTo(-5.5, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Glossy specular ridge
  ctx.fillStyle = 'rgba(255,255,255,0.36)';
  ctx.beginPath();
  ctx.ellipse(0, -5.2, 6.8, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gemstone eyes with slit pupil and dual glint
  [-1, 1].forEach((s) => {
    const ey = s * 5.2;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(4, ey, 4.1, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = S.olho;
    ctx.beginPath();
    ctx.ellipse(4, ey, 3.4, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f0f12';
    ctx.beginPath();
    ctx.ellipse(5, ey, 1.1, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(3.8, ey - 1.1, 0.95, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nostrils
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    ctx.arc(10.5, s * 2.1, 0.7, 0, Math.PI * 2);
    ctx.fill();
  });

  // Forked tongue
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(11.5, 0);
  ctx.lineTo(18, 0);
  ctx.moveTo(18, 0);
  ctx.lineTo(22, -2.5);
  ctx.moveTo(18, 0);
  ctx.lineTo(22, 2.5);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function desenharAmbiente(
  ctx: CanvasRenderingContext2D,
  ambiente: AmbientParticle[],
  agora: number,
  camadaAlvo?: 0 | 1,
): void {
  ambiente.forEach((p) => {
    const cam = p.camada ?? 0;
    if (camadaAlvo !== undefined && cam !== camadaAlvo) return;
    const sub = p.subtipo ?? 0;
    const depthAlpha = cam === 1 ? 0.92 : 0.78;

    if (p.tipo === 'folha') {
      if (sub === 1) {
        // Golden sunlit pollen mote
        const pulso = 0.45 + Math.sin(agora / 320 + p.fase) * 0.35;
        const r = p.tam * (cam === 1 ? 2.4 : 1.9);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(255,250,185,${pulso * depthAlpha})`);
        g.addColorStop(0.45, `rgba(235,225,120,${pulso * 0.45 * depthAlpha})`);
        g.addColorStop(1, 'rgba(235,225,120,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (sub === 2) {
        // Fluttering little butterfly
        const flap = 0.3 + Math.abs(Math.sin(agora / 75 + p.fase)) * 0.9;
        const flip = p.vx < 0 ? -1 : 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(flip, 1);
        const corAsa = p.cor > 0.55 ? 'rgba(255,232,120,0.88)' : p.cor > 0.25 ? 'rgba(255,248,230,0.86)' : 'rgba(180,235,255,0.85)';
        ctx.fillStyle = 'rgba(20,40,12,0.18)';
        ctx.beginPath();
        ctx.ellipse(2, 6, p.tam * 1.1, p.tam * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = corAsa;
        ctx.beginPath();
        ctx.ellipse(-p.tam * 0.15, -p.tam * 0.55 * flap, p.tam * 0.95, p.tam * 0.55 * flap, -0.45, 0, Math.PI * 2);
        ctx.ellipse(-p.tam * 0.1, p.tam * 0.45 * flap, p.tam * 0.72, p.tam * 0.42 * flap, 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(65,50,35,0.85)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.tam * 0.55, p.tam * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Drifting detailed leaf with shadow and vein
        ctx.save();
        ctx.translate(p.x, p.y);
        // Subtle projected ground shadow when floating above arena
        ctx.fillStyle = 'rgba(18,40,12,0.18)';
        ctx.beginPath();
        ctx.ellipse(3, 5, p.tam * 1.85, p.tam * 0.65, p.rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(p.rot);
        const tumble = 0.55 + Math.abs(Math.sin(agora / 500 + p.fase)) * 0.45;
        ctx.scale(1, tumble);
        const grad = ctx.createLinearGradient(-p.tam * 2.1, 0, p.tam * 2.1, 0);
        if (p.cor > 0.7) {
          // Warm golden leaf accent
          grad.addColorStop(0, `rgba(218,168,54,${0.72 * depthAlpha})`);
          grad.addColorStop(0.5, `rgba(242,202,88,${0.86 * depthAlpha})`);
          grad.addColorStop(1, `rgba(186,128,36,${0.72 * depthAlpha})`);
        } else {
          grad.addColorStop(0, `rgba(98,168,52,${0.72 * depthAlpha})`);
          grad.addColorStop(0.5, `rgba(162,218,92,${0.86 * depthAlpha})`);
          grad.addColorStop(1, `rgba(82,142,42,${0.72 * depthAlpha})`);
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-p.tam * 2.1, 0);
        ctx.quadraticCurveTo(0, -p.tam * 1.25, p.tam * 2.1, 0);
        ctx.quadraticCurveTo(0, p.tam * 1.25, -p.tam * 2.1, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,220,0.45)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-p.tam * 1.6, 0);
        ctx.lineTo(p.tam * 1.7, 0);
        ctx.stroke();
        ctx.restore();
      }
    } else if (p.tipo === 'areia') {
      if (sub === 1) {
        // Diagonal sweeping wind dust streak
        const a = (0.14 + Math.sin(agora / 480 + p.fase) * 0.09) * depthAlpha;
        const g = ctx.createLinearGradient(p.x - p.tam, p.y + p.tam * 0.14, p.x + p.tam, p.y - p.tam * 0.14);
        g.addColorStop(0, 'rgba(255,232,182,0)');
        g.addColorStop(0.5, `rgba(255,232,182,${a})`);
        g.addColorStop(1, 'rgba(255,232,182,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6 + p.cor * 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - p.tam, p.y + p.tam * 0.16);
        ctx.lineTo(p.x + p.tam, p.y - p.tam * 0.16);
        ctx.stroke();
      } else if (sub === 2) {
        // Golden quartz shimmer glint
        const a = Math.max(0, Math.sin(agora / 260 + p.fase * 2.2)) * 0.72;
        if (a > 0.05) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.fillStyle = `rgba(255,248,210,${a})`;
          const s = p.tam * 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.25, -s * 0.25);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.25, s * 0.25);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.25, s * 0.25);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.25, -s * 0.25);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else {
        // Swirling warm sand grain
        const a = (0.38 + Math.sin(agora / 280 + p.fase) * 0.22) * depthAlpha;
        ctx.fillStyle = p.cor > 0.5 ? `rgba(255,236,192,${a})` : `rgba(208,158,96,${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.tipo === 'neve') {
      if (sub === 1) {
        // Soft bokeh snow puff for depth
        const a = (0.42 + Math.sin(agora / 460 + p.fase) * 0.22) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam);
        g.addColorStop(0, `rgba(255,255,255,${a})`);
        g.addColorStop(0.55, `rgba(225,245,255,${a * 0.55})`);
        g.addColorStop(1, 'rgba(225,245,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam, 0, Math.PI * 2);
        ctx.fill();
      } else if (sub === 2) {
        // Sparkling ice crystal glint
        const a = Math.pow(Math.max(0, Math.sin(agora / 340 + p.fase * 1.9)), 2) * 0.92;
        if (a > 0.06) {
          ctx.save();
          ctx.translate(p.x, p.y);
          const s = p.tam * 2.1;
          ctx.fillStyle = `rgba(255,255,255,${a})`;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.22, -s * 0.22);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.22, s * 0.22);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.22, s * 0.22);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.22, -s * 0.22);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else {
        // Crisp 6-branch snowflake
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const a = (0.62 + Math.sin(agora / 390 + p.fase) * 0.28) * depthAlpha;
        ctx.strokeStyle = `rgba(255,255,255,${a})`;
        ctx.lineWidth = 1.15;
        ctx.lineCap = 'round';
        const size = p.tam * 1.65;
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const ca = Math.cos(angle);
          const sa = Math.sin(angle);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(ca * size, sa * size);
          ctx.stroke();
          // Tiny side barb
          const bx = ca * size * 0.62;
          const by = sa * size * 0.62;
          const bLen = size * 0.3;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(angle + 0.65) * bLen, by + Math.sin(angle + 0.65) * bLen);
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(angle - 0.65) * bLen, by + Math.sin(angle - 0.65) * bLen);
          ctx.stroke();
        }
        ctx.restore();
      }
    } else if (p.tipo === 'cinza') {
      if (sub === 1) {
        // Floating dark volcanic ash flake
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const a = (0.4 + Math.sin(agora / 420 + p.fase) * 0.16) * depthAlpha;
        ctx.fillStyle = p.cor > 0.5 ? `rgba(72,62,60,${a})` : `rgba(115,96,88,${a})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.tam * 1.1, p.tam * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (sub === 2) {
        // Soft rising heat glow puff
        const a = (0.09 + Math.sin(agora / 520 + p.fase) * 0.05) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam);
        g.addColorStop(0, `rgba(255,115,28,${a})`);
        g.addColorStop(1, 'rgba(255,55,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Bright rising ember spark with short trail
        const brilho = (0.68 + Math.sin(agora / 140 + p.fase) * 0.32) * depthAlpha;
        const tailLen = p.tam * 3.4;
        const tg = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * 3, p.y + tailLen);
        tg.addColorStop(0, `rgba(255,190,60,${brilho * 0.72})`);
        tg.addColorStop(1, 'rgba(255,60,0,0)');
        ctx.strokeStyle = tg;
        ctx.lineWidth = Math.max(1, p.tam * 0.7);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 3, p.y + tailLen);
        ctx.stroke();

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam * 2.5);
        grad.addColorStop(0, `rgba(255,${180 + Math.floor(p.cor * 70)},50,${brilho})`);
        grad.addColorStop(0.42, `rgba(255,105,12,${brilho * 0.65})`);
        grad.addColorStop(1, 'rgba(255,40,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,252,215,${brilho})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.tipo === 'estrela') {
      if (sub === 1) {
        // Weaving bioluminescent firefly (warm gold or soft cyan)
        const pulse = (0.45 + Math.sin(agora / 260 + p.fase * 1.4) * 0.5) * depthAlpha;
        const cyan = p.cor > 0.62;
        const rHalo = p.tam * (cam === 1 ? 4.4 : 3.4);
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rHalo);
        if (cyan) {
          glow.addColorStop(0, `rgba(180,255,245,${pulse})`);
          glow.addColorStop(0.35, `rgba(80,210,235,${pulse * 0.55})`);
          glow.addColorStop(1, 'rgba(60,150,220,0)');
        } else {
          glow.addColorStop(0, `rgba(255,252,185,${pulse})`);
          glow.addColorStop(0.35, `rgba(250,208,72,${pulse * 0.55})`);
          glow.addColorStop(1, 'rgba(235,165,30,0)');
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rHalo, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,240,${Math.min(1, pulse * 1.15)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (sub === 2) {
        // Drifting soft twilight mist wisp
        const a = (0.065 + Math.sin(agora / 950 + p.fase) * 0.03) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam);
        if (p.cor > 0.5) {
          g.addColorStop(0, `rgba(142,96,225,${a})`);
          g.addColorStop(1, 'rgba(142,96,225,0)');
        } else {
          g.addColorStop(0, `rgba(82,168,235,${a})`);
          g.addColorStop(1, 'rgba(82,168,235,0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.tam * 1.5, p.tam * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Twinkling 4-point star sparkle
        const brilho = Math.max(0.15, 0.55 + Math.sin(agora / 420 + p.fase * 1.6) * 0.45);
        const s = p.tam * (1.2 + brilho * 1.2);
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 1.9);
        glow.addColorStop(0, `rgba(215,230,255,${brilho * 0.55})`);
        glow.addColorStop(1, 'rgba(200,220,255,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, s * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = `rgba(255,255,255,${brilho})`;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.18, -s * 0.18);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.18, s * 0.18);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.18, s * 0.18);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.18, -s * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else if (p.tipo === 'esporo') {
      if (sub === 0) {
        // Rising bioluminescent lime-jade marsh spore
        const pulse = (0.45 + Math.sin(agora / 320 + p.fase) * 0.4) * depthAlpha;
        const rHalo = p.tam * (cam === 1 ? 3.8 : 2.8);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rHalo);
        g.addColorStop(0, p.cor > 0.45 ? `rgba(148, 255, 118, ${pulse})` : `rgba(88, 245, 202, ${pulse})`);
        g.addColorStop(1, 'rgba(40, 180, 110, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rHalo, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(225, 255, 195, ${Math.min(1, pulse * 1.15)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 0.48, 0, Math.PI * 2);
        ctx.fill();
      } else if (sub === 1) {
        // Weaving jade/amber bog will-o'-the-wisp
        const pulse = (0.5 + Math.sin(agora / 240 + p.fase * 1.5) * 0.45) * depthAlpha;
        const rHalo = p.tam * 4.2;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rHalo);
        g.addColorStop(0, `rgba(110, 255, 178, ${pulse})`);
        g.addColorStop(0.4, `rgba(38, 202, 138, ${pulse * 0.55})`);
        g.addColorStop(1, 'rgba(16, 90, 62, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rHalo, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Creeping pale-green swamp mist puff
        const a = (0.075 + Math.sin(agora / 920 + p.fase) * 0.03) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam);
        g.addColorStop(0, `rgba(116, 214, 168, ${a})`);
        g.addColorStop(1, 'rgba(116, 214, 168, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.tam * 1.6, p.tam * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.tipo === 'cristal') {
      if (sub === 0) {
        // Rotating faceted prism crystal shard
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const glint = (0.55 + Math.sin(agora / 220 + p.fase) * 0.35) * depthAlpha;
        ctx.fillStyle = p.cor > 0.5 ? `rgba(218, 136, 255, ${glint})` : `rgba(112, 245, 255, ${glint})`;
        ctx.beginPath();
        ctx.moveTo(0, -p.tam * 1.3);
        ctx.lineTo(p.tam * 0.65, 0);
        ctx.lineTo(0, p.tam * 1.3);
        ctx.lineTo(-p.tam * 0.65, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 255, 255, ${glint * 0.7})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
      } else if (sub === 1) {
        // Soft shimmering amethyst/cyan energy orb
        const a = (0.36 + Math.sin(agora / 340 + p.fase) * 0.24) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam * 3.4);
        g.addColorStop(0, p.cor > 0.5 ? `rgba(232, 152, 255, ${a})` : `rgba(128, 248, 255, ${a})`);
        g.addColorStop(1, 'rgba(128, 80, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 3.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Bright 4-point diamond glint
        const brilho = Math.max(0.18, 0.58 + Math.sin(agora / 320 + p.fase * 1.7) * 0.42);
        const s = p.tam * (1.1 + brilho);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = `rgba(245, 232, 255, ${brilho})`;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.2, -s * 0.2);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.2, s * 0.2);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.2, s * 0.2);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.2, -s * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else if (p.tipo === 'dourado') {
      if (sub === 0) {
        // Sunlit temple golden dust mote
        const pulse = (0.42 + Math.sin(agora / 360 + p.fase) * 0.34) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam * 2.6);
        g.addColorStop(0, `rgba(255, 236, 148, ${pulse})`);
        g.addColorStop(1, 'rgba(255, 198, 72, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (sub === 1) {
        // Tumbling emerald-olive temple vine leaf
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.cor > 0.45 ? `rgba(118, 178, 66, ${0.72 * depthAlpha})` : `rgba(182, 168, 64, ${0.7 * depthAlpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.tam * 1.15, p.tam * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Warm rising brazier torch ember
        const brilho = (0.65 + Math.sin(agora / 160 + p.fase) * 0.3) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam * 2.4);
        g.addColorStop(0, `rgba(255, 232, 128, ${brilho})`);
        g.addColorStop(0.5, `rgba(255, 148, 42, ${brilho * 0.55})`);
        g.addColorStop(1, 'rgba(255, 92, 12, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.tipo === 'bolha') {
      if (sub === 0) {
        const a = (0.5 + Math.sin(agora / 280 + p.fase) * 0.25) * depthAlpha;
        ctx.strokeStyle = `rgba(103, 232, 249, ${a})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 1.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(224, 242, 254, ${a * 0.7})`;
        ctx.beginPath();
        ctx.arc(p.x - p.tam * 0.36, p.y - p.tam * 0.36, p.tam * 0.28, 0, Math.PI * 2);
        ctx.fill();
      } else if (sub === 1) {
        const pulse = (0.48 + Math.sin(agora / 250 + p.fase * 1.3) * 0.42) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam * 3.4);
        g.addColorStop(0, p.cor > 0.5 ? `rgba(56, 239, 255, ${pulse})` : `rgba(129, 140, 248, ${pulse})`);
        g.addColorStop(1, 'rgba(6, 182, 212, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 3.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const a = (0.06 + Math.sin(agora / 850 + p.fase) * 0.03) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam);
        g.addColorStop(0, `rgba(34, 211, 238, ${a})`);
        g.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.tam * 1.5, p.tam * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.tipo === 'petala') {
      if (sub === 1) {
        const pulse = (0.45 + Math.sin(agora / 320 + p.fase) * 0.35) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam * 2.5);
        g.addColorStop(0, `rgba(255, 228, 240, ${pulse})`);
        g.addColorStop(1, 'rgba(244, 114, 182, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const tumble = 0.52 + Math.abs(Math.sin(agora / 420 + p.fase)) * 0.48;
        ctx.scale(1, tumble);
        ctx.fillStyle = p.cor > 0.45 ? `rgba(251, 207, 232, ${0.88 * depthAlpha})` : `rgba(244, 114, 182, ${0.82 * depthAlpha})`;
        ctx.beginPath();
        ctx.moveTo(-p.tam * 1.5, 0);
        ctx.quadraticCurveTo(0, -p.tam * 1.1, p.tam * 1.4, -p.tam * 0.3);
        ctx.lineTo(p.tam * 0.9, 0);
        ctx.lineTo(p.tam * 1.4, p.tam * 0.3);
        ctx.quadraticCurveTo(0, p.tam * 1.1, -p.tam * 1.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else if (p.tipo === 'pixel') {
      if (sub === 1) {
        const a = (0.28 + Math.sin(agora / 240 + p.fase) * 0.16) * depthAlpha;
        ctx.strokeStyle = p.cor > 0.5 ? `rgba(0, 245, 212, ${a})` : `rgba(244, 63, 142, ${a})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x - p.tam, p.y);
        ctx.lineTo(p.x + p.tam, p.y);
        ctx.stroke();
      } else if (sub === 2) {
        const a = Math.max(0.1, Math.sin(agora / 280 + p.fase * 2)) * 0.85 * depthAlpha;
        ctx.fillStyle = p.cor > 0.5 ? `rgba(0, 245, 212, ${a})` : `rgba(244, 63, 142, ${a})`;
        ctx.fillRect(p.x - p.tam, p.y - p.tam, p.tam * 2, p.tam * 2);
      } else {
        const a = (0.48 + Math.sin(agora / 240 + p.fase) * 0.25) * depthAlpha;
        ctx.strokeStyle = p.cor > 0.5 ? `rgba(0, 245, 212, ${a})` : `rgba(244, 63, 142, ${a})`;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(p.x - p.tam * 0.7, p.y - p.tam * 0.7, p.tam * 1.4, p.tam * 1.4);
      }
    } else if (p.tipo === 'pena') {
      if (sub === 1) {
        const a = Math.max(0.1, Math.sin(agora / 320 + p.fase)) * 0.85 * depthAlpha;
        ctx.fillStyle = `rgba(254, 240, 138, ${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 0.85, 0, Math.PI * 2);
        ctx.fill();
      } else if (sub === 2) {
        const a = (0.09 + Math.sin(agora / 780 + p.fase) * 0.04) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam);
        g.addColorStop(0, `rgba(255, 255, 255, ${a})`);
        g.addColorStop(1, 'rgba(224, 242, 254, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.tam * 1.5, p.tam * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.cor > 0.72 ? `rgba(253, 224, 71, ${0.86 * depthAlpha})` : `rgba(255, 255, 255, ${0.88 * depthAlpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.tam * 1.7, p.tam * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(186, 230, 253, ${0.65 * depthAlpha})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-p.tam * 1.5, 0);
        ctx.lineTo(p.tam * 1.5, 0);
        ctx.stroke();
        ctx.restore();
      }
    } else if (p.tipo === 'vapor') {
      if (sub === 0) {
        const a = (0.1 + Math.sin(agora / 580 + p.fase) * 0.05) * depthAlpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tam);
        g.addColorStop(0, `rgba(254, 243, 199, ${a})`);
        g.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam, 0, Math.PI * 2);
        ctx.fill();
      } else if (sub === 1) {
        const a = (0.65 + Math.sin(agora / 160 + p.fase) * 0.3) * depthAlpha;
        ctx.fillStyle = `rgba(251, 191, 36, ${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.68 * depthAlpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, p.tam * 0.85, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  });
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawOrganicBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  rng: () => number,
  wobble = 0.24,
  points = 10,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const verts: Vec2[] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const mod = 1 + (rng() - 0.5) * 2 * wobble;
    verts.push({x: Math.cos(a) * rx * mod, y: Math.sin(a) * ry * mod});
  }
  ctx.beginPath();
  for (let i = 0; i < points; i++) {
    const p0 = verts[i];
    const p1 = verts[(i + 1) % points];
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;
    if (i === 0) {
      const prev = verts[points - 1];
      ctx.moveTo((prev.x + p0.x) / 2, (prev.y + p0.y) / 2);
    }
    ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
  }
  ctx.closePath();
  ctx.restore();
}

function applyMicroGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rng: () => number,
  lightColor: string,
  darkColor: string,
  density: number,
): void {
  const count = Math.min(2800, Math.floor((w * h) / density));
  for (let i = 0; i < count; i++) {
    const px = rng() * w;
    const py = rng() * h;
    const sz = 0.8 + rng() * 1.9;
    ctx.fillStyle = rng() > 0.48 ? lightColor : darkColor;
    ctx.fillRect(px, py, sz, sz);
  }
}

function drawOakTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  warmTint = 0,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.62;
  const canopyY = cy - r * 0.14;

  if (part !== 'canopy') {
    // Wide unified directional sun shadow stretching down-right across the grass
    ctx.fillStyle = 'rgba(18, 40, 12, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.48, footY + r * 0.08, r * 1.18, r * 0.56, 0.22, 0, Math.PI * 2);
    ctx.fill();
    // Tight contact AO directly around root flare
    ctx.fillStyle = 'rgba(14, 32, 8, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.04, footY, r * 0.44, r * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Visible 3D furrowed oak trunk with flaring roots
    const trunkW = Math.max(4, r * 0.32);
    const trunkG = ctx.createLinearGradient(cx - trunkW, 0, cx + trunkW, 0);
    trunkG.addColorStop(0, '#805734');
    trunkG.addColorStop(0.45, '#593b21');
    trunkG.addColorStop(1, '#301d0e');
    ctx.fillStyle = trunkG;
    ctx.beginPath();
    ctx.moveTo(cx - trunkW * 0.68, canopyY + r * 0.25);
    ctx.quadraticCurveTo(cx - trunkW * 0.72, footY - r * 0.18, cx - trunkW * 1.25, footY + r * 0.06);
    ctx.lineTo(cx + trunkW * 1.2, footY + r * 0.06);
    ctx.quadraticCurveTo(cx + trunkW * 0.7, footY - r * 0.18, cx + trunkW * 0.62, canopyY + r * 0.25);
    ctx.closePath();
    ctx.fill();
    // Subtle bark highlight
    ctx.strokeStyle = 'rgba(218, 178, 130, 0.28)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - trunkW * 0.25, canopyY + r * 0.35);
    ctx.lineTo(cx - trunkW * 0.38, footY - r * 0.04);
    ctx.stroke();

    // Grass tufts hugging the base of the trunk
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      const gx = cx + i * trunkW * 0.5 + (rng() - 0.5) * 2;
      const h = 4 + rng() * 5;
      ctx.strokeStyle = i < 0 ? '#89c446' : '#4a7f24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, footY + 2);
      ctx.quadraticCurveTo(gx + i * 1.4, footY - h * 0.5, gx + i * 2.2, footY - h);
      ctx.stroke();
    }
  }

  if (part !== 'base') {
    // Lower deep shaded canopy underside + subtle grass bounce light
    const lobes = 7 + Math.floor(rng() * 3);
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + rng() * 0.3;
      const dist = r * (0.4 + rng() * 0.18);
      const lr = r * (0.44 + rng() * 0.15);
      ctx.fillStyle = warmTint > 0.5 ? '#55541a' : '#214a16';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * dist, canopyY + r * 0.14 + Math.sin(a) * dist * 0.86, lr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mid-tone volumetric rounded crown clusters lifted above the trunk
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + 0.25 + rng() * 0.22;
      const dist = r * (0.28 + rng() * 0.16);
      const lr = r * (0.38 + rng() * 0.14);
      const lx = cx + Math.cos(a) * dist;
      const ly = canopyY + Math.sin(a) * dist * 0.82;
      const g = ctx.createRadialGradient(lx - lr * 0.32, ly - lr * 0.32, 1, lx, ly, lr);
      if (warmTint > 0.5) {
        g.addColorStop(0, '#d2c048');
        g.addColorStop(0.75, '#7e8428');
        g.addColorStop(1, '#555e1c');
      } else {
        g.addColorStop(0, '#78c43e');
        g.addColorStop(0.72, '#387622');
        g.addColorStop(1, '#265418');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sunlit crown highlights (top-left sunlight)
    for (let i = 0; i < 4; i++) {
      const hx = cx - r * (0.06 + rng() * 0.28);
      const hy = canopyY - r * (0.08 + rng() * 0.26);
      const hr = r * (0.22 + rng() * 0.12);
      ctx.fillStyle = warmTint > 0.5 ? 'rgba(255, 232, 128, 0.58)' : 'rgba(176, 235, 102, 0.55)';
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPineTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  mode: 'snow' | 'night' | 'forest',
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.68;

  if (part !== 'canopy') {
    // Long angled directional shadow + tight base contact AO
    ctx.fillStyle = mode === 'snow' ? 'rgba(56, 98, 138, 0.24)' : 'rgba(5, 10, 22, 0.36)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.44, footY + r * 0.06, r * 1.12, r * 0.5, 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mode === 'snow' ? 'rgba(46, 84, 122, 0.38)' : 'rgba(4, 8, 20, 0.52)';
    ctx.beginPath();
    ctx.ellipse(cx, footY, r * 0.36, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Visible 3D wooden trunk anchored in snow/soil
    const trunkW = Math.max(3.5, r * 0.22);
    const tG = ctx.createLinearGradient(cx - trunkW, 0, cx + trunkW, 0);
    tG.addColorStop(0, mode === 'night' ? '#3a425e' : '#6c4d35');
    tG.addColorStop(1, mode === 'night' ? '#121626' : '#2c1c12');
    ctx.fillStyle = tG;
    ctx.fillRect(cx - trunkW * 0.55, cy + r * 0.05, trunkW * 1.1, footY - (cy + r * 0.05));

    // Snow pillow or moss collar around the trunk base
    if (mode === 'snow') {
      ctx.fillStyle = 'rgba(248, 253, 255, 0.9)';
      ctx.beginPath();
      ctx.ellipse(cx, footY + 2, r * 0.42, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mode === 'night') {
      ctx.fillStyle = 'rgba(56, 86, 152, 0.45)';
      ctx.beginPath();
      ctx.ellipse(cx, footY + 1, r * 0.38, r * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (part !== 'base') {
    // Stacked vertical 3D conical pine tiers rising upward from base to tip
    const tiers = 3;
    for (let t = 0; t < tiers; t++) {
      const tr = r * (1.0 - t * 0.25);
      const tierY = cy + r * 0.18 - t * r * 0.36;
      const branches = 9 - t;
      const rot = rng() * Math.PI * 2;
      ctx.beginPath();
      for (let i = 0; i < branches * 2; i++) {
        const a = rot + (i / (branches * 2)) * Math.PI * 2;
        const rad = i % 2 === 0 ? tr : tr * 0.58;
        const px = cx + Math.cos(a) * rad;
        const py = tierY + Math.sin(a) * rad * 0.72;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      const grad = ctx.createRadialGradient(cx - tr * 0.25, tierY - tr * 0.22, 1, cx, tierY, tr);
      if (mode === 'snow') {
        grad.addColorStop(0, t === 2 ? '#e9f6ff' : '#4f8272');
        grad.addColorStop(0.55, '#2b5448');
        grad.addColorStop(1, '#162f28');
      } else if (mode === 'night') {
        grad.addColorStop(0, t === 2 ? '#5478ba' : '#2f467d');
        grad.addColorStop(0.6, '#1a2548');
        grad.addColorStop(1, '#0c1226');
      } else {
        grad.addColorStop(0, t === 2 ? '#64b23f' : '#356c24');
        grad.addColorStop(1, '#1a3b14');
      }
      ctx.fillStyle = grad;
      ctx.fill();

      // Thick sunlit snow cap on snowy pines or silver moonlight rim on night pines
      if (mode === 'snow') {
        ctx.beginPath();
        for (let i = 0; i < branches * 2; i++) {
          const a = rot + (i / (branches * 2)) * Math.PI * 2;
          const capBias = Math.cos(a + 2.35) > -0.25 ? 0.92 : 0.44;
          const rad = (i % 2 === 0 ? tr : tr * 0.55) * capBias;
          const px = cx - tr * 0.08 + Math.cos(a) * rad;
          const py = tierY - tr * 0.08 + Math.sin(a) * rad * 0.7;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = t === 2 ? 'rgba(255, 255, 255, 0.94)' : `rgba(232, 245, 255, ${0.58 + t * 0.14})`;
        ctx.fill();
      } else if (mode === 'night') {
        ctx.strokeStyle = 'rgba(165, 210, 255, 0.34)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }
  }
}

function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footX = cx - r * 0.12;
  const footY = cy + r * 0.78;
  const crownY = cy - r * 0.1;

  if (part !== 'canopy') {
    // Feathery cast shadow projected onto warm desert sand
    ctx.save();
    ctx.translate(cx + r * 0.48, footY + r * 0.06);
    ctx.fillStyle = 'rgba(98, 56, 20, 0.24)';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(r * 0.54, 0, r * 0.56, r * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Sand drift collar at palm base
    ctx.fillStyle = 'rgba(242, 200, 134, 0.65)';
    ctx.beginPath();
    ctx.ellipse(footX, footY + 1, r * 0.36, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Curved ringed 3D palm trunk rising from sand to fronds
    const segs = 7;
    for (let s = 0; s < segs; s++) {
      const u0 = s / segs;
      const u1 = (s + 1) / segs;
      const x0 = footX + (cx - footX) * u0 + Math.sin(u0 * Math.PI) * r * 0.22;
      const y0 = footY + (crownY - footY) * u0;
      const x1 = footX + (cx - footX) * u1 + Math.sin(u1 * Math.PI) * r * 0.22;
      const y1 = footY + (crownY - footY) * u1;
      const w = Math.max(3, r * (0.24 - u0 * 0.09));
      ctx.strokeStyle = s % 2 === 0 ? '#9c6e42' : '#78502a';
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 224, 178, 0.26)';
      ctx.lineWidth = Math.max(1, w * 0.28);
      ctx.beginPath();
      ctx.moveTo(x0 - w * 0.22, y0);
      ctx.lineTo(x1 - w * 0.22, y1);
      ctx.stroke();
    }
  }

  if (part !== 'base') {
    // Arched feathery fronds at lifted crown
    const fronds = 7 + Math.floor(rng() * 2);
    const startA = rng() * Math.PI * 2;
    for (let i = 0; i < fronds; i++) {
      const a = startA + (i / fronds) * Math.PI * 2 + (rng() - 0.5) * 0.18;
      const len = r * (0.95 + rng() * 0.26);
      ctx.save();
      ctx.translate(cx, crownY);
      ctx.rotate(a);
      const fg = ctx.createLinearGradient(0, 0, len, 0);
      fg.addColorStop(0, '#366824');
      fg.addColorStop(0.55, '#68a836');
      fg.addColorStop(1, '#a4d662');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.5, -r * 0.28, len, r * 0.08);
      ctx.quadraticCurveTo(len * 0.5, r * 0.24, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(225, 248, 162, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * 0.9, r * 0.05);
      ctx.stroke();
      ctx.restore();
    }

    // Coconuts cluster hanging under frond hub
    ctx.fillStyle = '#5c3b1e';
    for (let c = 0; c < 3; c++) {
      const a = (c / 3) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r * 0.14, crownY + Math.sin(a) * r * 0.14, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBushCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  accent: 'berry' | 'flower' | 'night' | 'none' = 'none',
): void {
  const footY = cy + r * 0.34;
  ctx.fillStyle = accent === 'night' ? 'rgba(6, 10, 26, 0.38)' : 'rgba(18, 40, 12, 0.24)';
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.26, footY + r * 0.08, r * 1.12, r * 0.56, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = accent === 'night' ? 'rgba(4, 8, 22, 0.5)' : 'rgba(14, 34, 8, 0.4)';
  ctx.beginPath();
  ctx.ellipse(cx, footY, r * 0.82, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  const puffs = 5;
  for (let i = 0; i < puffs; i++) {
    const a = (i / puffs) * Math.PI * 2 + rng() * 0.3;
    const px = cx + Math.cos(a) * r * 0.36;
    const py = cy + Math.sin(a) * r * 0.26;
    const pr = r * (0.48 + rng() * 0.14);
    const g = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.32, 1, px, py, pr);
    if (accent === 'night') {
      g.addColorStop(0, '#44689e');
      g.addColorStop(1, '#142240');
    } else {
      g.addColorStop(0, '#78c442');
      g.addColorStop(0.75, '#3b7422');
      g.addColorStop(1, '#265016');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  if (accent === 'berry') {
    ctx.fillStyle = '#e63946';
    for (let b = 0; b < 5; b++) {
      ctx.beginPath();
      ctx.arc(cx + (rng() - 0.5) * r * 0.88, cy + (rng() - 0.5) * r * 0.62, Math.max(1.4, r * 0.1), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (accent === 'flower') {
    const cols = ['#fff6d6', '#ffd1e0', '#ffe066'];
    for (let f = 0; f < 4; f++) {
      ctx.fillStyle = cols[f % cols.length];
      ctx.beginPath();
      ctx.arc(cx + (rng() - 0.5) * r * 0.88, cy + (rng() - 0.5) * r * 0.62, Math.max(1.6, r * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (accent === 'night') {
    for (let f = 0; f < 4; f++) {
      const fx = cx + (rng() - 0.5) * r * 0.82;
      const fy = cy + (rng() - 0.5) * r * 0.56;
      ctx.fillStyle = f % 2 === 0 ? 'rgba(110, 250, 232, 0.88)' : 'rgba(205, 145, 255, 0.88)';
      ctx.beginPath();
      ctx.arc(fx, fy, Math.max(1.4, r * 0.1), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawVolcanicCrag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.36;
  if (part !== 'canopy') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.36, footY + r * 0.06, r * 1.16, r * 0.56, 0.15, 0, Math.PI * 2);
    ctx.fill();
    // Ember glow beneath crag skirt
    const eg = ctx.createRadialGradient(cx, footY, r * 0.1, cx, footY, r * 1.1);
    eg.addColorStop(0, 'rgba(255, 96, 20, 0.32)');
    eg.addColorStop(1, 'rgba(255, 60, 0, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.ellipse(cx, footY, r * 1.1, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Extruded front obsidian wall
    const baseW = r * 0.96;
    ctx.fillStyle = '#1b1415';
    ctx.beginPath();
    ctx.moveTo(cx - baseW, footY - r * 0.12);
    ctx.lineTo(cx - r * 0.56, cy - r * 0.52);
    ctx.lineTo(cx + r * 0.18, cy - r * 0.68);
    ctx.lineTo(cx + baseW * 0.92, footY - r * 0.1);
    ctx.lineTo(cx + r * 0.2, footY + r * 0.18);
    ctx.lineTo(cx - r * 0.5, footY + r * 0.14);
    ctx.closePath();
    ctx.fill();
  }

  if (part !== 'base') {
    // Raised sunlit basalt crest
    drawOrganicBlob(ctx, cx - r * 0.04, cy - r * 0.22, r * 0.72, r * 0.52, rng() * Math.PI, rng, 0.28, 7);
    const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.38, 2, cx, cy - r * 0.15, r * 0.95);
    g.addColorStop(0, '#6c5c57');
    g.addColorStop(0.62, '#352a2a');
    g.addColorStop(1, '#160f11');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 112, 34, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Glowing inner magma crack
    ctx.strokeStyle = 'rgba(255, 152, 46, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.36, cy - r * 0.24);
    ctx.lineTo(cx, cy - r * 0.02);
    ctx.lineTo(cx + r * 0.32, cy - r * 0.26);
    ctx.stroke();
  }
}

function drawCypressTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.62;
  if (part !== 'canopy') {
    ctx.fillStyle = 'rgba(8, 28, 20, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.32, footY + r * 0.08, r * 1.1, r * 0.52, 0.16, 0, Math.PI * 2);
    ctx.fill();

    // Knotted swamp cypress buttress roots & knees
    ctx.fillStyle = '#382a20';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.32, footY + r * 0.04);
    ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.12, cx - r * 0.14, cy - r * 0.02);
    ctx.lineTo(cx + r * 0.14, cy - r * 0.02);
    ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.12, cx + r * 0.32, footY + r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4e7c52';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.16, footY + 1, r * 0.18, r * 0.09, -0.1, 0, Math.PI * 2);
    ctx.ellipse(cx + r * 0.18, footY + 2, r * 0.16, r * 0.08, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  if (part !== 'base') {
    // Mossy weeping cypress boughs & dangling Spanish moss curtains
    const canopyY = cy - r * 0.14;
    const blobs = 5;
    for (let i = 0; i < blobs; i++) {
      const a = (i / blobs) * Math.PI * 2 + rng() * 0.3;
      const bx = cx + Math.cos(a) * r * 0.36;
      const by = canopyY + Math.sin(a) * r * 0.24;
      const br = r * (0.46 + rng() * 0.14);
      const g = ctx.createRadialGradient(bx - br * 0.28, by - br * 0.28, 2, bx, by, br);
      g.addColorStop(0, '#62b368');
      g.addColorStop(0.55, '#2b6b45');
      g.addColorStop(1, '#133a27');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hanging pale-jade Spanish moss tendrils swaying from canopy
    ctx.strokeStyle = 'rgba(136, 208, 152, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let m = -2; m <= 2; m++) {
      const mx = cx + m * r * 0.24;
      const my = canopyY + r * 0.16;
      const mlen = r * (0.38 + (Math.abs(m) % 2) * 0.18);
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.quadraticCurveTo(mx + 2.5, my + mlen * 0.5, mx - 1.5, my + mlen);
      ctx.stroke();
    }
  }
}

function drawCrystalSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.42;
  if (part !== 'canopy') {
    ctx.fillStyle = 'rgba(10, 4, 24, 0.44)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.3, footY + r * 0.05, r * 1.1, r * 0.48, 0.14, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(cx, footY, 2, cx, footY, r * 1.15);
    glow.addColorStop(0, 'rgba(196, 118, 255, 0.34)');
    glow.addColorStop(1, 'rgba(120, 60, 220, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cx, footY, r * 1.15, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    drawOrganicBlob(ctx, cx, footY - r * 0.08, r * 0.62, r * 0.34, rng() * Math.PI, rng, 0.2, 6);
    ctx.fillStyle = '#33205a';
    ctx.fill();
  }

  if (part !== 'base') {
    const shards: [number, number, number, boolean][] = [
      [-r * 0.28, r * 0.85, -0.32, false],
      [r * 0.28, r * 0.8, 0.3, false],
      [0, r * 1.18, 0.03, true],
    ];
    shards.forEach(([sx, sh, rot, cyan]) => {
      ctx.save();
      ctx.translate(cx + sx, footY - r * 0.14);
      ctx.rotate(rot);
      const cg = ctx.createLinearGradient(-r * 0.2, 0, r * 0.2, -sh);
      if (cyan) {
        cg.addColorStop(0, '#4f46e5');
        cg.addColorStop(0.55, '#67e8f9');
        cg.addColorStop(1, '#f0fdfa');
      } else {
        cg.addColorStop(0, '#581c87');
        cg.addColorStop(0.55, '#c084fc');
        cg.addColorStop(1, '#fae8ff');
      }
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, 0);
      ctx.lineTo(0, -sh);
      ctx.lineTo(r * 0.22, 0);
      ctx.lineTo(0, r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    });
  }
}

function drawTempleCanopy(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.56;
  if (part !== 'canopy') {
    ctx.fillStyle = 'rgba(42, 34, 14, 0.3)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.32, footY + r * 0.06, r * 1.12, r * 0.5, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Carved weathered sandstone ruin pillar plinth + climbing moss vine
    const pw = r * 0.44;
    const ph = r * 0.62;
    const pg = ctx.createLinearGradient(cx - pw, footY - ph, cx + pw, footY);
    pg.addColorStop(0, '#c4b88e');
    pg.addColorStop(0.6, '#8a805c');
    pg.addColorStop(1, '#524b33');
    ctx.fillStyle = pg;
    retRedondo(ctx, cx - pw * 0.55, footY - ph, pw * 1.1, ph, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(46, 38, 20, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#5f9a38';
    ctx.beginPath();
    ctx.ellipse(cx - pw * 0.2, footY - ph * 0.3, r * 0.22, r * 0.1, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  if (part !== 'base') {
    // Overgrown jungle vine & sunlit temple stone lintel crown
    const canopyY = cy - r * 0.12;
    const tufts = 5;
    for (let i = 0; i < tufts; i++) {
      const a = (i / tufts) * Math.PI * 2 + rng() * 0.35;
      const vx = cx + Math.cos(a) * r * 0.36;
      const vy = canopyY + Math.sin(a) * r * 0.24;
      const vr = r * (0.42 + rng() * 0.14);
      const vg = ctx.createRadialGradient(vx - vr * 0.3, vy - vr * 0.3, 1, vx, vy, vr);
      vg.addColorStop(0, '#9bd458');
      vg.addColorStop(0.6, '#588c30');
      vg.addColorStop(1, '#2b4f18');
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.arc(vx, vy, vr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sunlit carved golden stone medallion atop the overgrown pillar
    ctx.fillStyle = '#e5c158';
    ctx.beginPath();
    ctx.arc(cx, canopyY, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAbyssKelp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.48;
  if (part !== 'canopy') {
    ctx.fillStyle = 'rgba(2, 10, 26, 0.46)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.28, footY + r * 0.06, r * 1.04, r * 0.46, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f3057';
    ctx.beginPath();
    ctx.ellipse(cx, footY - r * 0.08, r * 0.44, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (part !== 'base') {
    const g = ctx.createRadialGradient(cx, cy - r * 0.12, 2, cx, cy - r * 0.12, r * 0.92);
    g.addColorStop(0, 'rgba(34, 211, 238, 0.72)');
    g.addColorStop(0.55, 'rgba(14, 116, 144, 0.85)');
    g.addColorStop(1, 'rgba(8, 47, 73, 0.92)');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rng() * 0.3;
      const fx = cx + Math.cos(a) * r * 0.38;
      const fy = cy - r * 0.14 + Math.sin(a) * r * 0.24;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(fx, fy, r * 0.36, r * 0.22, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#a5f3fc';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.18, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSakuraBough(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.56;
  if (part !== 'canopy') {
    ctx.fillStyle = 'rgba(72, 32, 48, 0.26)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.3, footY + r * 0.06, r * 1.08, r * 0.48, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a252c';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.22, footY);
    ctx.quadraticCurveTo(cx - r * 0.12, cy + r * 0.1, cx - r * 0.12, cy - r * 0.06);
    ctx.lineTo(cx + r * 0.12, cy - r * 0.06);
    ctx.quadraticCurveTo(cx + r * 0.12, cy + r * 0.1, cx + r * 0.24, footY);
    ctx.closePath();
    ctx.fill();
  }
  if (part !== 'base') {
    const canopyY = cy - r * 0.14;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rng() * 0.3;
      const bx = cx + Math.cos(a) * r * 0.36;
      const by = canopyY + Math.sin(a) * r * 0.24;
      const br = r * (0.44 + rng() * 0.14);
      const bg = ctx.createRadialGradient(bx - br * 0.25, by - br * 0.25, 1, bx, by, br);
      bg.addColorStop(0, '#fff1f5');
      bg.addColorStop(0.55, '#f9a8d4');
      bg.addColorStop(1, '#db2777');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCyberTower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  _rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.44;
  if (part !== 'canopy') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.26, footY + r * 0.04, r * 0.96, r * 0.42, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 1.4;
    retRedondo(ctx, cx - r * 0.32, footY - r * 0.32, r * 0.64, r * 0.34, 3);
    ctx.fill();
    ctx.stroke();
  }
  if (part !== 'base') {
    const cg = ctx.createLinearGradient(cx, cy - r * 0.9, cx, footY - r * 0.15);
    cg.addColorStop(0, '#00f5d4');
    cg.addColorStop(0.5, '#1e1b4b');
    cg.addColorStop(1, '#090d24');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.85);
    ctx.lineTo(cx + r * 0.36, cy - r * 0.08);
    ctx.lineTo(cx + r * 0.22, footY - r * 0.16);
    ctx.lineTo(cx - r * 0.22, footY - r * 0.16);
    ctx.lineTo(cx - r * 0.36, cy - r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f43f8e';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

function drawCloudSpire(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.48;
  if (part !== 'canopy') {
    ctx.fillStyle = 'rgba(14, 116, 144, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.28, footY + r * 0.06, r * 1.05, r * 0.44, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    retRedondo(ctx, cx - r * 0.24, footY - r * 0.42, r * 0.48, r * 0.44, 4);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  if (part !== 'base') {
    const canopyY = cy - r * 0.14;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + rng() * 0.3;
      const bx = cx + Math.cos(a) * r * 0.34;
      const by = canopyY + Math.sin(a) * r * 0.2;
      const br = r * (0.42 + rng() * 0.12);
      const cg = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, 1, bx, by, br);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.7, '#e0f2fe');
      cg.addColorStop(1, '#93c5fd');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawClockTower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  _rng: () => number,
  part: 'full' | 'base' | 'canopy' = 'full',
): void {
  const footY = cy + r * 0.48;
  if (part !== 'canopy') {
    ctx.fillStyle = 'rgba(28, 14, 4, 0.38)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.3, footY + r * 0.06, r * 1.02, r * 0.46, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c3415';
    retRedondo(ctx, cx - r * 0.32, footY - r * 0.42, r * 0.64, r * 0.44, 3);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  if (part !== 'base') {
    const canopyY = cy - r * 0.16;
    const bg = ctx.createRadialGradient(cx - r * 0.2, canopyY - r * 0.2, 2, cx, canopyY, r * 0.68);
    bg.addColorStop(0, '#fde68a');
    bg.addColorStop(0.55, '#d97706');
    bg.addColorStop(1, '#78350f');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, canopyY, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(cx, canopyY, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, canopyY);
    ctx.lineTo(cx, canopyY - r * 0.24);
    ctx.moveTo(cx, canopyY);
    ctx.lineTo(cx + r * 0.2, canopyY + r * 0.06);
    ctx.stroke();
  }
}

function desenharChao(ctx: CanvasRenderingContext2D, cen: ScenarioDef, m: BoardMetrics): void {
  const {T, COLS, ROWS, ox, oy} = m;
  const LW = T * COLS;
  const LH = T * ROWS;

  if (!cen.textura || cen.texturaW !== LW || cen.texturaH !== LH) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, LW);
    c.height = Math.max(1, LH);
    const x = c.getContext('2d');
    if (x) {
      const seedBase =
        cen.nome === 'Campo'
          ? 101
          : cen.nome === 'Deserto'
            ? 202
            : cen.nome === 'Neve'
              ? 303
              : cen.nome === 'Lava'
                ? 404
                : cen.nome === 'Noturno'
                  ? 505
                  : cen.nome === 'Pântano'
                    ? 606
                    : cen.nome === 'Cristal'
                      ? 707
                      : cen.nome === 'Ruínas'
                        ? 808
                        : cen.nome === 'Abismo'
                          ? 909
                          : cen.nome === 'Sakura'
                            ? 1010
                            : cen.nome === 'Cyber'
                              ? 1111
                              : cen.nome === 'Nuvens'
                                ? 1212
                                : 1313;
      const rng = mulberry32(seedBase + LW * 17 + LH * 31);

      // Base directional sunlit gradient (diagonal top-left light -> bottom-right shade)
      const bg = x.createLinearGradient(0, 0, LW, LH);
      if (cen.nome === 'Campo') {
        bg.addColorStop(0, '#6a9d3b');
        bg.addColorStop(0.5, '#588930');
        bg.addColorStop(1, '#466f26');
      } else if (cen.nome === 'Deserto') {
        bg.addColorStop(0, '#e8be85');
        bg.addColorStop(0.52, '#d8a668');
        bg.addColorStop(1, '#be874a');
      } else if (cen.nome === 'Neve') {
        bg.addColorStop(0, '#eef7fc');
        bg.addColorStop(0.55, '#d7ebf5');
        bg.addColorStop(1, '#bdd9ea');
      } else if (cen.nome === 'Lava') {
        bg.addColorStop(0, '#332826');
        bg.addColorStop(0.55, '#241b1b');
        bg.addColorStop(1, '#160f10');
      } else if (cen.nome === 'Pântano') {
        bg.addColorStop(0, '#465224');
        bg.addColorStop(0.55, '#313b18');
        bg.addColorStop(1, '#1d240e');
      } else if (cen.nome === 'Cristal') {
        bg.addColorStop(0, '#2a1040');
        bg.addColorStop(0.55, '#1d0a2e');
        bg.addColorStop(1, '#10041c');
      } else if (cen.nome === 'Ruínas') {
        bg.addColorStop(0, '#a38552');
        bg.addColorStop(0.55, '#82673d');
        bg.addColorStop(1, '#5e4827');
      } else if (cen.nome === 'Abismo') {
        bg.addColorStop(0, '#0a2547');
        bg.addColorStop(0.55, '#061833');
        bg.addColorStop(1, '#030d1f');
      } else if (cen.nome === 'Sakura') {
        bg.addColorStop(0, '#edd9c9');
        bg.addColorStop(0.55, '#d9bfa9');
        bg.addColorStop(1, '#bf9f87');
      } else if (cen.nome === 'Cyber') {
        bg.addColorStop(0, '#101636');
        bg.addColorStop(0.55, '#080b21');
        bg.addColorStop(1, '#040614');
      } else if (cen.nome === 'Nuvens') {
        bg.addColorStop(0, '#ffffff');
        bg.addColorStop(0.55, '#e0f2fe');
        bg.addColorStop(1, '#bae6fd');
      } else if (cen.nome === 'Relógio') {
        bg.addColorStop(0, '#6b4526');
        bg.addColorStop(0.55, '#4d2f18');
        bg.addColorStop(1, '#331d0c');
      } else {
        bg.addColorStop(0, '#132445');
        bg.addColorStop(0.55, '#0c1830');
        bg.addColorStop(1, '#070e20');
      }
      x.fillStyle = bg;
      x.fillRect(0, 0, LW, LH);

      if (cen.nome === 'Campo') {
        // Soft sunlit clearings and shaded meadow depressions
        for (let i = 0; i < 28; i++) {
          const px = rng() * LW;
          const py = rng() * LH;
          const rx = LW * (0.12 + rng() * 0.18);
          const ry = rx * (0.55 + rng() * 0.35);
          const warm = rng() > 0.45;
          const grad = x.createRadialGradient(px, py, rx * 0.08, px, py, rx);
          if (warm) {
            grad.addColorStop(0, 'rgba(158, 204, 88, 0.24)');
            grad.addColorStop(1, 'rgba(158, 204, 88, 0)');
          } else {
            grad.addColorStop(0, 'rgba(34, 68, 20, 0.26)');
            grad.addColorStop(1, 'rgba(34, 68, 20, 0)');
          }
          x.fillStyle = grad;
          x.beginPath();
          x.ellipse(px, py, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
          x.fill();
        }

        // Subtle organic soil & moss patches
        for (let i = 0; i < 12; i++) {
          const px = rng() * LW;
          const py = rng() * LH;
          const rx = 20 + rng() * 44;
          const ry = rx * (0.5 + rng() * 0.35);
          drawOrganicBlob(x, px, py, rx, ry, rng() * Math.PI, rng, 0.3);
          const dg = x.createRadialGradient(px - rx * 0.2, py - ry * 0.2, 2, px, py, rx);
          dg.addColorStop(0, 'rgba(116, 92, 62, 0.22)');
          dg.addColorStop(1, 'rgba(84, 66, 44, 0)');
          x.fillStyle = dg;
          x.fill();
        }

        // Fine turf grain
        applyMicroGrain(x, LW, LH, rng, 'rgba(195,232,120,0.09)', 'rgba(22,48,14,0.1)', 110);

        // Dense natural grass blade clusters leaning softly in the breeze
        const tuftCount = Math.min(260, Math.floor((LW * LH) / 1450));
        x.lineCap = 'round';
        for (let i = 0; i < tuftCount; i++) {
          const px = rng() * LW;
          const py = rng() * LH;
          const blades = 3 + Math.floor(rng() * 4);
          const hBase = 6 + rng() * 9;
          const tone = rng();
          // Ground contact shadow
          x.fillStyle = 'rgba(18, 40, 12, 0.22)';
          x.beginPath();
          x.ellipse(px + 1, py + 2, 5 + rng() * 3, 2.2, 0, 0, Math.PI * 2);
          x.fill();
          for (let b = 0; b < blades; b++) {
            const oxb = (b - (blades - 1) / 2) * (2 + rng() * 1.4);
            const h = hBase * (0.7 + rng() * 0.5);
            const lean = 2.5 + rng() * 4.5 + oxb * 0.6;
            const gBlade = x.createLinearGradient(px + oxb, py, px + oxb + lean, py - h);
            gBlade.addColorStop(0, tone > 0.5 ? '#3e6920' : '#4a7a26');
            gBlade.addColorStop(1, tone > 0.5 ? '#8fc44d' : '#7cb13e');
            x.strokeStyle = gBlade;
            x.lineWidth = 1.1 + rng() * 0.9;
            x.beginPath();
            x.moveTo(px + oxb, py + 1);
            x.quadraticCurveTo(px + oxb + lean * 0.35, py - h * 0.55, px + oxb + lean, py - h);
            x.stroke();
          }
        }

        // Smooth river pebbles with natural AO shadows
        for (let i = 0; i < 20; i++) {
          const px = rng() * LW;
          const py = rng() * LH;
          const rx = 3 + rng() * 5.5;
          const ry = rx * (0.65 + rng() * 0.25);
          const rot = rng() * Math.PI;
          x.fillStyle = 'rgba(16, 32, 10, 0.32)';
          x.beginPath();
          x.ellipse(px + 1.8, py + 2.2, rx * 1.05, ry * 0.85, rot, 0, Math.PI * 2);
          x.fill();
          drawOrganicBlob(x, px, py, rx, ry, rot, rng, 0.14, 8);
          const sg = x.createRadialGradient(px - rx * 0.35, py - ry * 0.35, 0.5, px, py, rx * 1.2);
          sg.addColorStop(0, '#c0bab0');
          sg.addColorStop(0.55, '#8c8378');
          sg.addColorStop(1, '#585046');
          x.fillStyle = sg;
          x.fill();
          x.fillStyle = 'rgba(255,255,255,0.28)';
          x.beginPath();
          x.ellipse(px - rx * 0.28, py - ry * 0.25, rx * 0.35, ry * 0.22, rot - 0.3, 0, Math.PI * 2);
          x.fill();
        }

        // Tiny organic wildflower clusters
        const clusterCount = 9;
        const petalsPalette = [
          ['#fffdf5', '#f2c12e'],
          ['#ffe57f', '#d97706'],
          ['#f8d1e0', '#e5b822'],
          ['#dbeafe', '#facc15'],
        ];
        for (let cIdx = 0; cIdx < clusterCount; cIdx++) {
          const cx = 24 + rng() * Math.max(10, LW - 48);
          const cy = 24 + rng() * Math.max(10, LH - 48);
          const [petalCol, centerCol] = petalsPalette[Math.floor(rng() * petalsPalette.length)];
          const flowers = 2 + Math.floor(rng() * 3);
          for (let f = 0; f < flowers; f++) {
            const fx = cx + (rng() - 0.5) * 28;
            const fy = cy + (rng() - 0.5) * 24;
            const pr = 1.6 + rng() * 1.1;
            x.fillStyle = 'rgba(20,40,12,0.25)';
            x.beginPath();
            x.arc(fx + 0.8, fy + 1.1, pr * 2.1, 0, Math.PI * 2);
            x.fill();
            x.fillStyle = petalCol;
            for (let p = 0; p < 5; p++) {
              const a = (p / 5) * Math.PI * 2 + rng() * 0.25;
              x.beginPath();
              x.arc(fx + Math.cos(a) * pr * 1.15, fy + Math.sin(a) * pr * 1.15, pr * 0.78, 0, Math.PI * 2);
              x.fill();
            }
            x.fillStyle = centerCol;
            x.beginPath();
            x.arc(fx, fy, pr * 0.68, 0, Math.PI * 2);
            x.fill();
          }
        }

        // Scattered mossy garden stepping stones in the sunlit left meadow (no brown road stripe!)
        x.save();
        for (let s = 0; s < 9; s++) {
          const u = (s + 0.6) / 9;
          const mu = 1 - u;
          const sx =
            mu * mu * mu * (LW * 0.14) +
            3 * mu * mu * u * (LW * 0.22) +
            3 * mu * u * u * (LW * 0.48) +
            u * u * u * (LW * 0.52) +
            (rng() - 0.5) * 14;
          const sy =
            mu * mu * mu * (LH * 0.92) +
            3 * mu * mu * u * (LH * 0.62) +
            3 * mu * u * u * (LH * 0.36) +
            u * u * u * (LH * 0.08) +
            (rng() - 0.5) * 10;
          if (sampleWaterDepth('Campo', sx, sy, LW, LH, T) > 0) continue;
          const rx = 5 + rng() * 4.8;
          const ry = rx * (0.62 + rng() * 0.25);
          const rot = rng() * Math.PI;
          x.fillStyle = 'rgba(26, 54, 14, 0.24)';
          x.beginPath();
          x.ellipse(sx + 1.5, sy + 2, rx, ry, rot, 0, Math.PI * 2);
          x.fill();
          drawOrganicBlob(x, sx, sy, rx, ry, rot, rng, 0.16, 7);
          const stg = x.createRadialGradient(sx - rx * 0.3, sy - ry * 0.3, 0.5, sx, sy, rx * 1.1);
          stg.addColorStop(0, 'rgba(210, 206, 194, 0.62)');
          stg.addColorStop(1, 'rgba(128, 134, 118, 0.5)');
          x.fillStyle = stg;
          x.fill();
        }
        x.restore();

        // Lush fern fronds & clover clusters tucked near corners/edges
        for (let i = 0; i < 12; i++) {
          const onEdge = i < 8;
          const fx = onEdge ? (rng() > 0.5 ? 14 + rng() * 44 : LW - 14 - rng() * 44) : 40 + rng() * Math.max(10, LW - 80);
          const fy = 22 + rng() * Math.max(10, LH - 44);
          const leaves = 5 + Math.floor(rng() * 3);
          const baseAng = rng() * Math.PI * 2;
          for (let l = 0; l < leaves; l++) {
            const ang = baseAng + (l / leaves) * Math.PI * 2;
            const len = 8 + rng() * 9;
            x.save();
            x.translate(fx, fy);
            x.rotate(ang);
            x.fillStyle = 'rgba(16, 38, 10, 0.22)';
            x.beginPath();
            x.ellipse(len * 0.55 + 1, 2, len * 0.55, len * 0.24, 0, 0, Math.PI * 2);
            x.fill();
            const fg = x.createLinearGradient(0, 0, len, 0);
            fg.addColorStop(0, '#36641b');
            fg.addColorStop(1, '#79ba3d');
            x.fillStyle = fg;
            x.beginPath();
            x.ellipse(len * 0.5, 0, len * 0.55, len * 0.24, 0, 0, Math.PI * 2);
            x.fill();
            x.restore();
          }
        }

        // Cute tiny red-capped & tan forest mushrooms with shadows
        for (let i = 0; i < 7; i++) {
          const mx = 22 + rng() * Math.max(10, LW - 44);
          const my = 22 + rng() * Math.max(10, LH - 44);
          const mr = 3.2 + rng() * 2.5;
          const redCap = rng() > 0.38;
          x.fillStyle = 'rgba(16, 34, 10, 0.32)';
          x.beginPath();
          x.ellipse(mx + 2, my + 2.4, mr * 1.15, mr * 0.85, 0, 0, Math.PI * 2);
          x.fill();
          const mg = x.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, 0.5, mx, my, mr);
          if (redCap) {
            mg.addColorStop(0, '#f05a4a');
            mg.addColorStop(1, '#a6261d');
          } else {
            mg.addColorStop(0, '#e8c494');
            mg.addColorStop(1, '#9c6e3c');
          }
          x.fillStyle = mg;
          x.beginPath();
          x.arc(mx, my, mr, 0, Math.PI * 2);
          x.fill();
          if (redCap) {
            x.fillStyle = 'rgba(255,248,236,0.9)';
            x.beginPath();
            x.arc(mx - mr * 0.32, my - mr * 0.22, mr * 0.18, 0, Math.PI * 2);
            x.arc(mx + mr * 0.3, my + mr * 0.18, mr * 0.15, 0, Math.PI * 2);
            x.arc(mx + mr * 0.15, my - mr * 0.4, mr * 0.13, 0, Math.PI * 2);
            x.fill();
          }
        }

        // Scattered fallen leaves resting on the turf
        for (let i = 0; i < 18; i++) {
          const lx = rng() * LW;
          const ly = rng() * LH;
          const lLen = 3.5 + rng() * 3.5;
          const ang = rng() * Math.PI * 2;
          x.save();
          x.translate(lx, ly);
          x.rotate(ang);
          x.fillStyle = rng() > 0.55 ? 'rgba(218, 166, 56, 0.58)' : 'rgba(130, 186, 58, 0.55)';
          x.beginPath();
          x.ellipse(0, 0, lLen, lLen * 0.42, 0, 0, Math.PI * 2);
          x.fill();
          x.restore();
        }

        // Soft dappled sunlight beams across the meadow
        for (let i = 0; i < 3; i++) {
          const bx = LW * (0.15 + i * 0.32 + (rng() - 0.5) * 0.08);
          const bgBeam = x.createLinearGradient(bx - 55, 0, bx + 95, LH);
          bgBeam.addColorStop(0, 'rgba(255, 250, 200, 0.11)');
          bgBeam.addColorStop(0.5, 'rgba(255, 250, 200, 0.04)');
          bgBeam.addColorStop(1, 'rgba(255, 250, 200, 0)');
          x.fillStyle = bgBeam;
          x.beginPath();
          x.moveTo(bx - 35, 0);
          x.lineTo(bx + 30, 0);
          x.lineTo(bx + 150, LH);
          x.lineTo(bx + 65, LH);
          x.closePath();
          x.fill();
        }

        // Rich organic forest river with undulating mossy grassy banks (zero road stripes or highway dashes!)
        const brookPts: {x: number; y: number; nx: number; ny: number; w: number}[] = [];
        const bSteps = 44;
        const p0x = LW * 0.62;
        const p0y = LH + 20;
        const p1x = LW * 0.7;
        const p1y = LH * 0.72;
        const p2x = LW * 0.94;
        const p2y = LH * 0.56;
        const p3x = LW + 24;
        const p3y = LH * 0.34;
        for (let i = 0; i <= bSteps; i++) {
          const u = i / bSteps;
          const mu = 1 - u;
          const px = mu * mu * mu * p0x + 3 * mu * mu * u * p1x + 3 * mu * u * u * p2x + u * u * u * p3x;
          const py = mu * mu * mu * p0y + 3 * mu * mu * u * p1y + 3 * mu * u * u * p2y + u * u * u * p3y;
          const tx = 3 * mu * mu * (p1x - p0x) + 6 * mu * u * (p2x - p1x) + 3 * u * u * (p3x - p2x);
          const ty = 3 * mu * mu * (p1y - p0y) + 6 * mu * u * (p2y - p1y) + 3 * u * u * (p3y - p2y);
          const len = Math.hypot(tx, ty) || 1;
          const nx = -ty / len;
          const ny = tx / len;
          const naturalW = Math.max(15, T * 0.78) + Math.sin(u * 13.5) * 3.2 + Math.cos(u * 7.2) * 2.1;
          brookPts.push({x: px, y: py, nx, ny, w: naturalW});
        }
        const traceOrganicRiver = (scaleW: number) => {
          x.beginPath();
          for (let i = 0; i < brookPts.length; i++) {
            const p = brookPts[i];
            const rx = p.x + p.nx * p.w * scaleW;
            const ry = p.y + p.ny * p.w * scaleW;
            if (i === 0) x.moveTo(rx, ry);
            else x.lineTo(rx, ry);
          }
          for (let i = brookPts.length - 1; i >= 0; i--) {
            const p = brookPts[i];
            const lx = p.x - p.nx * p.w * scaleW;
            const ly = p.y - p.ny * p.w * scaleW;
            x.lineTo(lx, ly);
          }
          x.closePath();
        };

        x.save();
        x.lineCap = 'round';
        x.lineJoin = 'round';
        // Lush dark-emerald mossy riverbank shade hugging the shore (blends right into grass)
        traceOrganicRiver(1.28);
        x.fillStyle = 'rgba(34, 78, 22, 0.56)';
        x.fill();
        // Shallow sunlit turquoise-green water shelf (fully opaque so ground texture never shows beneath)
        traceOrganicRiver(1.04);
        const outerRivG = x.createLinearGradient(LW * 0.62, LH, LW, LH * 0.34);
        outerRivG.addColorStop(0, '#3cb8c9');
        outerRivG.addColorStop(0.5, '#4ec7d4');
        outerRivG.addColorStop(1, '#36afc4');
        x.fillStyle = outerRivG;
        x.fill();
        // Soft sunlit shoreline foam edge
        x.strokeStyle = 'rgba(218, 250, 255, 0.42)';
        x.lineWidth = 1.6;
        x.stroke();
        // Deep clear azure river channel curving naturally inside
        traceOrganicRiver(0.64);
        const deepRivG = x.createLinearGradient(LW * 0.62, LH, LW, LH * 0.34);
        deepRivG.addColorStop(0, '#187b9e');
        deepRivG.addColorStop(0.5, '#1d8cb0');
        deepRivG.addColorStop(1, '#146a8c');
        x.fillStyle = deepRivG;
        x.fill();

        // Organic curved flow ribbons (smooth undulating water streamlines, NOT dashed road lines!)
        x.strokeStyle = 'rgba(205, 248, 255, 0.34)';
        x.lineWidth = 1.4;
        for (let rIdx = 0; rIdx < 5; rIdx++) {
          const uStart = 0.08 + rIdx * 0.18;
          const uEnd = Math.min(0.95, uStart + 0.12);
          const sideOff = (rIdx % 2 === 0 ? -0.26 : 0.24) * brookPts[0].w;
          x.beginPath();
          for (let s = 0; s <= 10; s++) {
            const idx = Math.min(bSteps, Math.round((uStart + ((uEnd - uStart) * s) / 10) * bSteps));
            const p = brookPts[idx];
            const wave = Math.sin(s * 0.9 + rIdx) * 2.2;
            const wx = p.x + p.nx * (sideOff + wave);
            const wy = p.y + p.ny * (sideOff + wave);
            if (s === 0) x.moveTo(wx, wy);
            else x.lineTo(wx, wy);
          }
          x.stroke();
        }

        // Smooth wet river stones & pebbles nestled along both banks with water foam crescents
        const bankStones: [number, number, number][] = [
          [0.14, 0.92, 6.5],
          [0.17, 1.04, 4.2],
          [0.26, -0.94, 7.2],
          [0.39, 0.96, 6.2],
          [0.43, -0.98, 5.4],
          [0.64, 0.95, 7.0],
          [0.72, -0.92, 6.4],
          [0.84, 0.94, 6.8],
          [0.89, -0.96, 5.2],
        ];
        bankStones.forEach(([uPos, side, rStone]) => {
          const p = brookPts[Math.min(bSteps, Math.round(uPos * bSteps))];
          const sx = p.x + p.nx * p.w * side;
          const sy = p.y + p.ny * p.w * side;
          x.fillStyle = 'rgba(14, 48, 64, 0.35)';
          x.beginPath();
          x.ellipse(sx + 1.5, sy + 2, rStone * 1.15, rStone * 0.85, 0.2, 0, Math.PI * 2);
          x.fill();
          drawOrganicBlob(x, sx, sy, rStone, rStone * 0.78, uPos * 6, rng, 0.16, 7);
          const rg = x.createRadialGradient(sx - rStone * 0.3, sy - rStone * 0.3, 0.5, sx, sy, rStone * 1.1);
          rg.addColorStop(0, '#c8ccc8');
          rg.addColorStop(0.6, '#7f8785');
          rg.addColorStop(1, '#47524f');
          x.fillStyle = rg;
          x.fill();
          // Tiny moss cap & white water foam hugging the wet rock
          x.fillStyle = 'rgba(92, 168, 48, 0.65)';
          x.beginPath();
          x.arc(sx - rStone * 0.22, sy - rStone * 0.2, rStone * 0.38, 0, Math.PI * 2);
          x.fill();
          x.strokeStyle = 'rgba(230, 252, 255, 0.55)';
          x.lineWidth = 1.2;
          x.beginPath();
          x.arc(sx, sy, rStone + 1.5, 0, Math.PI);
          x.stroke();
        });

        // Floating green lily pads & blooming pink/white water lilies in calm eddies
        const lilies: [number, number, number, boolean][] = [
          [0.22, 0.42, 6.2, true],
          [0.25, 0.56, 4.8, false],
          [0.44, -0.38, 6.0, false],
          [0.74, 0.38, 6.4, true],
          [0.78, 0.54, 4.6, false],
        ];
        lilies.forEach(([uPos, side, lr, hasFlower], lIdx) => {
          const p = brookPts[Math.min(bSteps, Math.round(uPos * bSteps))];
          const lx = p.x + p.nx * p.w * side;
          const ly = p.y + p.ny * p.w * side;
          x.fillStyle = 'rgba(12, 54, 72, 0.34)';
          x.beginPath();
          x.arc(lx + 1.2, ly + 1.8, lr, 0, Math.PI * 2);
          x.fill();
          const lg = x.createRadialGradient(lx - lr * 0.25, ly - lr * 0.25, 1, lx, ly, lr);
          lg.addColorStop(0, '#80d856');
          lg.addColorStop(1, '#2c7e34');
          x.fillStyle = lg;
          x.beginPath();
          x.arc(lx, ly, lr, 0.35 + lIdx, Math.PI * 2 - 0.2 + lIdx);
          x.lineTo(lx, ly);
          x.closePath();
          x.fill();
          if (hasFlower) {
            x.fillStyle = lIdx === 0 ? '#fbcfe8' : '#ffffff';
            for (let pt = 0; pt < 5; pt++) {
              const pa = (pt / 5) * Math.PI * 2;
              x.beginPath();
              x.ellipse(lx + Math.cos(pa) * 2.2, ly + Math.sin(pa) * 2.2, 2.2, 1.3, pa, 0, Math.PI * 2);
              x.fill();
            }
            x.fillStyle = '#fde047';
            x.beginPath();
            x.arc(lx, ly, 1.4, 0, Math.PI * 2);
            x.fill();
          }
        });

        // Clusters of riverside reeds & cattails growing along the grassy banks
        const reedBanks: [number, number][] = [
          [0.12, -1.12],
          [0.32, 1.12],
          [0.68, -1.12],
          [0.86, 1.1],
        ];
        reedBanks.forEach(([uPos, side]) => {
          const p = brookPts[Math.min(bSteps, Math.round(uPos * bSteps))];
          const rx = p.x + p.nx * p.w * side;
          const ry = p.y + p.ny * p.w * side;
          for (let b = 0; b < 4; b++) {
            const oxR = (b - 1.5) * 3.2;
            const hR = 11 + (b % 2) * 4;
            x.strokeStyle = '#3c7a24';
            x.lineWidth = 1.6;
            x.beginPath();
            x.moveTo(rx + oxR, ry + 2);
            x.quadraticCurveTo(rx + oxR + (b - 1.5) * 1.8, ry - hR * 0.55, rx + oxR + (b - 1.5) * 3, ry - hR);
            x.stroke();
            if (b === 1 || b === 2) {
              x.fillStyle = '#6b4226';
              x.beginPath();
              x.ellipse(rx + oxR + (b - 1.5) * 2.4, ry - hR * 0.72, 1.6, 3.6, 0.15, 0, Math.PI * 2);
              x.fill();
            }
          }
        });
        x.restore();

        // Rustic timber footbridge crossing the brook
        x.save();
        x.translate(LW * 0.79, LH * 0.61);
        x.rotate(-0.62);
        x.fillStyle = 'rgba(18, 36, 16, 0.35)';
        x.fillRect(-20, -14, 44, 34);
        for (let p = -2; p <= 2; p++) {
          x.fillStyle = p % 2 === 0 ? '#8c6239' : '#7a522e';
          x.fillRect(p * 8 - 3.5, -17, 7, 34);
          x.fillStyle = 'rgba(255, 232, 195, 0.2)';
          x.fillRect(p * 8 - 3.5, -17, 7, 3);
        }
        // Wooden rails
        x.fillStyle = '#5c3c20';
        x.fillRect(-21, -19, 42, 4);
        x.fillRect(-21, 15, 42, 4);
        x.restore();

        // Fallen mossy log nestled near the top-left edge
        x.save();
        x.translate(LW * 0.24, LH * 0.14);
        x.rotate(0.45);
        x.fillStyle = 'rgba(18, 38, 12, 0.32)';
        x.beginPath();
        x.ellipse(2, 4, 24, 7.5, 0, 0, Math.PI * 2);
        x.fill();
        const logG = x.createLinearGradient(0, -6, 0, 6);
        logG.addColorStop(0, '#7c5838');
        logG.addColorStop(0.5, '#593d24');
        logG.addColorStop(1, '#3b2615');
        x.fillStyle = logG;
        retRedondo(x, -22, -6, 44, 12, 5);
        x.fill();
        // Moss patches along the log
        x.fillStyle = 'rgba(110, 178, 56, 0.72)';
        x.beginPath();
        x.ellipse(-7, -3, 7, 3.2, 0.1, 0, Math.PI * 2);
        x.ellipse(9, -2, 6, 2.8, -0.2, 0, Math.PI * 2);
        x.fill();
        x.restore();

        // Lush bushes framing the forest edge & tree bases
        const campBushes: [number, number, number, 'berry' | 'flower' | 'none'][] = [
          [LW * 0.18, 18, 17, 'berry'],
          [LW * 0.82, 20, 16, 'flower'],
          [16, LH * 0.36, 15, 'flower'],
          [LW - 16, LH * 0.26, 16, 'berry'],
          [18, LH * 0.72, 17, 'none'],
          [LW * 0.44, LH - 14, 15, 'flower'],
          [LW * 0.28, LH - 16, 16, 'berry'],
          [LW * 0.9, LH * 0.78, 16, 'flower'],
        ];
        campBushes.forEach(([bx, by, br, acc]) => drawBushCluster(x, bx, by, br, rng, acc));

        // Layered leafy oak & pine trees framing all 4 corners and outer flanks
        const trBase = Math.max(24, T * 1.15);
        const campoTrees: [number, number, number, number][] = [
          [12, 14, trBase * 1.25, 0],
          [46, 8, trBase * 0.86, 0.8],
          [8, 52, trBase * 0.9, 0],
          [LW - 12, 14, trBase * 1.2, 0],
          [LW - 46, 10, trBase * 0.84, 0.8],
          [LW - 6, 56, trBase * 0.85, 0],
          [10, LH - 14, trBase * 1.22, 0],
          [48, LH - 8, trBase * 0.82, 0.8],
          [LW - 10, LH - 14, trBase * 1.28, 0],
          [LW - 44, LH - 12, trBase * 0.85, 0],
          [6, LH * 0.52, trBase * 0.86, 0],
          [LW - 6, LH * 0.14, trBase * 0.78, 0.8],
        ];
        campoTrees.forEach(([tx, ty, tr, warm]) => drawOakTree(x, tx, ty, tr, rng, warm, 'base'));

        // --- INTERIOR LANDMARKS (inside the clearing, grounded softly for crisp snake visibility) ---
        // Ancient mossy stone wishing well with shimmering water & wooden roof beam
        const wellX = LW * 0.27;
        const wellY = LH * 0.31;
        const wellR = Math.max(15, T * 0.72);
        x.save();
        x.fillStyle = 'rgba(18, 38, 10, 0.3)';
        x.beginPath();
        x.ellipse(wellX + 4, wellY + 5, wellR * 1.18, wellR * 0.96, 0.15, 0, Math.PI * 2);
        x.fill();
        // Stone ring rim
        const stoneG = x.createRadialGradient(wellX - wellR * 0.3, wellY - wellR * 0.3, 2, wellX, wellY, wellR);
        stoneG.addColorStop(0, '#c2bbb0');
        stoneG.addColorStop(0.7, '#878076');
        stoneG.addColorStop(1, '#4f4a42');
        x.fillStyle = stoneG;
        x.beginPath();
        x.arc(wellX, wellY, wellR, 0, Math.PI * 2);
        x.fill();
        // Deep shimmering water inside well
        const wwG = x.createRadialGradient(wellX - 3, wellY - 3, 1, wellX, wellY, wellR * 0.64);
        wwG.addColorStop(0, '#4fc3dc');
        wwG.addColorStop(0.65, '#1d698c');
        wwG.addColorStop(1, '#0e324a');
        x.fillStyle = wwG;
        x.beginPath();
        x.arc(wellX, wellY, wellR * 0.64, 0, Math.PI * 2);
        x.fill();
        // Subtle water sparkle
        x.fillStyle = 'rgba(225,250,255,0.6)';
        x.beginPath();
        x.arc(wellX - wellR * 0.2, wellY - wellR * 0.22, 2.2, 0, Math.PI * 2);
        x.fill();
        // Wooden cross-beam & bucket rope
        x.fillStyle = '#6d4728';
        x.fillRect(wellX - wellR * 1.05, wellY - 3, wellR * 2.1, 6);
        x.strokeStyle = 'rgba(222, 204, 165, 0.85)';
        x.lineWidth = 1.6;
        x.beginPath();
        x.moveTo(wellX, wellY - 2);
        x.lineTo(wellX, wellY + wellR * 0.36);
        x.stroke();
        // Tiny mossy spots on stone rim
        x.fillStyle = 'rgba(104, 168, 48, 0.72)';
        x.beginPath();
        x.arc(wellX - wellR * 0.62, wellY + wellR * 0.52, 3.6, 0, Math.PI * 2);
        x.arc(wellX + wellR * 0.68, wellY - wellR * 0.42, 3.0, 0, Math.PI * 2);
        x.fill();
        x.restore();

        // Cut wooden tree stumps with visible growth rings scattered in the meadow
        const stumps: [number, number, number][] = [
          [LW * 0.66, LH * 0.25, 10],
          [LW * 0.32, LH * 0.74, 11],
          [LW * 0.54, LH * 0.56, 8.5],
        ];
        stumps.forEach(([sx, sy, sr]) => {
          x.fillStyle = 'rgba(18, 38, 10, 0.26)';
          x.beginPath();
          x.ellipse(sx + 2.5, sy + 3.2, sr * 1.15, sr * 0.88, 0.1, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#5c3c22';
          x.beginPath();
          x.arc(sx, sy, sr, 0, Math.PI * 2);
          x.fill();
          const wg = x.createRadialGradient(sx - 1.5, sy - 1.5, 1, sx, sy, sr * 0.78);
          wg.addColorStop(0, '#edd0a4');
          wg.addColorStop(1, '#bd905c');
          x.fillStyle = wg;
          x.beginPath();
          x.arc(sx, sy, sr * 0.78, 0, Math.PI * 2);
          x.fill();
          x.strokeStyle = 'rgba(116, 76, 38, 0.45)';
          x.lineWidth = 0.8;
          x.beginPath();
          x.arc(sx, sy, sr * 0.48, 0, Math.PI * 2);
          x.stroke();
          x.beginPath();
          x.arc(sx, sy, sr * 0.22, 0, Math.PI * 2);
          x.stroke();
        });

        // Short rustic wooden fence segments flanking the meadow path
        const drawFence = (x1: number, y1: number, x2: number, y2: number, posts: number) => {
          x.save();
          x.strokeStyle = 'rgba(20, 40, 12, 0.24)';
          x.lineWidth = 5;
          x.lineCap = 'round';
          x.beginPath();
          x.moveTo(x1 + 2, y1 + 3);
          x.lineTo(x2 + 2, y2 + 3);
          x.stroke();
          x.strokeStyle = '#7d5633';
          x.lineWidth = 3.4;
          x.beginPath();
          x.moveTo(x1, y1);
          x.lineTo(x2, y2);
          x.stroke();
          for (let p = 0; p <= posts; p++) {
            const u = p / posts;
            const px = x1 + (x2 - x1) * u;
            const py = y1 + (y2 - y1) * u;
            x.fillStyle = '#5c3c20';
            x.beginPath();
            x.arc(px, py, 3.2, 0, Math.PI * 2);
            x.fill();
            x.fillStyle = '#a87a4e';
            x.beginPath();
            x.arc(px - 0.8, py - 0.8, 1.4, 0, Math.PI * 2);
            x.fill();
          }
          x.restore();
        };
        drawFence(LW * 0.34, LH * 0.42, LW * 0.47, LH * 0.35, 3);
        drawFence(LW * 0.56, LH * 0.72, LW * 0.67, LH * 0.76, 2);

        // Rich interior wildflower beds & clover rings
        const flowerBeds: [number, number, string, string][] = [
          [LW * 0.46, LH * 0.24, '#f87171', '#fde047'], // poppies
          [LW * 0.62, LH * 0.46, '#c084fc', '#fef08a'], // lavender
          [LW * 0.36, LH * 0.58, '#fffdf5', '#facc15'], // daisies
          [LW * 0.52, LH * 0.78, '#fbbf24', '#b45309'], // marigolds
          [LW * 0.74, LH * 0.38, '#fda4af', '#fef08a'], // pink blossoms
        ];
        flowerBeds.forEach(([fx, fy, petal, center]) => {
          x.fillStyle = 'rgba(28, 62, 16, 0.28)';
          x.beginPath();
          x.ellipse(fx, fy, 20, 14, rng() * Math.PI, 0, Math.PI * 2);
          x.fill();
          for (let f = 0; f < 6; f++) {
            const oxF = (rng() - 0.5) * 28;
            const oyF = (rng() - 0.5) * 20;
            const pr = 2.0 + rng() * 1.1;
            x.fillStyle = petal;
            for (let p = 0; p < 5; p++) {
              const a = (p / 5) * Math.PI * 2;
              x.beginPath();
              x.arc(fx + oxF + Math.cos(a) * pr * 1.1, fy + oyF + Math.sin(a) * pr * 1.1, pr * 0.72, 0, Math.PI * 2);
              x.fill();
            }
            x.fillStyle = center;
            x.beginPath();
            x.arc(fx + oxF, fy + oyF, pr * 0.62, 0, Math.PI * 2);
            x.fill();
          }
        });

        // Soft interior shade bushes & low dappled oak trees (translucent so snake stays vivid!)
        drawBushCluster(x, LW * 0.42, LH * 0.64, 13, rng, 'flower');
        drawBushCluster(x, LW * 0.6, LH * 0.34, 12, rng, 'berry');
        x.save();
        x.globalAlpha = 0.85;
        drawOakTree(x, LW * 0.24, LH * 0.54, Math.max(20, T * 0.88), rng, 0.2, 'base');
        drawOakTree(x, LW * 0.76, LH * 0.26, Math.max(19, T * 0.82), rng, 0.8, 'base');
        x.restore();
      } else if (cen.nome === 'Deserto') {
        // Sculpted continuous sand dune bands with sunlit crests and warm shadowed troughs
        const duneCount = Math.max(5, Math.floor(LH / 68));
        for (let i = 0; i < duneCount; i++) {
          const yBase = (i / duneCount) * LH;
          const amp = 16 + rng() * 22;
          const freq = 0.008 + rng() * 0.008;
          const phase = rng() * Math.PI * 2;
          const dg = x.createLinearGradient(0, yBase - amp, 0, yBase + 68);
          dg.addColorStop(0, 'rgba(255, 232, 186, 0.38)');
          dg.addColorStop(0.28, 'rgba(232, 184, 120, 0.08)');
          dg.addColorStop(0.62, 'rgba(158, 96, 42, 0.22)');
          dg.addColorStop(1, 'rgba(158, 96, 42, 0)');
          x.fillStyle = dg;
          x.beginPath();
          x.moveTo(0, yBase + 75);
          for (let px = 0; px <= LW; px += 12) {
            const py = yBase + Math.sin(px * freq + phase) * amp + Math.cos(px * freq * 0.45) * 8;
            x.lineTo(px, py);
          }
          x.lineTo(LW, yBase + 75);
          x.closePath();
          x.fill();

          // Delicate sunlit crest line
          x.strokeStyle = 'rgba(255, 244, 214, 0.28)';
          x.lineWidth = 1.6;
          x.beginPath();
          for (let px = 0; px <= LW; px += 12) {
            const py = yBase + Math.sin(px * freq + phase) * amp + Math.cos(px * freq * 0.45) * 8;
            if (px === 0) x.moveTo(px, py);
            else x.lineTo(px, py);
          }
          x.stroke();
        }

        // Fine wind-blown sand ripples
        x.lineWidth = 1;
        for (let i = 0; i < 42; i++) {
          const rx = rng() * LW;
          const ry = rng() * LH;
          const len = 28 + rng() * 56;
          x.strokeStyle = rng() > 0.5 ? 'rgba(255,240,205,0.16)' : 'rgba(138,82,32,0.14)';
          x.beginPath();
          x.moveTo(rx, ry);
          x.quadraticCurveTo(rx + len * 0.5, ry + (rng() - 0.5) * 8, rx + len, ry + (rng() - 0.5) * 4);
          x.stroke();
        }

        // Quartz sand micro-grain
        applyMicroGrain(x, LW, LH, rng, 'rgba(255,248,225,0.16)', 'rgba(130,78,34,0.12)', 85);

        // Sandstone pebbles
        for (let i = 0; i < 24; i++) {
          const px = rng() * LW;
          const py = rng() * LH;
          const r = 2 + rng() * 4.5;
          x.fillStyle = 'rgba(110, 62, 22, 0.28)';
          x.beginPath();
          x.ellipse(px + 1.5, py + 1.8, r * 1.1, r * 0.72, 0, 0, Math.PI * 2);
          x.fill();
          drawOrganicBlob(x, px, py, r, r * 0.75, rng() * Math.PI, rng, 0.2, 7);
          const pg = x.createRadialGradient(px - r * 0.3, py - r * 0.3, 0.3, px, py, r * 1.1);
          pg.addColorStop(0, '#f0d2a8');
          pg.addColorStop(1, '#9c6839');
          x.fillStyle = pg;
          x.fill();
        }

        // Rounded, shaded desert succulents/mini cacti (no blocky rectangles)
        for (let i = 0; i < 7; i++) {
          const px = 22 + rng() * Math.max(10, LW - 44);
          const py = 22 + rng() * Math.max(10, LH - 44);
          const r = 6 + rng() * 4.5;
          x.fillStyle = 'rgba(110, 62, 22, 0.26)';
          x.beginPath();
          x.ellipse(px + 4, py + 5, r * 1.15, r * 0.75, 0.2, 0, Math.PI * 2);
          x.fill();
          // Rosette / ribbed cactus top-down
          const lobes = 7;
          for (let j = 0; j < lobes; j++) {
            const a = (j / lobes) * Math.PI * 2 + rng() * 0.1;
            const lx = px + Math.cos(a) * r * 0.42;
            const ly = py + Math.sin(a) * r * 0.42;
            const lg = x.createRadialGradient(lx - 1.5, ly - 1.5, 0.5, lx, ly, r * 0.55);
            lg.addColorStop(0, '#9ac258');
            lg.addColorStop(1, '#4b7328');
            x.fillStyle = lg;
            x.beginPath();
            x.arc(lx, ly, r * 0.52, 0, Math.PI * 2);
            x.fill();
          }
          x.fillStyle = '#c5e082';
          x.beginPath();
          x.arc(px, py, r * 0.24, 0, Math.PI * 2);
          x.fill();
          // Tiny blooming cactus flower on some succulents
          if (i % 2 === 0) {
            x.fillStyle = i % 4 === 0 ? '#f472b6' : '#fde047';
            for (let p = 0; p < 5; p++) {
              const fa = (p / 5) * Math.PI * 2;
              x.beginPath();
              x.arc(px + Math.cos(fa) * 2.2, py + Math.sin(fa) * 2.2, 1.3, 0, Math.PI * 2);
              x.fill();
            }
          }
        }

        // Half-buried weathered sandstone ruin flagstones
        for (let i = 0; i < 6; i++) {
          const sx = 28 + rng() * Math.max(10, LW - 56);
          const sy = 28 + rng() * Math.max(10, LH - 56);
          const sw = 18 + rng() * 18;
          const sh = 14 + rng() * 14;
          const rot = (rng() - 0.5) * 0.6;
          x.save();
          x.translate(sx, sy);
          x.rotate(rot);
          x.fillStyle = 'rgba(110, 62, 22, 0.24)';
          x.fillRect(-sw / 2 + 2.5, -sh / 2 + 3, sw, sh);
          const fg = x.createLinearGradient(-sw / 2, -sh / 2, sw / 2, sh / 2);
          fg.addColorStop(0, 'rgba(226, 188, 138, 0.62)');
          fg.addColorStop(1, 'rgba(166, 118, 72, 0.45)');
          x.fillStyle = fg;
          x.fillRect(-sw / 2, -sh / 2, sw, sh);
          x.strokeStyle = 'rgba(110, 68, 30, 0.35)';
          x.lineWidth = 1;
          x.strokeRect(-sw / 2, -sh / 2, sw, sh);
          // Weathered crack
          x.beginPath();
          x.moveTo(-sw * 0.3, -sh * 0.1);
          x.lineTo(0, sh * 0.12);
          x.lineTo(sw * 0.32, -sh * 0.22);
          x.stroke();
          x.restore();
        }

        // Sun-baked cracked clay patches & dry desert scrub tufts
        for (let i = 0; i < 8; i++) {
          const cx = rng() * LW;
          const cy = rng() * LH;
          x.strokeStyle = 'rgba(112, 66, 26, 0.22)';
          x.lineWidth = 0.9;
          for (let b = 0; b < 4; b++) {
            const ang = (b / 4) * Math.PI * 2 + rng() * 0.5;
            const len = 8 + rng() * 14;
            x.beginPath();
            x.moveTo(cx, cy);
            x.lineTo(cx + Math.cos(ang) * len * 0.55, cy + Math.sin(ang) * len * 0.55);
            x.lineTo(cx + Math.cos(ang + (rng() - 0.5) * 0.5) * len, cy + Math.sin(ang + (rng() - 0.5) * 0.5) * len);
            x.stroke();
          }
        }
        for (let i = 0; i < 16; i++) {
          const tx = 18 + rng() * Math.max(10, LW - 36);
          const ty = 18 + rng() * Math.max(10, LH - 36);
          x.strokeStyle = 'rgba(148, 118, 58, 0.65)';
          x.lineWidth = 1.1;
          x.lineCap = 'round';
          for (let b = 0; b < 4; b++) {
            const ang = -Math.PI / 2 + (b - 1.5) * 0.42 + (rng() - 0.5) * 0.15;
            const h = 6 + rng() * 7;
            x.beginPath();
            x.moveTo(tx, ty);
            x.lineTo(tx + Math.cos(ang) * h, ty + Math.sin(ang) * h);
            x.stroke();
          }
        }

        // Layered terracotta canyon sandstone outcrops framing corners and flanks
        const drawCanyonOutcrop = (oxC: number, oyC: number, r: number) => {
          x.fillStyle = 'rgba(98, 54, 18, 0.30)';
          x.beginPath();
          x.ellipse(oxC + 6, oyC + 7, r * 1.15, r * 0.85, 0.15, 0, Math.PI * 2);
          x.fill();
          drawOrganicBlob(x, oxC, oyC, r, r * 0.76, rng() * Math.PI, rng, 0.28, 8);
          const cg = x.createRadialGradient(oxC - r * 0.3, oyC - r * 0.3, 2, oxC, oyC, r * 1.1);
          cg.addColorStop(0, '#dc9d62');
          cg.addColorStop(0.55, '#b66e3c');
          cg.addColorStop(1, '#7c4320');
          x.fillStyle = cg;
          x.fill();
          // Stratified mesa top plateau
          drawOrganicBlob(x, oxC - r * 0.08, oyC - r * 0.1, r * 0.62, r * 0.45, rng() * Math.PI, rng, 0.2, 7);
          x.fillStyle = 'rgba(244, 198, 138, 0.62)';
          x.fill();
        };
        const outR = Math.max(22, T * 1.05);
        drawCanyonOutcrop(14, 16, outR * 1.25);
        drawCanyonOutcrop(LW - 12, LH - 14, outR * 1.3);
        drawCanyonOutcrop(LW - 14, 18, outR * 0.95);
        drawCanyonOutcrop(8, LH * 0.56, outR * 0.85);
        drawCanyonOutcrop(LW - 8, LH * 0.42, outR * 0.82);

        // Shimmering turquoise Desert Oasis pool in the bottom-left clearing
        const oasX = LW * 0.19;
        const oasY = LH * 0.82;
        const oasR = Math.max(36, T * 1.9);
        // Wet darkened sand shore
        drawOrganicBlob(x, oasX, oasY, oasR * 1.22, oasR * 0.86, -0.25, rng, 0.18, 10);
        const wetG = x.createRadialGradient(oasX, oasY, oasR * 0.4, oasX, oasY, oasR * 1.26);
        wetG.addColorStop(0, 'rgba(130, 90, 44, 0.72)');
        wetG.addColorStop(1, 'rgba(180, 128, 70, 0)');
        x.fillStyle = wetG;
        x.fill();
        // Clear aqua water body
        drawOrganicBlob(x, oasX, oasY, oasR, oasR * 0.68, -0.25, rng, 0.18, 10);
        const wg = x.createRadialGradient(oasX - oasR * 0.2, oasY - oasR * 0.15, 4, oasX, oasY, oasR);
        wg.addColorStop(0, '#5ae0d8');
        wg.addColorStop(0.55, '#289da8');
        wg.addColorStop(1, '#1b6d7c');
        x.fillStyle = wg;
        x.fill();
        // Delicate concentric water ripple rings
        x.strokeStyle = 'rgba(220, 255, 252, 0.36)';
        x.lineWidth = 1.2;
        x.beginPath();
        x.ellipse(oasX - 6, oasY - 3, oasR * 0.56, oasR * 0.36, -0.25, 0, Math.PI * 2);
        x.stroke();
        x.beginPath();
        x.ellipse(oasX - 6, oasY - 3, oasR * 0.3, oasR * 0.18, -0.25, 0, Math.PI * 2);
        x.stroke();

        // Lush oasis palm trees leaning around the water pools (trunks grounded; fronds overhead!)
        const pR = Math.max(22, T * 1.05);
        drawPalmTree(x, oasX - oasR * 0.85, oasY - oasR * 0.25, pR * 1.1, rng, 'base');
        drawPalmTree(x, oasX + oasR * 0.65, oasY + oasR * 0.52, pR * 0.96, rng, 'base');
        drawPalmTree(x, oasX - oasR * 0.22, oasY + oasR * 0.66, pR * 0.82, rng, 'base');
        drawPalmTree(x, LW * 0.74, LH * 0.27, pR * 0.92, rng, 'base');
        drawPalmTree(x, LW * 0.34, LH * 0.44, pR * 0.84, rng, 'base');

        // Tall desert cacti clusters nestled beside rocky ledges
        const cactusSpots: [number, number, number][] = [
          [LW * 0.34, 24, 11],
          [LW * 0.86, LH * 0.22, 12],
          [LW * 0.82, LH * 0.72, 11],
          [LW * 0.09, LH * 0.32, 10],
          [LW * 0.64, LH - 20, 10],
        ];
        cactusSpots.forEach(([cxC, cyC, cr]) => {
          x.fillStyle = 'rgba(98, 56, 18, 0.28)';
          x.beginPath();
          x.ellipse(cxC + 4, cyC + 5, cr * 1.4, cr * 0.7, 0.2, 0, Math.PI * 2);
          x.fill();
          const cg = x.createRadialGradient(cxC - 3, cyC - 3, 1, cxC, cyC, cr);
          cg.addColorStop(0, '#9ac958');
          cg.addColorStop(1, '#3e6e22');
          x.fillStyle = cg;
          x.beginPath();
          x.arc(cxC, cyC, cr, 0, Math.PI * 2);
          x.fill();
          // Two cactus arms
          x.beginPath();
          x.arc(cxC - cr * 0.85, cyC + cr * 0.15, cr * 0.52, 0, Math.PI * 2);
          x.arc(cxC + cr * 0.85, cyC - cr * 0.18, cr * 0.48, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#f472b6';
          x.beginPath();
          x.arc(cxC + 2, cyC - 2, cr * 0.26, 0, Math.PI * 2);
          x.fill();
        });

        // --- INTERIOR LANDMARKS (inside the desert dunes) ---
        // Ancient half-buried sandstone temple mosaic & sun-dial floor right in the center
        const tmX = LW * 0.5;
        const tmY = LH * 0.45;
        const tmR = Math.max(42, T * 2.1);
        x.save();
        x.translate(tmX, tmY);
        x.rotate(-0.18);
        x.fillStyle = 'rgba(130, 78, 32, 0.22)';
        x.beginPath();
        x.arc(3, 4, tmR, 0, Math.PI * 2);
        x.fill();
        // Outer carved sandstone ring
        const tmG = x.createRadialGradient(-tmR * 0.2, -tmR * 0.2, 6, 0, 0, tmR);
        tmG.addColorStop(0, 'rgba(238, 206, 158, 0.58)');
        tmG.addColorStop(0.75, 'rgba(186, 138, 86, 0.48)');
        tmG.addColorStop(1, 'rgba(134, 84, 42, 0.35)');
        x.fillStyle = tmG;
        x.beginPath();
        x.arc(0, 0, tmR, 0, Math.PI * 2);
        x.fill();
        x.strokeStyle = 'rgba(120, 72, 28, 0.36)';
        x.lineWidth = 1.6;
        x.stroke();
        // Geometric sun rays carved in the stone floor
        for (let rIdx = 0; rIdx < 12; rIdx++) {
          const a = (rIdx / 12) * Math.PI * 2;
          x.beginPath();
          x.moveTo(Math.cos(a) * tmR * 0.28, Math.sin(a) * tmR * 0.28);
          x.lineTo(Math.cos(a) * tmR * 0.88, Math.sin(a) * tmR * 0.88);
          x.stroke();
        }
        x.beginPath();
        x.arc(0, 0, tmR * 0.46, 0, Math.PI * 2);
        x.stroke();
        // Weathered cracks across the mosaic
        x.strokeStyle = 'rgba(92, 52, 20, 0.42)';
        x.lineWidth = 1.2;
        x.beginPath();
        x.moveTo(-tmR * 0.72, -tmR * 0.12);
        x.lineTo(-tmR * 0.18, tmR * 0.08);
        x.lineTo(tmR * 0.65, -tmR * 0.22);
        x.stroke();
        // Soft sand drift partly burying the lower edge
        const driftG = x.createRadialGradient(tmR * 0.2, tmR * 0.72, 4, tmR * 0.2, tmR * 0.72, tmR * 0.85);
        driftG.addColorStop(0, 'rgba(226, 178, 114, 0.82)');
        driftG.addColorStop(1, 'rgba(226, 178, 114, 0)');
        x.fillStyle = driftG;
        x.beginPath();
        x.arc(tmR * 0.2, tmR * 0.72, tmR * 0.85, 0, Math.PI * 2);
        x.fill();
        x.restore();

        // Broken fluted sandstone columns near the temple ruins
        const cols: [number, number, number][] = [
          [LW * 0.36, LH * 0.36, 11],
          [LW * 0.63, LH * 0.54, 10],
          [LW * 0.42, LH * 0.6, 9],
        ];
        cols.forEach(([cxP, cyP, crP]) => {
          x.fillStyle = 'rgba(98, 54, 18, 0.3)';
          x.beginPath();
          x.ellipse(cxP + 5, cyP + 6, crP * 1.25, crP * 0.85, 0.2, 0, Math.PI * 2);
          x.fill();
          const cg = x.createRadialGradient(cxP - 3, cyP - 3, 1, cxP, cyP, crP);
          cg.addColorStop(0, '#f2d4a6');
          cg.addColorStop(1, '#a87242');
          x.fillStyle = cg;
          x.beginPath();
          x.arc(cxP, cyP, crP, 0, Math.PI * 2);
          x.fill();
          x.strokeStyle = 'rgba(110, 66, 26, 0.42)';
          x.lineWidth = 1;
          x.stroke();
          x.beginPath();
          x.arc(cxP, cyP, crP * 0.6, 0, Math.PI * 2);
          x.stroke();
        });

        // Half-buried terracotta amphorae (clay pots) & bleached driftwood
        const jars: [number, number, number][] = [
          [LW * 0.28, LH * 0.58, 0.4],
          [LW * 0.68, LH * 0.34, -0.8],
        ];
        jars.forEach(([jx, jy, jRot]) => {
          x.save();
          x.translate(jx, jy);
          x.rotate(jRot);
          x.fillStyle = 'rgba(98, 54, 18, 0.28)';
          x.beginPath();
          x.ellipse(2, 3, 9, 5.5, 0, 0, Math.PI * 2);
          x.fill();
          const jg = x.createLinearGradient(-8, -5, 8, 5);
          jg.addColorStop(0, '#d97b4c');
          jg.addColorStop(1, '#8c4020');
          x.fillStyle = jg;
          x.beginPath();
          x.ellipse(0, 0, 8, 5.2, 0, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#522210';
          x.beginPath();
          x.ellipse(7, 0, 2.2, 3.2, 0, 0, Math.PI * 2);
          x.fill();
          x.restore();
        });

        // Secondary small oasis spring in upper-right interior with wet stones & agaves
        const spX = LW * 0.72;
        const spY = LH * 0.27;
        const spR = Math.max(22, T * 1.1);
        drawOrganicBlob(x, spX, spY, spR * 1.25, spR * 0.88, 0.3, rng, 0.2, 8);
        x.fillStyle = 'rgba(130, 88, 42, 0.45)';
        x.fill();
        drawOrganicBlob(x, spX, spY, spR * 0.9, spR * 0.62, 0.3, rng, 0.2, 8);
        const spG = x.createRadialGradient(spX - 4, spY - 3, 2, spX, spY, spR);
        spG.addColorStop(0, '#6ce8e0');
        spG.addColorStop(1, '#1d7688');
        x.fillStyle = spG;
        x.fill();
        // Desert agave rosettes dotting the interior
        const agaves: [number, number, number][] = [
          [LW * 0.26, LH * 0.24, 10],
          [LW * 0.76, LH * 0.56, 11],
          [LW * 0.52, LH * 0.76, 9.5],
          [LW * 0.66, LH * 0.22, 8.5],
        ];
        agaves.forEach(([ax, ay, ar]) => {
          x.fillStyle = 'rgba(98, 56, 18, 0.22)';
          x.beginPath();
          x.ellipse(ax + 2.5, ay + 3, ar * 1.1, ar * 0.8, 0, 0, Math.PI * 2);
          x.fill();
          for (let l = 0; l < 8; l++) {
            const a = (l / 8) * Math.PI * 2;
            x.save();
            x.translate(ax, ay);
            x.rotate(a);
            x.fillStyle = l % 2 === 0 ? '#5b8c6e' : '#7ab088';
            x.beginPath();
            x.moveTo(0, -1.8);
            x.lineTo(ar, 0);
            x.lineTo(0, 1.8);
            x.closePath();
            x.fill();
            x.restore();
          }
        });
      } else if (cen.nome === 'Neve') {
        // Soft sculpted snowdrifts with glacial blue shadows
        for (let i = 0; i < 26; i++) {
          const px = rng() * LW;
          const py = rng() * LH;
          const rx = LW * (0.12 + rng() * 0.2);
          const ry = rx * (0.4 + rng() * 0.25);
          const cool = rng() > 0.46;
          const sg = x.createRadialGradient(px, py, rx * 0.1, px, py, rx);
          if (cool) {
            sg.addColorStop(0, 'rgba(130, 185, 220, 0.28)');
            sg.addColorStop(1, 'rgba(130, 185, 220, 0)');
          } else {
            sg.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
            sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
          }
          x.fillStyle = sg;
          x.beginPath();
          x.ellipse(px, py, rx, ry, -0.2 + (rng() - 0.5) * 0.4, 0, Math.PI * 2);
          x.fill();
        }

        // Subtle curved sastrugi wind ridges
        for (let i = 0; i < 16; i++) {
          const ry = rng() * LH;
          const rx = rng() * LW * 0.7;
          const len = 45 + rng() * 90;
          x.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(rx, ry);
          x.quadraticCurveTo(rx + len * 0.5, ry - 6 + rng() * 12, rx + len, ry + 2);
          x.stroke();
          x.strokeStyle = 'rgba(120, 174, 210, 0.22)';
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(rx, ry + 2.5);
          x.quadraticCurveTo(rx + len * 0.5, ry - 3.5 + rng() * 12, rx + len, ry + 4.5);
          x.stroke();
        }

        // Fine sparkling frost grain
        applyMicroGrain(x, LW, LH, rng, 'rgba(255,255,255,0.45)', 'rgba(110,165,205,0.14)', 95);

        // Semi-translucent exposed glacial ice patches
        for (let i = 0; i < 7; i++) {
          const px = 28 + rng() * Math.max(10, LW - 56);
          const py = 28 + rng() * Math.max(10, LH - 56);
          const rx = 20 + rng() * 34;
          const ry = rx * (0.52 + rng() * 0.28);
          const rot = rng() * Math.PI;
          drawOrganicBlob(x, px, py, rx, ry, rot, rng, 0.26, 9);
          const ig = x.createLinearGradient(px - rx, py - ry, px + rx, py + ry);
          ig.addColorStop(0, 'rgba(210, 240, 255, 0.55)');
          ig.addColorStop(0.5, 'rgba(130, 198, 232, 0.42)');
          ig.addColorStop(1, 'rgba(182, 224, 246, 0.52)');
          x.fillStyle = ig;
          x.fill();
          x.strokeStyle = 'rgba(255, 255, 255, 0.5)';
          x.lineWidth = 1.1;
          x.stroke();
          // Hairline internal ice fracture
          x.strokeStyle = 'rgba(255,255,255,0.48)';
          x.lineWidth = 0.8;
          x.beginPath();
          x.moveTo(px - rx * 0.4, py - ry * 0.2);
          x.lineTo(px + rx * 0.05, py + ry * 0.08);
          x.lineTo(px + rx * 0.38, py - ry * 0.14);
          x.stroke();
          // Trapped air bubbles & glossy specular sheen inside frozen patches
          x.fillStyle = 'rgba(255,255,255,0.58)';
          for (let b = 0; b < 4; b++) {
            x.beginPath();
            x.arc(px + (rng() - 0.5) * rx * 0.9, py + (rng() - 0.5) * ry * 0.7, 1 + rng() * 2.1, 0, Math.PI * 2);
            x.fill();
          }
        }

        // Frosted spruce/pine branches peeking softly from arena edges
        for (let i = 0; i < 12; i++) {
          const left = i % 2 === 0;
          const bx = left ? rng() * 26 : LW - rng() * 26;
          const by = 24 + rng() * Math.max(10, LH - 48);
          const ang = left ? -0.4 + rng() * 0.8 : Math.PI - 0.4 + rng() * 0.8;
          x.save();
          x.translate(bx, by);
          x.rotate(ang);
          x.strokeStyle = 'rgba(34, 68, 56, 0.58)';
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(-6, 0);
          x.lineTo(22, 0);
          x.stroke();
          for (let n = 0; n < 6; n++) {
            const nx = n * 3.8;
            const nLen = 8 - n * 0.85;
            x.strokeStyle = n % 2 === 0 ? 'rgba(42, 86, 68, 0.6)' : 'rgba(232, 246, 255, 0.78)';
            x.lineWidth = 1.4;
            x.beginPath();
            x.moveTo(nx, 0);
            x.lineTo(nx + 4, -nLen);
            x.moveTo(nx, 0);
            x.lineTo(nx + 4, nLen);
            x.stroke();
          }
          x.restore();
        }

        // Faceted ice crystal clusters with cool blue cast shadows
        for (let i = 0; i < 7; i++) {
          const cx = 24 + rng() * Math.max(10, LW - 48);
          const cy = 24 + rng() * Math.max(10, LH - 48);
          const sz = 5 + rng() * 5;
          x.fillStyle = 'rgba(72, 128, 168, 0.28)';
          x.beginPath();
          x.ellipse(cx + 3, cy + 3.5, sz * 1.15, sz * 0.65, 0, 0, Math.PI * 2);
          x.fill();
          for (let p = 0; p < 3; p++) {
            const a = (p / 3) * Math.PI * 2 + rng() * 0.5;
            const tipX = cx + Math.cos(a) * sz * 1.1;
            const tipY = cy + Math.sin(a) * sz * 1.1;
            const perpX = -Math.sin(a) * sz * 0.34;
            const perpY = Math.cos(a) * sz * 0.34;
            const cg = x.createLinearGradient(cx, cy, tipX, tipY);
            cg.addColorStop(0, '#72b8e2');
            cg.addColorStop(1, '#eef9ff');
            x.fillStyle = cg;
            x.beginPath();
            x.moveTo(cx + perpX, cy + perpY);
            x.lineTo(tipX, tipY);
            x.lineTo(cx - perpX, cy - perpY);
            x.closePath();
            x.fill();
          }
        }

        // Winding opaque arctic glacial river (organic ice shelves + flowing streamlines, zero road dashes!)
        const icePts: {x: number; y: number; nx: number; ny: number; w: number}[] = [];
        const iSteps = 44;
        const ip0x = -18;
        const ip0y = LH * 0.28;
        const ip1x = LW * 0.28;
        const ip1y = LH * 0.36;
        const ip2x = LW * 0.58;
        const ip2y = LH * 0.72;
        const ip3x = LW + 22;
        const ip3y = LH * 0.64;
        for (let i = 0; i <= iSteps; i++) {
          const u = i / iSteps;
          const mu = 1 - u;
          const px = mu * mu * mu * ip0x + 3 * mu * mu * u * ip1x + 3 * mu * u * u * ip2x + u * u * u * ip3x;
          const py = mu * mu * mu * ip0y + 3 * mu * mu * u * ip1y + 3 * mu * u * u * ip2y + u * u * u * ip3y;
          const tx = 3 * mu * mu * (ip1x - ip0x) + 6 * mu * u * (ip2x - ip1x) + 3 * u * u * (ip3x - ip2x);
          const ty = 3 * mu * mu * (ip1y - ip0y) + 6 * mu * u * (ip2y - ip1y) + 3 * u * u * (ip3y - ip2y);
          const len = Math.hypot(tx, ty) || 1;
          const nx = -ty / len;
          const ny = tx / len;
          const w = Math.max(15, T * 0.74) + Math.sin(u * 12) * 3.0 + Math.cos(u * 6.5) * 2.0;
          icePts.push({x: px, y: py, nx, ny, w});
        }
        const traceOrganicIce = (scaleW: number) => {
          x.beginPath();
          for (let i = 0; i < icePts.length; i++) {
            const p = icePts[i];
            const rx = p.x + p.nx * p.w * scaleW;
            const ry = p.y + p.ny * p.w * scaleW;
            if (i === 0) x.moveTo(rx, ry);
            else x.lineTo(rx, ry);
          }
          for (let i = icePts.length - 1; i >= 0; i--) {
            const p = icePts[i];
            x.lineTo(p.x - p.nx * p.w * scaleW, p.y - p.ny * p.w * scaleW);
          }
          x.closePath();
        };
        x.save();
        x.lineCap = 'round';
        x.lineJoin = 'round';
        // Crisp snowbank collar
        traceOrganicIce(1.32);
        x.fillStyle = '#e8f7ff';
        x.fill();
        // Opaque shallow glacial ice shelf (completely covers terrain underneath!)
        traceOrganicIce(1.06);
        const iceEdgeG = x.createLinearGradient(0, LH * 0.25, LW, LH * 0.75);
        iceEdgeG.addColorStop(0, '#7ed0f0');
        iceEdgeG.addColorStop(0.5, '#62bfe6');
        iceEdgeG.addColorStop(1, '#4baad6');
        x.fillStyle = iceEdgeG;
        x.fill();
        x.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        x.lineWidth = 1.6;
        x.stroke();
        // Deep sapphire arctic water core
        traceOrganicIce(0.66);
        const deepIceG = x.createLinearGradient(0, LH * 0.25, LW, LH * 0.75);
        deepIceG.addColorStop(0, '#2a8ab8');
        deepIceG.addColorStop(0.5, '#1f7aa8');
        deepIceG.addColorStop(1, '#196694');
        x.fillStyle = deepIceG;
        x.fill();
        // Smooth organic curving water currents (NO dashed road stripes!)
        x.strokeStyle = 'rgba(220, 248, 255, 0.42)';
        x.lineWidth = 1.4;
        for (let rIdx = 0; rIdx < 5; rIdx++) {
          const uStart = 0.06 + rIdx * 0.19;
          const uEnd = Math.min(0.96, uStart + 0.13);
          const sideOff = (rIdx % 2 === 0 ? -0.25 : 0.25) * icePts[0].w;
          x.beginPath();
          for (let s = 0; s <= 10; s++) {
            const idx = Math.min(iSteps, Math.round((uStart + ((uEnd - uStart) * s) / 10) * iSteps));
            const p = icePts[idx];
            const wave = Math.sin(s * 0.85 + rIdx) * 2.2;
            const wx = p.x + p.nx * (sideOff + wave);
            const wy = p.y + p.ny * (sideOff + wave);
            if (s === 0) x.moveTo(wx, wy);
            else x.lineTo(wx, wy);
          }
          x.stroke();
        }
        // Floating icy floes along the arctic stream
        [0.16, 0.31, 0.68, 0.86].forEach((uPos, fIdx) => {
          const p = icePts[Math.min(iSteps, Math.round(uPos * iSteps))];
          const fx = p.x + p.nx * (fIdx % 2 === 0 ? -4 : 5);
          const fy = p.y + p.ny * (fIdx % 2 === 0 ? -4 : 5);
          drawOrganicBlob(x, fx, fy, 7.5, 5.2, uPos * 5, rng, 0.25, 6);
          x.fillStyle = 'rgba(235, 250, 255, 0.86)';
          x.fill();
          x.strokeStyle = 'rgba(130, 198, 232, 0.7)';
          x.lineWidth = 1;
          x.stroke();
        });
        x.restore();

        // Frosted alpine stone-arch stepping causeway (distinct from Campo's timber bridge)
        x.save();
        x.translate(LW * 0.44, LH * 0.52);
        x.rotate(0.55);
        x.fillStyle = 'rgba(30, 74, 112, 0.34)';
        retRedondo(x, -21, -15, 44, 32, 8);
        x.fill();
        for (let s = -1; s <= 1; s++) {
          const sx = s * 12;
          drawOrganicBlob(x, sx, 0, 9.5, 13.5, s * 0.2, rng, 0.14, 7);
          const sg = x.createRadialGradient(sx - 2, -3, 1, sx, 0, 13);
          sg.addColorStop(0, '#c8d8e4');
          sg.addColorStop(1, '#687e91');
          x.fillStyle = sg;
          x.fill();
          x.fillStyle = 'rgba(246, 252, 255, 0.85)';
          x.beginPath();
          x.ellipse(sx - 1, -4, 5.5, 4.2, 0, 0, Math.PI * 2);
          x.fill();
        }
        x.restore();

        // Thick powdery snowbanks piled around corners & borders
        const snowBanks: [number, number, number, number][] = [
          [16, 18, 66, 44],
          [LW - 20, 20, 68, 46],
          [18, LH - 18, 72, 46],
          [LW - 18, LH - 18, 68, 44],
          [LW * 0.5, 6, 95, 24],
          [LW * 0.5, LH - 6, 95, 24],
        ];
        snowBanks.forEach(([sx, sy, rx, ry]) => {
          drawOrganicBlob(x, sx, sy, rx, ry, 0, rng, 0.2, 9);
          const sb = x.createRadialGradient(sx - rx * 0.2, sy - ry * 0.2, 4, sx, sy, rx);
          sb.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
          sb.addColorStop(0.75, 'rgba(218, 238, 252, 0.78)');
          sb.addColorStop(1, 'rgba(150, 196, 228, 0.35)');
          x.fillStyle = sb;
          x.fill();
        });

        // Dense snow-laden evergreen pine trees framing corners and sides
        const pSize = Math.max(24, T * 1.15);
        const snowPines: [number, number, number][] = [
          [12, 16, pSize * 1.28],
          [48, 10, pSize * 0.9],
          [10, 56, pSize * 0.88],
          [LW - 14, 16, pSize * 1.25],
          [LW - 50, 12, pSize * 0.86],
          [LW - 8, 58, pSize * 0.92],
          [12, LH - 16, pSize * 1.24],
          [50, LH - 10, pSize * 0.88],
          [LW - 12, LH - 16, pSize * 1.3],
          [LW - 48, LH - 10, pSize * 0.85],
          [LW - 8, LH * 0.38, pSize * 0.82],
          [8, LH * 0.68, pSize * 0.84],
        ];
        snowPines.forEach(([px, py, pr]) => drawPineTree(x, px, py, pr, rng, 'snow', 'base'));

        // --- INTERIOR LANDMARKS (inside the alpine snowfield) ---
        // Second sparkling frozen pond in the upper-right interior with snowflake etched in ice
        const ipX = LW * 0.72;
        const ipY = LH * 0.27;
        const ipR = Math.max(28, T * 1.4);
        drawOrganicBlob(x, ipX, ipY, ipR * 1.18, ipR * 0.82, -0.22, rng, 0.2, 9);
        x.fillStyle = 'rgba(255, 255, 255, 0.82)';
        x.fill();
        drawOrganicBlob(x, ipX, ipY, ipR * 0.92, ipR * 0.64, -0.22, rng, 0.2, 9);
        const ipG = x.createRadialGradient(ipX - 6, ipY - 5, 3, ipX, ipY, ipR);
        ipG.addColorStop(0, '#c8f0ff');
        ipG.addColorStop(0.55, '#6cbce6');
        ipG.addColorStop(1, '#4b96c4');
        x.fillStyle = ipG;
        x.fill();
        // Delicate etched ice lines on pond
        x.strokeStyle = 'rgba(255,255,255,0.6)';
        x.lineWidth = 1;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          x.beginPath();
          x.moveTo(ipX, ipY);
          x.lineTo(ipX + Math.cos(a) * ipR * 0.45, ipY + Math.sin(a) * ipR * 0.35);
          x.stroke();
        }

        // Cute animal paw-print trail curving organically through fresh powder snow
        x.fillStyle = 'rgba(92, 146, 186, 0.42)';
        for (let step = 0; step < 14; step++) {
          const u = step / 13;
          const fx = LW * (0.2 + u * 0.56);
          const fy = LH * (0.78 - u * 0.46) + Math.sin(u * Math.PI * 2.5) * 14;
          const off = step % 2 === 0 ? -4 : 4;
          x.beginPath();
          x.ellipse(fx + off, fy, 2.2, 3.2, 0.5, 0, Math.PI * 2);
          x.fill();
        }

        // Snow-covered fallen log in the lower-left interior
        x.save();
        x.translate(LW * 0.26, LH * 0.66);
        x.rotate(-0.35);
        x.fillStyle = 'rgba(72, 118, 158, 0.28)';
        x.beginPath();
        x.ellipse(3, 5, 24, 7.5, 0, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = '#5c4636';
        retRedondo(x, -22, -6, 44, 12, 5);
        x.fill();
        x.fillStyle = 'rgba(244, 250, 255, 0.9)';
        retRedondo(x, -20, -6.5, 38, 6.5, 3.2);
        x.fill();
        x.restore();

        // Frosted rustic fence posts along the icy bridge approach
        for (let p = 0; p < 3; p++) {
          const fx = LW * 0.31 + p * 18;
          const fy = LH * 0.42 - p * 8;
          x.fillStyle = 'rgba(72, 118, 158, 0.28)';
          x.beginPath();
          x.ellipse(fx + 2, fy + 3, 5.5, 4, 0, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#6c5240';
          x.beginPath();
          x.arc(fx, fy, 4.2, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = 'rgba(248, 252, 255, 0.92)';
          x.beginPath();
          x.arc(fx - 0.8, fy - 1, 2.8, 0, Math.PI * 2);
          x.fill();
        }

        // Snow-dusted smooth boulders & soft translucent pine saplings inside the snowfield
        const snowRocks: [number, number, number][] = [
          [LW * 0.56, LH * 0.22, 12],
          [LW * 0.28, LH * 0.2, 10],
          [LW * 0.68, LH * 0.78, 13],
        ];
        snowRocks.forEach(([rx, ry, rr]) => {
          x.fillStyle = 'rgba(72, 118, 158, 0.28)';
          x.beginPath();
          x.ellipse(rx + 3, ry + 4, rr * 1.15, rr * 0.82, 0, 0, Math.PI * 2);
          x.fill();
          drawOrganicBlob(x, rx, ry, rr, rr * 0.78, rng() * Math.PI, rng, 0.2, 8);
          x.fillStyle = '#7c8f9e';
          x.fill();
          drawOrganicBlob(x, rx - 1.5, ry - 2.5, rr * 0.78, rr * 0.52, rng() * Math.PI, rng, 0.16, 7);
          x.fillStyle = 'rgba(246, 252, 255, 0.92)';
          x.fill();
        });
        x.save();
        x.globalAlpha = 0.88;
        drawPineTree(x, LW * 0.22, LH * 0.44, Math.max(18, T * 0.78), rng, 'snow', 'base');
        drawPineTree(x, LW * 0.78, LH * 0.46, Math.max(18, T * 0.76), rng, 'snow', 'base');
        x.restore();
      } else if (cen.nome === 'Lava') {
        // Scorched volcanic basalt slabs with deep ambient occlusion
        for (let i = 0; i < 24; i++) {
          const px = rng() * LW;
          const py = rng() * LH;
          const rx = 24 + rng() * 44;
          const ry = rx * (0.62 + rng() * 0.28);
          const rot = rng() * Math.PI;
          drawOrganicBlob(x, px, py, rx, ry, rot, rng, 0.28, 8);
          const bgSlab = x.createRadialGradient(px - rx * 0.25, py - ry * 0.25, 4, px, py, rx);
          bgSlab.addColorStop(0, 'rgba(78, 66, 63, 0.55)');
          bgSlab.addColorStop(0.7, 'rgba(42, 34, 33, 0.55)');
          bgSlab.addColorStop(1, 'rgba(18, 12, 12, 0.65)');
          x.fillStyle = bgSlab;
          x.fill();
          x.strokeStyle = 'rgba(12, 8, 8, 0.55)';
          x.lineWidth = 1.5;
          x.stroke();
        }

        // Branching organic magma fissures (deep glow -> orange -> bright molten core)
        const fissureCount = 8;
        for (let i = 0; i < fissureCount; i++) {
          const pts: Vec2[] = [];
          let fx = rng() * LW;
          let fy = rng() * LH;
          let angle = rng() * Math.PI * 2;
          const steps = 6 + Math.floor(rng() * 5);
          pts.push({x: fx, y: fy});
          for (let s = 0; s < steps; s++) {
            angle += (rng() - 0.5) * 1.1;
            const stepLen = 18 + rng() * 26;
            fx += Math.cos(angle) * stepLen;
            fy += Math.sin(angle) * stepLen;
            pts.push({x: fx, y: fy});
          }

          const trace = () => {
            x.beginPath();
            x.moveTo(pts[0].x, pts[0].y);
            for (let k = 1; k < pts.length - 1; k++) {
              const mx = (pts[k].x + pts[k + 1].x) / 2;
              const my = (pts[k].y + pts[k + 1].y) / 2;
              x.quadraticCurveTo(pts[k].x, pts[k].y, mx, my);
            }
            x.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
          };

          x.lineCap = 'round';
          x.lineJoin = 'round';
          // Outer soft red-orange heat glow
          x.strokeStyle = 'rgba(235, 64, 18, 0.24)';
          x.lineWidth = 15;
          trace();
          x.stroke();
          // Scorched rim
          x.strokeStyle = 'rgba(255, 92, 24, 0.52)';
          x.lineWidth = 5.5;
          trace();
          x.stroke();
          // Bright molten core
          x.strokeStyle = 'rgba(255, 208, 92, 0.85)';
          x.lineWidth = 2;
          trace();
          x.stroke();
        }

        // Basalt ash micro-grain & subtle ember specks
        applyMicroGrain(x, LW, LH, rng, 'rgba(130,115,110,0.12)', 'rgba(8,6,6,0.22)', 90);
        for (let i = 0; i < 40; i++) {
          x.fillStyle = `rgba(255, ${120 + Math.floor(rng() * 90)}, 24, ${0.25 + rng() * 0.4})`;
          x.beginPath();
          x.arc(rng() * LW, rng() * LH, 0.9 + rng() * 1.4, 0, Math.PI * 2);
          x.fill();
        }

        // Bubbling crusted molten vents / mini lava pools
        for (let i = 0; i < 5; i++) {
          const px = 30 + rng() * Math.max(10, LW - 60);
          const py = 30 + rng() * Math.max(10, LH - 60);
          const r = 11 + rng() * 12;
          const poolGlow = x.createRadialGradient(px, py, r * 0.1, px, py, r * 2.1);
          poolGlow.addColorStop(0, 'rgba(255, 206, 78, 0.85)');
          poolGlow.addColorStop(0.32, 'rgba(255, 92, 18, 0.65)');
          poolGlow.addColorStop(0.6, 'rgba(180, 32, 10, 0.28)');
          poolGlow.addColorStop(1, 'rgba(180, 32, 10, 0)');
          x.fillStyle = poolGlow;
          x.beginPath();
          x.arc(px, py, r * 2.1, 0, Math.PI * 2);
          x.fill();
          drawOrganicBlob(x, px, py, r, r * 0.72, rng() * Math.PI, rng, 0.24, 9);
          x.strokeStyle = 'rgba(28, 18, 16, 0.82)';
          x.lineWidth = 2.4;
          x.stroke();
          // Tiny bright magma bubbles inside
          x.fillStyle = 'rgba(255, 240, 160, 0.75)';
          x.beginPath();
          x.arc(px - r * 0.25, py + r * 0.1, 2.2, 0, Math.PI * 2);
          x.arc(px + r * 0.28, py - r * 0.15, 1.6, 0, Math.PI * 2);
          x.fill();
        }

        // Jagged obsidian shards with subtle orange magma rim reflections
        for (let i = 0; i < 12; i++) {
          const oxS = 20 + rng() * Math.max(10, LW - 40);
          const oyS = 20 + rng() * Math.max(10, LH - 40);
          const sz = 4 + rng() * 6;
          drawOrganicBlob(x, oxS, oyS, sz, sz * 0.65, rng() * Math.PI, rng, 0.38, 5);
          x.fillStyle = 'rgba(18, 14, 18, 0.85)';
          x.fill();
          x.strokeStyle = 'rgba(255, 118, 42, 0.45)';
          x.lineWidth = 0.9;
          x.stroke();
        }

        // Opaque swirling 3D molten magma river + caldera lagoon (zero dashed road stripes!)
        const lavaPts: {x: number; y: number; nx: number; ny: number; w: number}[] = [];
        const lSteps = 44;
        const lp0x = LW * 0.16;
        const lp0y = -18;
        const lp1x = LW * 0.08;
        const lp1y = LH * 0.32;
        const lp2x = LW * 0.92;
        const lp2y = LH * 0.56;
        const lp3x = LW * 0.78;
        const lp3y = LH + 20;
        for (let i = 0; i <= lSteps; i++) {
          const u = i / lSteps;
          const mu = 1 - u;
          const px = mu * mu * mu * lp0x + 3 * mu * mu * u * lp1x + 3 * mu * u * u * lp2x + u * u * u * lp3x;
          const py = mu * mu * mu * lp0y + 3 * mu * mu * u * lp1y + 3 * mu * u * u * lp2y + u * u * u * lp3y;
          const tx = 3 * mu * mu * (lp1x - lp0x) + 6 * mu * u * (lp2x - lp1x) + 3 * u * u * (lp3x - lp2x);
          const ty = 3 * mu * mu * (lp1y - lp0y) + 6 * mu * u * (lp2y - lp1y) + 3 * u * u * (lp3y - lp2y);
          const len = Math.hypot(tx, ty) || 1;
          const nx = -ty / len;
          const ny = tx / len;
          const w = Math.max(17, T * 0.82) + Math.sin(u * 11) * 3.4 + Math.cos(u * 6) * 2.2;
          lavaPts.push({x: px, y: py, nx, ny, w});
        }
        const traceOrganicLava = (scaleW: number) => {
          x.beginPath();
          for (let i = 0; i < lavaPts.length; i++) {
            const p = lavaPts[i];
            const rx = p.x + p.nx * p.w * scaleW;
            const ry = p.y + p.ny * p.w * scaleW;
            if (i === 0) x.moveTo(rx, ry);
            else x.lineTo(rx, ry);
          }
          for (let i = lavaPts.length - 1; i >= 0; i--) {
            const p = lavaPts[i];
            x.lineTo(p.x - p.nx * p.w * scaleW, p.y - p.ny * p.w * scaleW);
          }
          x.closePath();
        };

        x.save();
        x.lineCap = 'round';
        x.lineJoin = 'round';
        // Outer heat glow halo on rock banks
        traceOrganicLava(1.55);
        x.fillStyle = 'rgba(220, 44, 10, 0.28)';
        x.fill();
        // Dark scorched obsidian canyon bank collar (100% opaque so no slab texture leaks under lava!)
        traceOrganicLava(1.16);
        x.fillStyle = '#191110';
        x.fill();
        // Deep crimson molten outer shelf
        traceOrganicLava(0.96);
        x.fillStyle = '#b82509';
        x.fill();
        // Vivid glowing orange magma body
        traceOrganicLava(0.74);
        const magmaG = x.createLinearGradient(LW * 0.12, 0, LW * 0.88, LH);
        magmaG.addColorStop(0, '#ff5c12');
        magmaG.addColorStop(0.5, '#ff7b1c');
        magmaG.addColorStop(1, '#f0430e');
        x.fillStyle = magmaG;
        x.fill();

        // Bubbling volcanic magma caldera pool at upper-right (opaque multi-layer molten basin)
        const calX = LW * 0.7;
        const calY = LH * 0.28;
        const calR = Math.max(30, T * 1.48);
        drawOrganicBlob(x, calX, calY, calR * 1.18, calR * 0.84, 0.2, rng, 0.2, 10);
        x.fillStyle = '#191110';
        x.fill();
        drawOrganicBlob(x, calX, calY, calR, calR * 0.68, 0.2, rng, 0.2, 10);
        const calGrad = x.createRadialGradient(calX - calR * 0.15, calY - calR * 0.1, 3, calX, calY, calR);
        calGrad.addColorStop(0, '#ffe878');
        calGrad.addColorStop(0.45, '#ff6d14');
        calGrad.addColorStop(1, '#a81f08');
        x.fillStyle = calGrad;
        x.fill();
        x.strokeStyle = 'rgba(255, 174, 62, 0.55)';
        x.lineWidth = 1.5;
        x.stroke();

        // Smooth organic golden magma convection swirls (zero dashed road lines!)
        x.strokeStyle = 'rgba(255, 224, 96, 0.68)';
        x.lineWidth = 2.0;
        for (let rIdx = 0; rIdx < 6; rIdx++) {
          const uStart = 0.05 + rIdx * 0.16;
          const uEnd = Math.min(0.95, uStart + 0.12);
          const sideOff = (rIdx % 2 === 0 ? -0.24 : 0.22) * lavaPts[0].w;
          x.beginPath();
          for (let s = 0; s <= 10; s++) {
            const idx = Math.min(lSteps, Math.round((uStart + ((uEnd - uStart) * s) / 10) * lSteps));
            const p = lavaPts[idx];
            const wave = Math.sin(s * 0.9 + rIdx) * 2.5;
            const wx = p.x + p.nx * (sideOff + wave);
            const wy = p.y + p.ny * (sideOff + wave);
            if (s === 0) x.moveTo(wx, wy);
            else x.lineTo(wx, wy);
          }
          x.stroke();
        }
        // Floating dark cooled basalt crust plates riding inside the molten river & caldera
        [0.18, 0.34, 0.66, 0.84].forEach((uPos, cIdx) => {
          const p = lavaPts[Math.min(lSteps, Math.round(uPos * lSteps))];
          const bx = p.x + p.nx * (cIdx % 2 === 0 ? -5 : 4);
          const by = p.y + p.ny * (cIdx % 2 === 0 ? -5 : 4);
          drawOrganicBlob(x, bx, by, 6.2, 4.4, uPos * 4, rng, 0.28, 6);
          x.fillStyle = '#2d2221';
          x.fill();
          x.strokeStyle = 'rgba(255, 138, 42, 0.55)';
          x.lineWidth = 0.9;
          x.stroke();
        });
        x.restore();

        // Jagged obsidian stone arch crossing over the magma river (stays dry when crossing)
        x.save();
        x.translate(LW * 0.52, LH * 0.45);
        x.rotate(0.45);
        x.fillStyle = 'rgba(12, 6, 6, 0.55)';
        retRedondo(x, -26, -16, 54, 34, 6);
        x.fill();
        drawOrganicBlob(x, 0, 0, 27, 17, 0, rng, 0.14, 9);
        const brG = x.createLinearGradient(-24, -14, 24, 14);
        brG.addColorStop(0, '#4c3e3c');
        brG.addColorStop(0.5, '#332827');
        brG.addColorStop(1, '#211919');
        x.fillStyle = brG;
        x.fill();
        x.strokeStyle = 'rgba(255, 138, 42, 0.68)';
        x.lineWidth = 1.6;
        x.stroke();
        x.restore();

        // Jagged volcanic crags & crater ledges framing corners and sides
        const cragBase = Math.max(22, T * 1.05);
        const lavaCrags: [number, number, number][] = [
          [12, 14, cragBase * 1.3],
          [48, 12, cragBase * 0.82],
          [LW - 12, 14, cragBase * 1.25],
          [LW - 10, 56, cragBase * 0.85],
          [12, LH - 14, cragBase * 1.22],
          [50, LH - 10, cragBase * 0.82],
          [LW - 14, LH - 14, cragBase * 1.32],
          [8, LH * 0.48, cragBase * 0.88],
          [LW - 8, LH * 0.52, cragBase * 0.86],
        ];
        lavaCrags.forEach(([lx, ly, lr]) => drawVolcanicCrag(x, lx, ly, lr, rng, 'base'));

        // --- INTERIOR LANDMARKS (inside the volcanic caldera) ---
        // Ancient cracked obsidian altar / glowing volcanic rune circle inside the field
        const alX = LW * 0.28;
        const alY = LH * 0.62;
        const alR = Math.max(30, T * 1.48);
        const alGlow = x.createRadialGradient(alX, alY, alR * 0.2, alX, alY, alR * 1.55);
        alGlow.addColorStop(0, 'rgba(255, 118, 22, 0.42)');
        alGlow.addColorStop(0.6, 'rgba(180, 32, 10, 0.18)');
        alGlow.addColorStop(1, 'rgba(180, 32, 10, 0)');
        x.fillStyle = alGlow;
        x.beginPath();
        x.arc(alX, alY, alR * 1.55, 0, Math.PI * 2);
        x.fill();
        // Carved stone ring slabs
        x.fillStyle = '#241c1c';
        x.beginPath();
        x.arc(alX, alY, alR, 0, Math.PI * 2);
        x.fill();
        x.strokeStyle = 'rgba(255, 138, 36, 0.72)';
        x.lineWidth = 2.2;
        x.beginPath();
        x.arc(alX, alY, alR * 0.82, 0, Math.PI * 2);
        x.stroke();
        // Inner molten sigil star
        x.strokeStyle = 'rgba(255, 212, 84, 0.75)';
        x.lineWidth = 1.6;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          x.beginPath();
          x.moveTo(alX + Math.cos(a) * alR * 0.28, alY + Math.sin(a) * alR * 0.28);
          x.lineTo(alX + Math.cos(a) * alR * 0.78, alY + Math.sin(a) * alR * 0.78);
          x.stroke();
        }
        x.fillStyle = '#ffdf6b';
        x.beginPath();
        x.arc(alX, alY, alR * 0.18, 0, Math.PI * 2);
        x.fill();

        // Glowing amber/ruby volcanic crystal clusters sprouting inside the caldera
        const fireCrystals: [number, number, number][] = [
          [LW * 0.7, LH * 0.28, 12],
          [LW * 0.42, LH * 0.22, 10],
          [LW * 0.62, LH * 0.76, 11],
          [LW * 0.24, LH * 0.34, 9.5],
        ];
        fireCrystals.forEach(([fx, fy, fsz]) => {
          const cg = x.createRadialGradient(fx, fy, 1, fx, fy, fsz * 2.4);
          cg.addColorStop(0, 'rgba(255, 132, 32, 0.42)');
          cg.addColorStop(1, 'rgba(255, 60, 0, 0)');
          x.fillStyle = cg;
          x.beginPath();
          x.arc(fx, fy, fsz * 2.4, 0, Math.PI * 2);
          x.fill();
          for (let p = 0; p < 3; p++) {
            const a = (p / 3) * Math.PI * 2 + rng() * 0.5;
            const tipX = fx + Math.cos(a) * fsz * 1.15;
            const tipY = fy + Math.sin(a) * fsz * 1.15;
            const perpX = -Math.sin(a) * fsz * 0.34;
            const perpY = Math.cos(a) * fsz * 0.34;
            const g = x.createLinearGradient(fx, fy, tipX, tipY);
            g.addColorStop(0, '#c82a10');
            g.addColorStop(0.65, '#ff7d24');
            g.addColorStop(1, '#ffe87c');
            x.fillStyle = g;
            x.beginPath();
            x.moveTo(fx + perpX, fy + perpY);
            x.lineTo(tipX, tipY);
            x.lineTo(fx - perpX, fy - perpY);
            x.closePath();
            x.fill();
          }
        });

        // Subtle interior scorched basalt crags & sulfur vents
        drawVolcanicCrag(x, LW * 0.76, LH * 0.48, 16, rng, 'base');
        drawVolcanicCrag(x, LW * 0.34, LH * 0.82, 14, rng, 'base');
      } else if (cen.nome === 'Noturno') {
        // Deep midnight twilight glade (teal-navy palette + golden fireflies/lanterns, NO purple crystals!)
        for (let i = 0; i < 16; i++) {
          const px = rng() * LW;
          const py = rng() * LH;
          const r = 45 + rng() * 90;
          const grad = x.createRadialGradient(px, py, 6, px, py, r);
          if (rng() < 0.55) {
            grad.addColorStop(0, 'rgba(34, 118, 168, 0.18)');
            grad.addColorStop(1, 'rgba(34, 118, 168, 0)');
          } else {
            grad.addColorStop(0, 'rgba(28, 168, 152, 0.14)');
            grad.addColorStop(1, 'rgba(28, 168, 152, 0)');
          }
          x.fillStyle = grad;
          x.beginPath();
          x.arc(px, py, r, 0, Math.PI * 2);
          x.fill();
        }
        applyMicroGrain(x, LW, LH, rng, 'rgba(175,215,255,0.08)', 'rgba(4,8,20,0.2)', 110);

        // Bright golden-silver cratered moon in the top-right sky
        const luaX = LW * 0.78;
        const luaY = LH * 0.18;
        const luaR = Math.min(34, Math.max(20, T * 1.15));
        const halo = x.createRadialGradient(luaX, luaY, luaR * 0.5, luaX, luaY, luaR * 3.4);
        halo.addColorStop(0, 'rgba(255, 244, 200, 0.24)');
        halo.addColorStop(1, 'rgba(255, 244, 200, 0)');
        x.fillStyle = halo;
        x.beginPath();
        x.arc(luaX, luaY, luaR * 3.4, 0, Math.PI * 2);
        x.fill();
        const lg = x.createRadialGradient(luaX - luaR * 0.3, luaY - luaR * 0.3, 2, luaX, luaY, luaR);
        lg.addColorStop(0, '#fffce6');
        lg.addColorStop(0.75, '#e8e2b5');
        lg.addColorStop(1, '#c9c292');
        x.fillStyle = lg;
        x.beginPath();
        x.arc(luaX, luaY, luaR, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = 'rgba(130, 126, 98, 0.24)';
        x.beginPath();
        x.arc(luaX - luaR * 0.28, luaY + luaR * 0.12, luaR * 0.22, 0, Math.PI * 2);
        x.arc(luaX + luaR * 0.25, luaY - luaR * 0.18, luaR * 0.14, 0, Math.PI * 2);
        x.fill();

        // Crisp multi-sized starlight specks + constellation lines
        for (let i = 0; i < 65; i++) {
          const sx = rng() * LW;
          const sy = rng() * LH;
          const sr = 0.7 + rng() * 1.4;
          const sGlow = x.createRadialGradient(sx, sy, 0, sx, sy, sr * 3.2);
          sGlow.addColorStop(0, 'rgba(255,255,255,0.75)');
          sGlow.addColorStop(0.4, 'rgba(180,220,255,0.28)');
          sGlow.addColorStop(1, 'rgba(180,220,255,0)');
          x.fillStyle = sGlow;
          x.beginPath();
          x.arc(sx, sy, sr * 3.2, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = 'rgba(255,255,255,0.92)';
          x.beginPath();
          x.arc(sx, sy, sr * 0.65, 0, Math.PI * 2);
          x.fill();
        }
        x.strokeStyle = 'rgba(165, 208, 255, 0.18)';
        x.lineWidth = 0.9;
        for (let c = 0; c < 3; c++) {
          let px = 40 + rng() * Math.max(10, LW - 80);
          let py = 40 + rng() * Math.max(10, LH - 80);
          x.beginPath();
          x.moveTo(px, py);
          for (let s = 0; s < 3; s++) {
            px += (rng() - 0.5) * 68;
            py += (rng() - 0.5) * 58;
            x.lineTo(px, py);
          }
          x.stroke();
        }

        // Crescent Moonlit Lagoon on upper-left clearing (asymmetric vs Cristal!)
        const pondX = LW * 0.28;
        const pondY = LH * 0.34;
        const pondR = Math.max(38, T * 1.95);
        drawOrganicBlob(x, pondX, pondY, pondR * 1.24, pondR * 0.86, -0.25, rng, 0.22, 10);
        x.fillStyle = '#0a182e';
        x.fill();
        drawOrganicBlob(x, pondX, pondY, pondR, pondR * 0.68, -0.25, rng, 0.2, 10);
        const pg = x.createRadialGradient(pondX - pondR * 0.2, pondY - pondR * 0.18, 4, pondX, pondY, pondR);
        pg.addColorStop(0, '#3678a8');
        pg.addColorStop(0.55, '#19406e');
        pg.addColorStop(1, '#0c203d');
        x.fillStyle = pg;
        x.fill();
        x.strokeStyle = 'rgba(145, 224, 255, 0.42)';
        x.lineWidth = 1.4;
        x.stroke();
        // Moon reflection shimmer on pond water
        x.fillStyle = 'rgba(255, 245, 195, 0.45)';
        x.beginPath();
        x.ellipse(pondX + 8, pondY - 6, pondR * 0.24, pondR * 0.08, -0.25, 0, Math.PI * 2);
        x.ellipse(pondX + 6, pondY + 4, pondR * 0.16, pondR * 0.04, -0.25, 0, Math.PI * 2);
        x.fill();

        // Warm golden paper lanterns & glowing teal firefly mushroom rings
        const lanterns: [number, number][] = [
          [pondX - pondR * 0.4, pondY + pondR * 0.18],
          [pondX + pondR * 0.34, pondY - pondR * 0.24],
          [LW * 0.64, LH * 0.46],
          [LW * 0.72, LH * 0.74],
          [LW * 0.4, LH * 0.76],
        ];
        lanterns.forEach(([lx, ly]) => {
          const lgl = x.createRadialGradient(lx, ly, 1, lx, ly, 26);
          lgl.addColorStop(0, 'rgba(255, 232, 128, 0.62)');
          lgl.addColorStop(0.45, 'rgba(255, 178, 60, 0.24)');
          lgl.addColorStop(1, 'rgba(255, 140, 20, 0)');
          x.fillStyle = lgl;
          x.beginPath();
          x.arc(lx, ly, 26, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#fff5bd';
          x.beginPath();
          x.arc(lx, ly, 4.4, 0, Math.PI * 2);
          x.fill();
        });

        const fairyRings: [number, number][] = [
          [LW * 0.62, LH * 0.62],
          [LW * 0.48, LH * 0.22],
        ];
        fairyRings.forEach(([rx, ry]) => {
          for (let m = 0; m < 7; m++) {
            const a = (m / 7) * Math.PI * 2;
            const mx = rx + Math.cos(a) * 19;
            const my = ry + Math.sin(a) * 15;
            x.fillStyle = m % 2 === 0 ? '#6efce8' : '#fde047';
            x.beginPath();
            x.arc(mx, my, 3.0, 0, Math.PI * 2);
            x.fill();
          }
        });

        const nBushes: [number, number, number][] = [
          [LW * 0.22, 18, 17],
          [LW * 0.78, 22, 16],
          [18, LH * 0.36, 15],
          [LW - 16, LH * 0.32, 16],
          [20, LH * 0.7, 17],
          [LW - 18, LH * 0.74, 16],
        ];
        nBushes.forEach(([bx, by, br]) => drawBushCluster(x, bx, by, br, rng, 'night'));

        const nTreeR = Math.max(24, T * 1.15);
        const nightTrees: [number, number, number][] = [
          [12, 14, nTreeR * 1.28],
          [48, 10, nTreeR * 0.86],
          [10, 56, nTreeR * 0.88],
          [LW - 14, 14, nTreeR * 1.22],
          [LW - 46, 10, nTreeR * 0.84],
          [LW - 8, 58, nTreeR * 0.88],
          [12, LH - 14, nTreeR * 1.26],
          [50, LH - 8, nTreeR * 0.85],
          [LW - 12, LH - 14, nTreeR * 1.28],
          [LW - 48, LH - 10, nTreeR * 0.86],
          [6, LH * 0.5, nTreeR * 0.84],
          [LW - 6, LH * 0.5, nTreeR * 0.84],
        ];
        nightTrees.forEach(([tx, ty, tr]) => drawPineTree(x, tx, ty, tr, rng, 'night', 'base'));
        drawPineTree(x, LW * 0.26, LH * 0.56, Math.max(18, T * 0.82), rng, 'night', 'base');
        drawPineTree(x, LW * 0.76, LH * 0.26, Math.max(18, T * 0.78), rng, 'night', 'base');
      } else if (cen.nome === 'Pântano') {
        // Warm olive-umber muddy peat bog & sulfuric chartreuse mire (distinct from Campo's bright grass!)
        for (let i = 0; i < 24; i++) {
          const px = rng() * LW;
          const py = rng() * LH;
          const rx = LW * (0.1 + rng() * 0.16);
          const ry = rx * (0.55 + rng() * 0.35);
          const grad = x.createRadialGradient(px, py, rx * 0.08, px, py, rx);
          if (rng() > 0.45) {
            grad.addColorStop(0, 'rgba(132, 168, 42, 0.22)');
            grad.addColorStop(1, 'rgba(132, 168, 42, 0)');
          } else {
            grad.addColorStop(0, 'rgba(26, 20, 10, 0.34)');
            grad.addColorStop(1, 'rgba(26, 20, 10, 0)');
          }
          x.fillStyle = grad;
          x.beginPath();
          x.ellipse(px, py, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
          x.fill();
        }
        applyMicroGrain(x, LW, LH, rng, 'rgba(195,224,95,0.09)', 'rgba(14,16,8,0.22)', 115);

        // Two murky acid-olive toxic swamp lagoons
        const bog1X = LW * 0.34;
        const bog1Y = LH * 0.36;
        const bog1R = Math.max(36, T * 1.9);
        const bog2X = LW * 0.7;
        const bog2Y = LH * 0.72;
        const bog2R = Math.max(32, T * 1.65);

        [
          [bog1X, bog1Y, bog1R, -0.22],
          [bog2X, bog2Y, bog2R, 0.28],
        ].forEach(([bx, by, br, rot]) => {
          drawOrganicBlob(x, bx, by, br * 1.24, br * 0.88, rot, rng, 0.22, 10);
          x.fillStyle = '#242914';
          x.fill();
          drawOrganicBlob(x, bx, by, br, br * 0.68, rot, rng, 0.2, 10);
          const bgGrad = x.createRadialGradient(bx - br * 0.18, by - br * 0.16, 3, bx, by, br);
          bgGrad.addColorStop(0, '#9ae645');
          bgGrad.addColorStop(0.52, '#497822');
          bgGrad.addColorStop(1, '#1d3610');
          x.fillStyle = bgGrad;
          x.fill();
          x.strokeStyle = 'rgba(184, 245, 92, 0.38)';
          x.lineWidth = 1.4;
          x.stroke();

          // Bubbling toxic gas rings inside bog
          for (let b = 0; b < 4; b++) {
            const mx = bx + (b - 1.5) * br * 0.34 + (rng() - 0.5) * 8;
            const my = by + (rng() - 0.5) * br * 0.45;
            const mr = 3.2 + rng() * 3.5;
            x.strokeStyle = 'rgba(218, 255, 130, 0.55)';
            x.lineWidth = 1.2;
            x.beginPath();
            x.arc(mx, my, mr, 0, Math.PI * 2);
            x.stroke();
          }
        });

        // Moss-draped fallen hollow cypress log crossing (instead of Campo-like plank bridge)
        x.save();
        x.translate(LW * 0.52, LH * 0.54);
        x.rotate(-0.48);
        x.fillStyle = 'rgba(12, 18, 8, 0.44)';
        retRedondo(x, -24, -12, 48, 26, 10);
        x.fill();
        const logGrad = x.createLinearGradient(0, -12, 0, 12);
        logGrad.addColorStop(0, '#6e5234');
        logGrad.addColorStop(0.5, '#4d3720');
        logGrad.addColorStop(1, '#2d1e10');
        x.fillStyle = logGrad;
        retRedondo(x, -22, -11, 44, 22, 9);
        x.fill();
        // Thick chartreuse moss cushions along log top
        x.fillStyle = 'rgba(138, 194, 54, 0.78)';
        x.beginPath();
        x.ellipse(-8, -5, 9, 4, 0.1, 0, Math.PI * 2);
        x.ellipse(8, 2, 8, 3.6, -0.2, 0, Math.PI * 2);
        x.fill();
        x.restore();

        // Glowing lime-sulfur swamp mushrooms & mangrove roots
        for (let i = 0; i < 12; i++) {
          const mx = 22 + rng() * Math.max(10, LW - 44);
          const my = 22 + rng() * Math.max(10, LH - 44);
          const mr = 3.2 + rng() * 2.4;
          const g = x.createRadialGradient(mx, my, 0, mx, my, mr * 3.8);
          g.addColorStop(0, 'rgba(188, 255, 86, 0.36)');
          g.addColorStop(1, 'rgba(188, 255, 86, 0)');
          x.fillStyle = g;
          x.beginPath();
          x.arc(mx, my, mr * 3.8, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = i % 2 === 0 ? '#bef264' : '#facc15';
          x.beginPath();
          x.arc(mx, my, mr, 0, Math.PI * 2);
          x.fill();
        }

        const cBase = Math.max(22, T * 1.08);
        const cypresses: [number, number, number][] = [
          [12, 14, cBase * 1.24],
          [LW - 12, 14, cBase * 1.22],
          [12, LH - 14, cBase * 1.24],
          [LW - 12, LH - 14, cBase * 1.26],
          [LW * 0.22, LH * 0.64, Math.max(18, T * 0.86)],
          [LW * 0.78, LH * 0.28, Math.max(18, T * 0.84)],
        ];
        cypresses.forEach(([tx, ty, tr]) => drawCypressTree(x, tx, ty, tr, rng, 'base'));
      } else if (cen.nome === 'Cristal') {
        // Faceted hexagonal geode cavern floor + electric magenta & cyan prism canal!
        const hexR = Math.max(16, T * 0.82);
        const dxH = hexR * 1.732;
        const dyH = hexR * 1.5;
        x.strokeStyle = 'rgba(218, 120, 255, 0.14)';
        x.lineWidth = 1.1;
        for (let row = -1; row * dyH < LH + hexR; row++) {
          for (let col = -1; col * dxH < LW + hexR; col++) {
            const cx = col * dxH + (row % 2 === 0 ? 0 : dxH * 0.5);
            const cy = row * dyH;
            x.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
              const vx = cx + Math.cos(a) * hexR;
              const vy = cy + Math.sin(a) * hexR;
              if (k === 0) x.moveTo(vx, vy);
              else x.lineTo(vx, vy);
            }
            x.closePath();
            if ((row + col) % 3 === 0) {
              x.fillStyle = 'rgba(130, 42, 186, 0.16)';
              x.fill();
            }
            x.stroke();
          }
        }
        applyMicroGrain(x, LW, LH, rng, 'rgba(245,175,255,0.1)', 'rgba(10,2,20,0.24)', 110);

        // Glowing magenta & electric-cyan crystal veins
        x.lineCap = 'round';
        for (let v = 0; v < 7; v++) {
          let vx = 24 + rng() * Math.max(10, LW - 48);
          let vy = 24 + rng() * Math.max(10, LH - 48);
          x.strokeStyle = v % 2 === 0 ? 'rgba(236, 72, 153, 0.36)' : 'rgba(56, 189, 248, 0.34)';
          x.lineWidth = 1.8;
          x.beginPath();
          x.moveTo(vx, vy);
          for (let s = 0; s < 3; s++) {
            vx += (rng() - 0.5) * 65;
            vy += (rng() - 0.5) * 55;
            x.lineTo(vx, vy);
          }
          x.stroke();
        }

        // Sweeping diagonal Prism Crystal Canal (top-right to bottom-left, opaque magenta-cyan mineral pool)
        const tracePrismCanal = (scaleW: number) => {
          const steps = 38;
          const ptsC: {x: number; y: number; nx: number; ny: number; w: number}[] = [];
          const p0x = LW * 0.84;
          const p0y = -18;
          const p1x = LW * 0.68;
          const p1y = LH * 0.44;
          const p2x = LW * 0.34;
          const p2y = LH * 0.58;
          const p3x = LW * 0.16;
          const p3y = LH + 18;
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const mu = 1 - u;
            const px = mu * mu * mu * p0x + 3 * mu * mu * u * p1x + 3 * mu * u * u * p2x + u * u * u * p3x;
            const py = mu * mu * mu * p0y + 3 * mu * mu * u * p1y + 3 * mu * u * u * p2y + u * u * u * p3y;
            const tx = 3 * mu * mu * (p1x - p0x) + 6 * mu * u * (p2x - p1x) + 3 * u * u * (p3x - p2x);
            const ty = 3 * mu * mu * (p1y - p0y) + 6 * mu * u * (p2y - p1y) + 3 * u * u * (p3y - p2y);
            const len = Math.hypot(tx, ty) || 1;
            const w = Math.max(16, T * 0.78) + Math.sin(u * 10) * 3;
            ptsC.push({x: px, y: py, nx: -ty / len, ny: tx / len, w});
          }
          x.beginPath();
          for (let i = 0; i < ptsC.length; i++) {
            const p = ptsC[i];
            if (i === 0) x.moveTo(p.x + p.nx * p.w * scaleW, p.y + p.ny * p.w * scaleW);
            else x.lineTo(p.x + p.nx * p.w * scaleW, p.y + p.ny * p.w * scaleW);
          }
          for (let i = ptsC.length - 1; i >= 0; i--) {
            const p = ptsC[i];
            x.lineTo(p.x - p.nx * p.w * scaleW, p.y - p.ny * p.w * scaleW);
          }
          x.closePath();
        };
        tracePrismCanal(1.16);
        x.fillStyle = '#170726';
        x.fill();
        tracePrismCanal(0.98);
        const prismG = x.createLinearGradient(LW * 0.84, 0, LW * 0.16, LH);
        prismG.addColorStop(0, '#db2777');
        prismG.addColorStop(0.5, '#6d28d9');
        prismG.addColorStop(1, '#0891b2');
        x.fillStyle = prismG;
        x.fill();
        tracePrismCanal(0.56);
        const prismCoreG = x.createLinearGradient(LW * 0.84, 0, LW * 0.16, LH);
        prismCoreG.addColorStop(0, '#f472b6');
        prismCoreG.addColorStop(0.5, '#818cf8');
        prismCoreG.addColorStop(1, '#22d3ee');
        x.fillStyle = prismCoreG;
        x.fill();

        // Faceted amethyst crystal bridge spanning the center of the prism canal
        x.save();
        x.translate(LW * 0.5, LH * 0.5);
        x.rotate(-0.62);
        x.fillStyle = 'rgba(18, 6, 36, 0.5)';
        retRedondo(x, -25, -15, 50, 30, 5);
        x.fill();
        const crBg = x.createLinearGradient(-22, -13, 22, 13);
        crBg.addColorStop(0, '#c084fc');
        crBg.addColorStop(0.5, '#7e22ce');
        crBg.addColorStop(1, '#38bdf8');
        x.fillStyle = crBg;
        retRedondo(x, -23, -13, 46, 26, 4);
        x.fill();
        x.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        x.lineWidth = 1.4;
        x.stroke();
        x.restore();

        const spBase = Math.max(20, T * 0.96);
        const spires: [number, number, number][] = [
          [12, 16, spBase * 1.24],
          [LW - 12, 16, spBase * 1.22],
          [12, LH - 14, spBase * 1.22],
          [LW - 12, LH - 14, spBase * 1.26],
          [LW * 0.24, LH * 0.28, Math.max(16, T * 0.78)],
          [LW * 0.76, LH * 0.72, Math.max(16, T * 0.76)],
        ];
        spires.forEach(([sx, sy, sr]) => drawCrystalSpire(x, sx, sy, sr, rng, 'base'));
      } else if (cen.nome === 'Ruínas') {
        // Sun-drenched golden temple limestone blocks + symmetrical twin turquoise rectangular aqueducts
        applyMicroGrain(x, LW, LH, rng, 'rgba(255,235,165,0.12)', 'rgba(54,38,14,0.2)', 130);
        x.strokeStyle = 'rgba(64, 48, 22, 0.28)';
        x.lineWidth = 1.2;
        const rowH = Math.max(26, T * 1.2);
        for (let yPos = rowH; yPos < LH; yPos += rowH) {
          x.beginPath();
          x.moveTo(0, yPos);
          x.lineTo(LW, yPos);
          x.stroke();
          let xPos = rng() * 35;
          while (xPos < LW) {
            x.beginPath();
            x.moveTo(xPos, yPos - rowH);
            x.lineTo(xPos, yPos);
            x.stroke();
            xPos += 34 + rng() * 38;
          }
        }
        // Creeping emerald jungle moss patches
        for (let i = 0; i < 14; i++) {
          const mx = rng() * LW;
          const my = rng() * LH;
          drawOrganicBlob(x, mx, my, 12 + rng() * 14, 8 + rng() * 10, rng() * Math.PI, rng, 0.26, 8);
          x.fillStyle = 'rgba(92, 146, 42, 0.26)';
          x.fill();
        }

        // Golden carved Aztec Sun Calendar medallion in upper-center plaza
        const sunX = LW * 0.5;
        const sunY = LH * 0.34;
        const sunR = Math.max(32, T * 1.65);
        x.strokeStyle = 'rgba(245, 192, 54, 0.52)';
        x.lineWidth = 2.4;
        x.beginPath();
        x.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        x.arc(sunX, sunY, sunR * 0.68, 0, Math.PI * 2);
        x.stroke();
        for (let r = 0; r < 12; r++) {
          const a = (r / 12) * Math.PI * 2;
          x.beginPath();
          x.moveTo(sunX + Math.cos(a) * sunR * 0.68, sunY + Math.sin(a) * sunR * 0.68);
          x.lineTo(sunX + Math.cos(a) * sunR, sunY + Math.sin(a) * sunR);
          x.stroke();
        }
        x.fillStyle = 'rgba(245, 188, 48, 0.26)';
        x.beginPath();
        x.arc(sunX, sunY, sunR * 0.45, 0, Math.PI * 2);
        x.fill();

        // Twin symmetrical rectangular temple aqueduct basins flanking a central carved golden causeway
        const basinW = Math.max(58, T * 3.0);
        const basinH = Math.max(34, T * 1.75);
        [LW * 0.28, LW * 0.72].forEach((bx) => {
          const by = LH * 0.7;
          // Carved limestone coping border
          x.fillStyle = '#5c4b2c';
          retRedondo(x, bx - basinW / 2 - 4, by - basinH / 2 - 4, basinW + 8, basinH + 8, 5);
          x.fill();
          x.fillStyle = '#ccb47c';
          retRedondo(x, bx - basinW / 2 - 2, by - basinH / 2 - 2, basinW + 4, basinH + 4, 4);
          x.fill();
          // Deep opaque jade-turquoise water inside basin
          const aqG = x.createLinearGradient(bx, by - basinH / 2, bx, by + basinH / 2);
          aqG.addColorStop(0, '#1aa39b');
          aqG.addColorStop(0.5, '#137d7e');
          aqG.addColorStop(1, '#0b4e54');
          x.fillStyle = aqG;
          retRedondo(x, bx - basinW / 2, by - basinH / 2, basinW, basinH, 3);
          x.fill();
          x.strokeStyle = 'rgba(180, 250, 240, 0.42)';
          x.lineWidth = 1.3;
          x.stroke();
        });

        // Flaming golden temple braziers flanking the causeway
        [
          [LW * 0.5 - 24, LH * 0.58],
          [LW * 0.5 + 24, LH * 0.58],
          [LW * 0.5 - 24, LH * 0.82],
          [LW * 0.5 + 24, LH * 0.82],
        ].forEach(([tx, ty]) => {
          const fg = x.createRadialGradient(tx, ty, 1, tx, ty, 16);
          fg.addColorStop(0, 'rgba(255, 210, 80, 0.56)');
          fg.addColorStop(1, 'rgba(255, 110, 20, 0)');
          x.fillStyle = fg;
          x.beginPath();
          x.arc(tx, ty, 16, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#524022';
          x.beginPath();
          x.arc(tx, ty, 4.5, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#ff9824';
          x.beginPath();
          x.arc(tx, ty, 2.6, 0, Math.PI * 2);
          x.fill();
        });

        const tBase = Math.max(22, T * 1.05);
        const pillars: [number, number, number][] = [
          [12, 14, tBase * 1.24],
          [LW - 12, 14, tBase * 1.24],
          [12, LH - 14, tBase * 1.22],
          [LW - 12, LH - 14, tBase * 1.22],
          [LW * 0.22, LH * 0.32, Math.max(18, T * 0.8)],
          [LW * 0.78, LH * 0.64, Math.max(18, T * 0.8)],
        ];
        pillars.forEach(([px, py, pr]) => drawTempleCanopy(x, px, py, pr, rng, 'base'));
      } else if (cen.nome === 'Abismo') {
        // Bioluminescent trench vents & glowing ammonite shells on the seabed
        for (let i = 0; i < 18; i++) {
          const vx = rng() * LW;
          const vy = rng() * LH;
          const vr = 22 + rng() * 34;
          const vg = x.createRadialGradient(vx, vy, 1, vx, vy, vr);
          vg.addColorStop(0, 'rgba(6, 182, 212, 0.24)');
          vg.addColorStop(1, 'rgba(6, 182, 212, 0)');
          x.fillStyle = vg;
          x.beginPath();
          x.arc(vx, vy, vr, 0, Math.PI * 2);
          x.fill();
        }
        // Winding bioluminescent trench canal
        const traceAbismo = () => {
          x.beginPath();
          x.moveTo(LW * 0.18, LH + 18);
          x.bezierCurveTo(LW * 0.32, LH * 0.62, LW * 0.72, LH * 0.42, LW * 0.86, -18);
        };
        const hw = Math.max(16, T * 0.78);
        x.lineCap = 'round';
        x.lineJoin = 'round';
        traceAbismo();
        x.strokeStyle = '#041226';
        x.lineWidth = hw * 2.25;
        x.stroke();
        traceAbismo();
        x.strokeStyle = '#0891b2';
        x.lineWidth = hw * 1.95;
        x.stroke();
        traceAbismo();
        x.strokeStyle = '#22d3ee';
        x.lineWidth = hw * 1.2;
        x.stroke();

        // Whale-rib bone bridge over canal center
        x.save();
        x.translate(LW * 0.52, LH * 0.52);
        x.rotate(0.48);
        x.fillStyle = '#bae6fd';
        retRedondo(x, -24, -14, 48, 28, 5);
        x.fill();
        x.strokeStyle = '#0369a1';
        x.lineWidth = 1.6;
        for (let b = -18; b <= 18; b += 9) {
          x.beginPath();
          x.moveTo(b, -13);
          x.lineTo(b, 13);
          x.stroke();
        }
        x.restore();

        const kBase = Math.max(20, T * 0.96);
        [
          [14, 16, kBase * 1.2],
          [LW - 14, 16, kBase * 1.2],
          [14, LH - 14, kBase * 1.2],
          [LW - 14, LH - 14, kBase * 1.2],
          [LW * 0.22, LH * 0.28, Math.max(16, T * 0.78)],
          [LW * 0.78, LH * 0.72, Math.max(16, T * 0.78)],
        ].forEach(([kx, ky, kr]) => drawAbyssKelp(x, kx, ky, kr, rng, 'base'));
      } else if (cen.nome === 'Sakura') {
        // Zen raked gravel concentric ripples & flagstone stepping path
        x.strokeStyle = 'rgba(136, 98, 78, 0.22)';
        x.lineWidth = 1.4;
        for (let y = 12; y < LH; y += 16) {
          x.beginPath();
          for (let px = 0; px <= LW; px += 14) {
            const wy = y + Math.sin(px * 0.05) * 3.5;
            if (px === 0) x.moveTo(px, wy);
            else x.lineTo(px, wy);
          }
          x.stroke();
        }
        // Koi Pond upper-right
        const koiX = LW * 0.66;
        const koiY = LH * 0.36;
        const rx = Math.max(38, T * 1.95);
        const ry = rx * 0.68;
        x.save();
        x.translate(koiX, koiY);
        x.rotate(-0.22);
        x.fillStyle = '#9a8474';
        x.beginPath();
        x.ellipse(0, 0, rx + 5, ry + 5, 0, 0, Math.PI * 2);
        x.fill();
        const kg = x.createRadialGradient(-rx * 0.2, -ry * 0.2, 4, 0, 0, rx);
        kg.addColorStop(0, '#38bdf8');
        kg.addColorStop(0.65, '#0284c7');
        kg.addColorStop(1, '#075985');
        x.fillStyle = kg;
        x.beginPath();
        x.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        x.fill();
        // Little koi fish silhouette inside pond
        x.fillStyle = '#fb7185';
        x.beginPath();
        x.ellipse(-rx * 0.24, 0, 6.5, 2.8, 0.4, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = '#fde68a';
        x.beginPath();
        x.ellipse(rx * 0.22, -ry * 0.18, 5.5, 2.4, -0.3, 0, Math.PI * 2);
        x.fill();
        x.restore();
        // Secondary lotus pool lower-left
        const lX = LW * 0.28;
        const lY = LH * 0.74;
        const lR = Math.max(26, T * 1.35);
        x.fillStyle = '#0369a1';
        x.beginPath();
        x.arc(lX, lY, lR, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = '#4ade80';
        x.beginPath();
        x.arc(lX - lR * 0.28, lY - lR * 0.12, 6, 0.4, Math.PI * 2);
        x.fill();
        x.fillStyle = '#f9a8d4';
        x.beginPath();
        x.arc(lX - lR * 0.28, lY - lR * 0.12, 2.5, 0, Math.PI * 2);
        x.fill();

        const sBase = Math.max(22, T * 1.05);
        [
          [12, 14, sBase * 1.24],
          [LW - 12, 14, sBase * 1.22],
          [12, LH - 14, sBase * 1.22],
          [LW - 12, LH - 14, sBase * 1.24],
          [LW * 0.24, LH * 0.34, Math.max(18, T * 0.82)],
          [LW * 0.76, LH * 0.74, Math.max(18, T * 0.82)],
        ].forEach(([sx, sy, sr]) => drawSakuraBough(x, sx, sy, sr, rng, 'base'));
      } else if (cen.nome === 'Cyber') {
        // Dark obsidian PCB traces & glowing microchip pads
        x.strokeStyle = 'rgba(0, 245, 212, 0.18)';
        x.lineWidth = 1.4;
        for (let gx = T; gx < LW; gx += T * 2) {
          x.beginPath();
          x.moveTo(gx, 0);
          x.lineTo(gx, LH);
          x.stroke();
        }
        for (let gy = T; gy < LH; gy += T * 2) {
          x.beginPath();
          x.moveTo(0, gy);
          x.lineTo(LW, gy);
          x.stroke();
        }
        for (let i = 0; i < 16; i++) {
          const nx = Math.floor(rng() * COLS) * T + T / 2;
          const ny = Math.floor(rng() * ROWS) * T + T / 2;
          x.fillStyle = i % 2 === 0 ? 'rgba(0, 245, 212, 0.32)' : 'rgba(244, 63, 142, 0.32)';
          x.fillRect(nx - 3, ny - 3, 6, 6);
        }
        // Neon cyber plasma coolant canal
        const traceCyber = () => {
          x.beginPath();
          x.moveTo(LW * 0.2, -18);
          x.bezierCurveTo(LW * 0.22, LH * 0.46, LW * 0.78, LH * 0.54, LW * 0.8, LH + 18);
        };
        const hw = Math.max(15, T * 0.75);
        x.lineCap = 'round';
        traceCyber();
        x.strokeStyle = '#082f49';
        x.lineWidth = hw * 2.2;
        x.stroke();
        traceCyber();
        x.strokeStyle = '#00f5d4';
        x.lineWidth = hw * 1.45;
        x.stroke();
        traceCyber();
        x.strokeStyle = '#f43f8e';
        x.lineWidth = hw * 0.45;
        x.stroke();

        // Hologram glass bridge center
        x.save();
        x.translate(LW * 0.5, LH * 0.5);
        x.rotate(0.15);
        x.fillStyle = 'rgba(15, 23, 42, 0.9)';
        retRedondo(x, -26, -15, 52, 30, 4);
        x.fill();
        x.strokeStyle = '#00f5d4';
        x.lineWidth = 2;
        x.stroke();
        x.restore();

        const cyBase = Math.max(20, T * 0.95);
        [
          [12, 16, cyBase * 1.2],
          [LW - 12, 16, cyBase * 1.2],
          [12, LH - 14, cyBase * 1.2],
          [LW - 12, LH - 14, cyBase * 1.2],
          [LW * 0.74, LH * 0.26, Math.max(16, T * 0.76)],
          [LW * 0.26, LH * 0.74, Math.max(16, T * 0.76)],
        ].forEach(([tx, ty, tr]) => drawCyberTower(x, tx, ty, tr, rng, 'base'));
      } else if (cen.nome === 'Nuvens') {
        // Billowy sunlit cloud puffs + golden celestial compass emblem
        for (let i = 0; i < 20; i++) {
          const cxP = rng() * LW;
          const cyP = rng() * LH;
          const cr = 20 + rng() * 30;
          x.fillStyle = 'rgba(255, 255, 255, 0.42)';
          x.beginPath();
          x.arc(cxP, cyP, cr, 0, Math.PI * 2);
          x.fill();
        }
        x.strokeStyle = 'rgba(251, 191, 36, 0.48)';
        x.lineWidth = 2;
        x.beginPath();
        x.arc(LW * 0.5, LH * 0.24, Math.max(24, T * 1.2), 0, Math.PI * 2);
        x.stroke();
        // Iridescent sky-azure cloud river
        const traceSky = () => {
          x.beginPath();
          x.moveTo(-18, LH * 0.35);
          x.bezierCurveTo(LW * 0.35, LH * 0.28, LW * 0.65, LH * 0.72, LW + 18, LH * 0.62);
        };
        const hw = Math.max(16, T * 0.78);
        x.lineCap = 'round';
        traceSky();
        x.strokeStyle = '#7dd3fc';
        x.lineWidth = hw * 2.15;
        x.stroke();
        traceSky();
        x.strokeStyle = '#0ea5e9';
        x.lineWidth = hw * 1.6;
        x.stroke();
        traceSky();
        x.strokeStyle = '#fef08a';
        x.lineWidth = hw * 0.45;
        x.stroke();

        // Golden marble sky-bridge
        x.save();
        x.translate(LW * 0.5, LH * 0.5);
        x.rotate(0.62);
        x.fillStyle = '#fef3c7';
        retRedondo(x, -24, -15, 48, 30, 5);
        x.fill();
        x.strokeStyle = '#f59e0b';
        x.lineWidth = 1.8;
        x.stroke();
        x.restore();

        const clBase = Math.max(22, T * 1.04);
        [
          [12, 14, clBase * 1.2],
          [LW - 12, 14, clBase * 1.2],
          [12, LH - 14, clBase * 1.2],
          [LW - 12, LH - 14, clBase * 1.2],
          [LW * 0.22, LH * 0.66, Math.max(18, T * 0.8)],
          [LW * 0.78, LH * 0.3, Math.max(18, T * 0.8)],
        ].forEach(([cx, cy, cr]) => drawCloudSpire(x, cx, cy, cr, rng, 'base'));
      } else if (cen.nome === 'Relógio') {
        // Engraved interlocking brass cogwheels across copper floor
        [
          [LW * 0.5, LH * 0.5, Math.max(36, T * 1.9)],
          [LW * 0.74, LH * 0.28, Math.max(26, T * 1.3)],
          [LW * 0.26, LH * 0.74, Math.max(24, T * 1.2)],
        ].forEach(([gx, gy, gr]) => {
          x.strokeStyle = 'rgba(245, 158, 11, 0.34)';
          x.lineWidth = 3;
          x.beginPath();
          x.arc(gx, gy, gr, 0, Math.PI * 2);
          x.arc(gx, gy, gr * 0.45, 0, Math.PI * 2);
          x.stroke();
          for (let t = 0; t < 12; t++) {
            const a = (t / 12) * Math.PI * 2;
            x.fillStyle = 'rgba(217, 119, 6, 0.36)';
            x.fillRect(gx + Math.cos(a) * gr - 3, gy + Math.sin(a) * gr - 3, 6, 6);
          }
        });
        // Molten amber-copper oil reservoir upper-left
        const rx = Math.max(36, T * 1.85);
        const ry = rx * 0.68;
        x.save();
        x.translate(LW * 0.3, LH * 0.32);
        x.rotate(0.12);
        x.fillStyle = '#78350f';
        x.beginPath();
        x.ellipse(0, 0, rx + 4, ry + 4, 0, 0, Math.PI * 2);
        x.fill();
        const og = x.createRadialGradient(0, 0, 3, 0, 0, rx);
        og.addColorStop(0, '#fef08a');
        og.addColorStop(0.5, '#f59e0b');
        og.addColorStop(1, '#9a3412');
        x.fillStyle = og;
        x.beginPath();
        x.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        x.fill();
        x.restore();
        // Lower steam coolant basin
        const bw = Math.max(54, T * 2.8);
        const bh = Math.max(32, T * 1.6);
        const bx = LW * 0.72;
        const by = LH * 0.72;
        x.fillStyle = '#78350f';
        retRedondo(x, bx - bw / 2 - 4, by - bh / 2 - 4, bw + 8, bh + 8, 5);
        x.fill();
        x.fillStyle = '#d97706';
        retRedondo(x, bx - bw / 2, by - bh / 2, bw, bh, 4);
        x.fill();

        const ckBase = Math.max(20, T * 0.96);
        [
          [12, 14, ckBase * 1.2],
          [LW - 12, 14, ckBase * 1.2],
          [12, LH - 14, ckBase * 1.2],
          [LW - 12, LH - 14, ckBase * 1.2],
          [LW * 0.24, LH * 0.66, Math.max(16, T * 0.78)],
          [LW * 0.76, LH * 0.28, Math.max(16, T * 0.78)],
        ].forEach(([tx, ty, tr]) => drawClockTower(x, tx, ty, tr, rng, 'base'));
      }

      // Soft directional ambient light wash (top-left light, gentle lower-right shadow)
      const lightWash = x.createLinearGradient(0, 0, LW, LH);
      lightWash.addColorStop(0, cen.nome === 'Lava' ? 'rgba(255,150,80,0.06)' : 'rgba(255,255,245,0.07)');
      lightWash.addColorStop(0.5, 'rgba(0,0,0,0)');
      lightWash.addColorStop(1, 'rgba(0,0,0,0.16)');
      x.fillStyle = lightWash;
      x.fillRect(0, 0, LW, LH);
    }

    cen.textura = c;
    cen.texturaW = LW;
    cen.texturaH = LH;
  }

  ctx.drawImage(cen.textura, ox, oy);

  // Smooth atmospheric edge vignette (zero checkerboard grid!)
  const v = ctx.createRadialGradient(ox + LW / 2, oy + LH / 2, Math.min(LW, LH) * 0.34, ox + LW / 2, oy + LH / 2, Math.max(LW, LH) * 0.72);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(ox, oy, LW, LH);
}

function desenharBorda(ctx: CanvasRenderingContext2D, cen: ScenarioDef, m: BoardMetrics, agora: number, alpha: number): void {
  if (alpha <= 0) return;
  const {T, COLS, ROWS, ox, oy} = m;
  const LW = T * COLS;
  const LH = T * ROWS;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Feathered natural edge shading instead of hard flat colored strips
  const rim = Math.max(10, T * 0.52);
  const topG = ctx.createLinearGradient(0, oy, 0, oy + rim);
  topG.addColorStop(0, 'rgba(0,0,0,0.42)');
  topG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topG;
  ctx.fillRect(ox, oy, LW, rim);

  const botG = ctx.createLinearGradient(0, oy + LH, 0, oy + LH - rim);
  botG.addColorStop(0, 'rgba(0,0,0,0.42)');
  botG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = botG;
  ctx.fillRect(ox, oy + LH - rim, LW, rim);

  const leftG = ctx.createLinearGradient(ox, 0, ox + rim, 0);
  leftG.addColorStop(0, 'rgba(0,0,0,0.38)');
  leftG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = leftG;
  ctx.fillRect(ox, oy, rim, LH);

  const rightG = ctx.createLinearGradient(ox + LW, 0, ox + LW - rim, 0);
  rightG.addColorStop(0, 'rgba(0,0,0,0.38)');
  rightG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rightG;
  ctx.fillRect(ox + LW - rim, oy, rim, LH);

  if (cen.borda === 'grama') {
    if (!cen.tufos) {
      cen.tufos = [];
      const passo = Math.max(5, T * 0.22);
      for (let k = 0; k < LW; k += passo) {
        cen.tufos.push({lado: 0, p: k, h: 0.45 + Math.random() * 0.85, f: Math.random() * 6, c: Math.random()});
        cen.tufos.push({lado: 1, p: k, h: 0.45 + Math.random() * 0.85, f: Math.random() * 6, c: Math.random()});
      }
      for (let k = 0; k < LH; k += passo) {
        cen.tufos.push({lado: 2, p: k, h: 0.45 + Math.random() * 0.85, f: Math.random() * 6, c: Math.random()});
        cen.tufos.push({lado: 3, p: k, h: 0.45 + Math.random() * 0.85, f: Math.random() * 6, c: Math.random()});
      }
    }
    ctx.lineCap = 'round';
    cen.tufos.forEach((t) => {
      const alt = T * 0.56 * t.h;
      const bal = Math.sin(agora / 680 + (t.f || 0)) * 2.4;
      let x0: number, y0: number, dx: number, dy: number;
      if (t.lado === 0) {
        x0 = ox + t.p;
        y0 = oy;
        dx = bal;
        dy = alt;
      } else if (t.lado === 1) {
        x0 = ox + t.p;
        y0 = oy + LH;
        dx = bal;
        dy = -alt;
      } else if (t.lado === 2) {
        x0 = ox;
        y0 = oy + t.p;
        dx = alt;
        dy = bal;
      } else {
        x0 = ox + LW;
        y0 = oy + t.p;
        dx = -alt;
        dy = bal;
      }
      const grad = ctx.createLinearGradient(x0, y0, x0 + dx, y0 + dy);
      grad.addColorStop(0, (t.c || 0) < 0.5 ? '#264d16' : '#31601c');
      grad.addColorStop(1, (t.c || 0) < 0.5 ? '#7bb842' : '#96cc58');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + dx * 0.45, y0 + dy * 0.45, x0 + dx, y0 + dy);
      ctx.stroke();
    });
  } else if (cen.borda === 'cacto') {
    if (!cen.tufos) {
      cen.tufos = [];
      const passo = T * 1.45;
      for (let k = 0; k < LW; k += passo) {
        if (Math.random() < 0.65) cen.tufos.push({lado: 0, p: k, h: 0.6 + Math.random() * 0.5});
        if (Math.random() < 0.65) cen.tufos.push({lado: 1, p: k, h: 0.6 + Math.random() * 0.5});
      }
      for (let k = 0; k < LH; k += passo) {
        if (Math.random() < 0.65) cen.tufos.push({lado: 2, p: k, h: 0.6 + Math.random() * 0.5});
        if (Math.random() < 0.65) cen.tufos.push({lado: 3, p: k, h: 0.6 + Math.random() * 0.5});
      }
    }
    ctx.lineCap = 'round';
    cen.tufos.forEach((t) => {
      const alt = T * 0.48 * t.h;
      let x0: number, y0: number, dirY = 0, dirX = 0;
      if (t.lado === 0) {
        x0 = ox + t.p;
        y0 = oy;
        dirY = 1;
      } else if (t.lado === 1) {
        x0 = ox + t.p;
        y0 = oy + LH;
        dirY = -1;
      } else if (t.lado === 2) {
        x0 = ox;
        y0 = oy + t.p;
        dirX = 1;
      } else {
        x0 = ox + LW;
        y0 = oy + t.p;
        dirX = -1;
      }
      // Organic rounded cactus arms
      ctx.strokeStyle = 'rgba(85, 48, 18, 0.28)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(x0 + 2, y0 + 2);
      ctx.lineTo(x0 + alt * dirX + 2, y0 + alt * dirY + 2);
      ctx.stroke();

      ctx.strokeStyle = '#537e2e';
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + alt * dirX, y0 + alt * dirY);
      ctx.stroke();

      ctx.strokeStyle = '#89b84e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0 - (dirY ? 1.8 : 0), y0 - (dirX ? 1.8 : 0));
      ctx.lineTo(x0 + alt * dirX - (dirY ? 1.8 : 0), y0 + alt * dirY - (dirX ? 1.8 : 0));
      ctx.stroke();
    });
  } else if (cen.borda === 'gelo' || cen.borda === 'lava' || cen.borda === 'nevoa') {
    if (!cen.tufos) {
      cen.tufos = [];
      const passo = T * (cen.borda === 'gelo' ? 1.0 : cen.borda === 'lava' ? 1.1 : 1.25);
      for (let k = 0; k < LW; k += passo) {
        cen.tufos.push({lado: 0, p: k, h: 0.6 + Math.random() * 0.55, f: Math.random() * 6});
        cen.tufos.push({lado: 1, p: k, h: 0.6 + Math.random() * 0.55, f: Math.random() * 6});
      }
      for (let k = 0; k < LH; k += passo) {
        cen.tufos.push({lado: 2, p: k, h: 0.6 + Math.random() * 0.55, f: Math.random() * 6});
        cen.tufos.push({lado: 3, p: k, h: 0.6 + Math.random() * 0.55, f: Math.random() * 6});
      }
    }
    cen.tufos.forEach((t) => {
      const size = T * 0.44 * t.h;
      let x0: number, y0: number;
      if (t.lado === 0) {
        x0 = ox + t.p;
        y0 = oy + size * 0.35;
      } else if (t.lado === 1) {
        x0 = ox + t.p;
        y0 = oy + LH - size * 0.35;
      } else if (t.lado === 2) {
        x0 = ox + size * 0.35;
        y0 = oy + t.p;
      } else {
        x0 = ox + LW - size * 0.35;
        y0 = oy + t.p;
      }

      // Soft contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(x0 + 1.5, y0 + 2.5, size * 0.52, size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      if (cen.borda === 'lava') {
        const grad = ctx.createRadialGradient(x0 - size * 0.25, y0 - size * 0.25, 0, x0, y0, size * 0.6);
        grad.addColorStop(0, '#5a4e4a');
        grad.addColorStop(0.65, '#332928');
        grad.addColorStop(1, '#191212');
        ctx.fillStyle = grad;
        ctx.beginPath();
        for (let j = 0; j < 7; j++) {
          const angle = (j / 7) * Math.PI * 2 + (t.f || 0);
          const rr = size * (0.42 + ((j * 37) % 10) * 0.015);
          const cx = x0 + Math.cos(angle) * rr;
          const cy = y0 + Math.sin(angle) * rr;
          if (j === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        }
        ctx.closePath();
        ctx.fill();
        const brilho = 0.65 + Math.sin(agora / 160 + (t.f || 0)) * 0.35;
        ctx.strokeStyle = `rgba(255, 102, 24, ${brilho})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0 - size * 0.25, y0 - size * 0.05);
        ctx.lineTo(x0, y0 + size * 0.08);
        ctx.lineTo(x0 + size * 0.28, y0 - size * 0.04);
        ctx.stroke();
      } else {
        const brilho = cen.borda === 'nevoa' ? 0.5 + Math.sin(agora / 400 + (t.f || 0)) * 0.35 : 1;
        const grad = ctx.createRadialGradient(x0 - size * 0.25, y0 - size * 0.25, 0, x0, y0, size * 0.65);
        if (cen.borda === 'gelo') {
          grad.addColorStop(0, '#f4fbff');
          grad.addColorStop(0.5, '#b8e4f9');
          grad.addColorStop(1, '#6bb8de');
        } else {
          grad.addColorStop(0, `rgba(148, 168, 238, ${brilho})`);
          grad.addColorStop(1, `rgba(74, 88, 168, ${brilho * 0.65})`);
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        for (let j = 0; j < 6; j++) {
          const angle = (j / 6) * Math.PI * 2 + (t.f || 0) * 0.2;
          const cx = x0 + Math.cos(angle) * size * 0.48;
          const cy = y0 + Math.sin(angle) * size * 0.48;
          if (j === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = cen.borda === 'gelo' ? 'rgba(255,255,255,0.65)' : `rgba(210,225,255,${brilho * 0.55})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });
  } else if (
    cen.borda === 'pantano' ||
    cen.borda === 'cristal' ||
    cen.borda === 'ruinas' ||
    cen.borda === 'abismo' ||
    cen.borda === 'sakura' ||
    cen.borda === 'cyber' ||
    cen.borda === 'nuvens' ||
    cen.borda === 'relogio'
  ) {
    if (!cen.tufos) {
      cen.tufos = [];
      const passo = T * (cen.borda === 'pantano' ? 0.9 : cen.borda === 'cristal' ? 1.05 : 1.15);
      for (let k = 0; k < LW; k += passo) {
        cen.tufos.push({lado: 0, p: k, h: 0.55 + Math.random() * 0.55, f: Math.random() * 6, c: Math.random()});
        cen.tufos.push({lado: 1, p: k, h: 0.55 + Math.random() * 0.55, f: Math.random() * 6, c: Math.random()});
      }
      for (let k = 0; k < LH; k += passo) {
        cen.tufos.push({lado: 2, p: k, h: 0.55 + Math.random() * 0.55, f: Math.random() * 6, c: Math.random()});
        cen.tufos.push({lado: 3, p: k, h: 0.55 + Math.random() * 0.55, f: Math.random() * 6, c: Math.random()});
      }
    }
    cen.tufos.forEach((t) => {
      const size = T * 0.44 * t.h;
      let x0: number, y0: number;
      if (t.lado === 0) {
        x0 = ox + t.p;
        y0 = oy + size * 0.3;
      } else if (t.lado === 1) {
        x0 = ox + t.p;
        y0 = oy + LH - size * 0.3;
      } else if (t.lado === 2) {
        x0 = ox + size * 0.3;
        y0 = oy + t.p;
      } else {
        x0 = ox + LW - size * 0.3;
        y0 = oy + t.p;
      }

      if (cen.borda === 'pantano') {
        const sway = Math.sin(agora / 620 + (t.f || 0)) * 2.2;
        ctx.strokeStyle = '#2d6844';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x0 + sway * 0.5, y0 - size * 0.45, x0 + sway, y0 - size * 0.85);
        ctx.stroke();
        if ((t.c || 0) > 0.55) {
          ctx.fillStyle = '#5c3c24';
          ctx.beginPath();
          ctx.ellipse(x0 + sway, y0 - size * 0.72, 2.2, 4.2, 0.1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (cen.borda === 'cristal') {
        const brilho = 0.65 + Math.sin(agora / 340 + (t.f || 0)) * 0.3;
        const cyan = (t.c || 0) > 0.5;
        ctx.fillStyle = cyan ? `rgba(104, 242, 255, ${brilho})` : `rgba(198, 122, 255, ${brilho})`;
        ctx.beginPath();
        ctx.moveTo(x0 - size * 0.28, y0 + size * 0.2);
        ctx.lineTo(x0, y0 - size * 0.42);
        ctx.lineTo(x0 + size * 0.28, y0 + size * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      } else if (cen.borda === 'abismo') {
        const glow = 0.65 + Math.sin(agora / 380 + (t.f || 0)) * 0.3;
        ctx.fillStyle = (t.c || 0) > 0.5 ? `rgba(34, 211, 238, ${glow})` : `rgba(99, 102, 241, ${glow})`;
        ctx.beginPath();
        ctx.arc(x0, y0, size * 0.28, 0, Math.PI * 2);
        ctx.fill();
      } else if (cen.borda === 'sakura') {
        ctx.fillStyle = (t.c || 0) > 0.45 ? '#fbcfe8' : '#f472b6';
        ctx.beginPath();
        ctx.ellipse(x0, y0, size * 0.34, size * 0.2, (t.f || 0), 0, Math.PI * 2);
        ctx.fill();
      } else if (cen.borda === 'cyber') {
        const blink = 0.65 + Math.sin(agora / 220 + (t.f || 0)) * 0.3;
        ctx.fillStyle = (t.c || 0) > 0.5 ? `rgba(0, 245, 212, ${blink})` : `rgba(244, 63, 142, ${blink})`;
        ctx.fillRect(x0 - size * 0.28, y0 - size * 0.14, size * 0.56, size * 0.28);
      } else if (cen.borda === 'nuvens') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(x0, y0, size * 0.32, 0, Math.PI * 2);
        ctx.fill();
        if ((t.c || 0) > 0.65) {
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(x0, y0, size * 0.12, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (cen.borda === 'relogio') {
        ctx.fillStyle = (t.c || 0) > 0.5 ? '#d97706' : '#b45309';
        ctx.beginPath();
        ctx.arc(x0, y0, size * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.arc(x0, y0, size * 0.1, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Ruínas: weathered golden sandstone blocks + mossy vine buds
        ctx.fillStyle = (t.c || 0) > 0.4 ? '#8f855c' : '#6e6644';
        retRedondo(ctx, x0 - size * 0.32, y0 - size * 0.24, size * 0.64, size * 0.48, 2);
        ctx.fill();
        if ((t.c || 0) > 0.55) {
          ctx.fillStyle = '#6da83b';
          ctx.beginPath();
          ctx.arc(x0 + size * 0.12, y0, size * 0.18, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  }
  ctx.restore();
}

interface BiomeAtmo {
  shadowRGB: string;
  bounceRGB: string;
  sunRGB: string;
  sunTint: string;
  aoAlpha: number;
  castAlpha: number;
  ambientWash: string;
}

function getBiomeAtmo(nome: string): BiomeAtmo {
  switch (nome) {
    case 'Campo':
      return {
        shadowRGB: '18,40,12',
        bounceRGB: '128,186,66',
        sunRGB: '255,248,205',
        sunTint: 'rgba(255,248,195,0.20)',
        aoAlpha: 0.44,
        castAlpha: 0.24,
        ambientWash: 'rgba(255,246,190,0.06)',
      };
    case 'Deserto':
      return {
        shadowRGB: '94,48,14',
        bounceRGB: '242,188,108',
        sunRGB: '255,240,192',
        sunTint: 'rgba(255,232,168,0.24)',
        aoAlpha: 0.46,
        castAlpha: 0.26,
        ambientWash: 'rgba(255,205,120,0.07)',
      };
    case 'Neve':
      return {
        shadowRGB: '46,84,126',
        bounceRGB: '205,236,255',
        sunRGB: '240,250,255',
        sunTint: 'rgba(235,248,255,0.26)',
        aoAlpha: 0.36,
        castAlpha: 0.22,
        ambientWash: 'rgba(210,238,255,0.06)',
      };
    case 'Lava':
      return {
        shadowRGB: '8,4,4',
        bounceRGB: '255,112,32',
        sunRGB: '255,195,125',
        sunTint: 'rgba(255,165,85,0.20)',
        aoAlpha: 0.56,
        castAlpha: 0.32,
        ambientWash: 'rgba(255,90,24,0.06)',
      };
    case 'Pântano':
      return {
        shadowRGB: '14,20,8',
        bounceRGB: '152,216,74',
        sunRGB: '226,250,182',
        sunTint: 'rgba(196,242,126,0.20)',
        aoAlpha: 0.5,
        castAlpha: 0.28,
        ambientWash: 'rgba(138,192,46,0.06)',
      };
    case 'Cristal':
      return {
        shadowRGB: '14,6,34',
        bounceRGB: '236,92,224',
        sunRGB: '236,246,255',
        sunTint: 'rgba(232,168,255,0.22)',
        aoAlpha: 0.48,
        castAlpha: 0.28,
        ambientWash: 'rgba(218,88,212,0.07)',
      };
    case 'Ruínas':
      return {
        shadowRGB: '46,36,16',
        bounceRGB: '238,196,98',
        sunRGB: '255,242,190',
        sunTint: 'rgba(255,228,148,0.24)',
        aoAlpha: 0.46,
        castAlpha: 0.26,
        ambientWash: 'rgba(235,192,88,0.06)',
      };
    case 'Abismo':
      return {
        shadowRGB: '2,10,24',
        bounceRGB: '34,211,238',
        sunRGB: '165,243,252',
        sunTint: 'rgba(34,211,238,0.22)',
        aoAlpha: 0.54,
        castAlpha: 0.30,
        ambientWash: 'rgba(6,182,212,0.07)',
      };
    case 'Sakura':
      return {
        shadowRGB: '72,28,44',
        bounceRGB: '244,114,182',
        sunRGB: '255,241,245',
        sunTint: 'rgba(253,164,175,0.24)',
        aoAlpha: 0.4,
        castAlpha: 0.22,
        ambientWash: 'rgba(251,182,206,0.06)',
      };
    case 'Cyber':
      return {
        shadowRGB: '4,6,20',
        bounceRGB: '0,245,212',
        sunRGB: '207,250,254',
        sunTint: 'rgba(0,245,212,0.22)',
        aoAlpha: 0.54,
        castAlpha: 0.32,
        ambientWash: 'rgba(244,63,142,0.06)',
      };
    case 'Nuvens':
      return {
        shadowRGB: '14,82,126',
        bounceRGB: '186,230,253',
        sunRGB: '255,251,235',
        sunTint: 'rgba(254,240,138,0.26)',
        aoAlpha: 0.34,
        castAlpha: 0.20,
        ambientWash: 'rgba(255,255,255,0.07)',
      };
    case 'Relógio':
      return {
        shadowRGB: '32,16,6',
        bounceRGB: '245,158,11',
        sunRGB: '254,243,199',
        sunTint: 'rgba(251,191,36,0.24)',
        aoAlpha: 0.5,
        castAlpha: 0.28,
        ambientWash: 'rgba(217,119,6,0.06)',
      };
    default: // Noturno
      return {
        shadowRGB: '5,10,24',
        bounceRGB: '88,162,245',
        sunRGB: '198,232,255',
        sunTint: 'rgba(176,222,255,0.20)',
        aoAlpha: 0.52,
        castAlpha: 0.30,
        ambientWash: 'rgba(56,148,225,0.07)',
      };
  }
}

function drawArena3DBase(
  ctx: CanvasRenderingContext2D,
  cen: ScenarioDef,
  m: BoardMetrics,
  agora: number,
): void {
  const {T, COLS, ROWS, ox, oy} = m;
  const LW = T * COLS;
  const LH = T * ROWS;
  const slabH = Math.max(11, Math.min(18, Math.round(T * 0.42)));
  const atmo = getBiomeAtmo(cen.nome);

  ctx.save();

  // Deep grounded ambient drop shadow under the entire 3D diorama island
  ctx.fillStyle = `rgba(${atmo.shadowRGB}, 0.26)`;
  retRedondo(ctx, ox - 3, oy + slabH + 5, LW + 12, LH + 4, 8);
  ctx.fill();
  ctx.fillStyle = `rgba(${atmo.shadowRGB}, 0.36)`;
  retRedondo(ctx, ox + 2, oy + slabH + 2, LW + 4, LH + 2, 6);
  ctx.fill();

  // Subtle side lip thickness (right edge shaded slightly)
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.moveTo(ox + LW, oy);
  ctx.lineTo(ox + LW + 4, oy + 4);
  ctx.lineTo(ox + LW + 4, oy + LH + slabH - 2);
  ctx.lineTo(ox + LW, oy + LH + slabH);
  ctx.closePath();
  ctx.fill();

  // Front extruded geological cliff slab
  const slabG = ctx.createLinearGradient(0, oy + LH, 0, oy + LH + slabH);
  if (cen.nome === 'Campo') {
    slabG.addColorStop(0, '#4f3822');
    slabG.addColorStop(0.32, '#6b4d2e');
    slabG.addColorStop(0.75, '#463322');
    slabG.addColorStop(1, '#291e14');
  } else if (cen.nome === 'Deserto') {
    slabG.addColorStop(0, '#b57b42');
    slabG.addColorStop(0.38, '#965d2d');
    slabG.addColorStop(0.72, '#73441e');
    slabG.addColorStop(1, '#4d2c12');
  } else if (cen.nome === 'Neve') {
    slabG.addColorStop(0, '#a6d2ea');
    slabG.addColorStop(0.35, '#6ca9ce');
    slabG.addColorStop(0.76, '#437aa1');
    slabG.addColorStop(1, '#265070');
  } else if (cen.nome === 'Lava') {
    slabG.addColorStop(0, '#3e3332');
    slabG.addColorStop(0.45, '#261d1e');
    slabG.addColorStop(1, '#120b0c');
  } else if (cen.nome === 'Pântano') {
    slabG.addColorStop(0, '#2c4f38');
    slabG.addColorStop(0.42, '#243022');
    slabG.addColorStop(1, '#111a12');
  } else if (cen.nome === 'Cristal') {
    slabG.addColorStop(0, '#3f2672');
    slabG.addColorStop(0.45, '#241447');
    slabG.addColorStop(1, '#100824');
  } else if (cen.nome === 'Ruínas') {
    slabG.addColorStop(0, '#8a7e56');
    slabG.addColorStop(0.45, '#615738');
    slabG.addColorStop(1, '#36301d');
  } else if (cen.nome === 'Abismo') {
    slabG.addColorStop(0, '#0c4a6e');
    slabG.addColorStop(0.45, '#082f49');
    slabG.addColorStop(1, '#021221');
  } else if (cen.nome === 'Sakura') {
    slabG.addColorStop(0, '#a87d6d');
    slabG.addColorStop(0.45, '#734b42');
    slabG.addColorStop(1, '#422223');
  } else if (cen.nome === 'Cyber') {
    slabG.addColorStop(0, '#1e293b');
    slabG.addColorStop(0.45, '#0f172a');
    slabG.addColorStop(1, '#020617');
  } else if (cen.nome === 'Nuvens') {
    slabG.addColorStop(0, '#e0f2fe');
    slabG.addColorStop(0.45, '#7dd3fc');
    slabG.addColorStop(1, '#0284c7');
  } else if (cen.nome === 'Relógio') {
    slabG.addColorStop(0, '#b45309');
    slabG.addColorStop(0.45, '#78350f');
    slabG.addColorStop(1, '#3b1806');
  } else {
    slabG.addColorStop(0, '#2a3363');
    slabG.addColorStop(0.45, '#1a2042');
    slabG.addColorStop(1, '#0e1126');
  }
  ctx.fillStyle = slabG;
  ctx.beginPath();
  ctx.moveTo(ox, oy + LH);
  ctx.lineTo(ox + LW, oy + LH);
  ctx.lineTo(ox + LW, oy + LH + slabH - 3);
  ctx.quadraticCurveTo(ox + LW, oy + LH + slabH, ox + LW - 4, oy + LH + slabH);
  ctx.lineTo(ox + 4, oy + LH + slabH);
  ctx.quadraticCurveTo(ox, oy + LH + slabH, ox, oy + LH + slabH - 3);
  ctx.closePath();
  ctx.fill();

  // Geological strata lines & micro texture on the front slab
  const rng = mulberry32(cen.nome.length * 997 + LW);
  if (cen.nome === 'Campo') {
    // Embedded pebbles & dangling turf edge
    for (let i = 0; i < 16; i++) {
      const px = ox + 12 + rng() * Math.max(10, LW - 24);
      const py = oy + LH + slabH * (0.4 + rng() * 0.42);
      ctx.fillStyle = 'rgba(130, 118, 98, 0.42)';
      ctx.beginPath();
      ctx.ellipse(px, py, 3 + rng() * 4, 1.8 + rng() * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3b6820';
    ctx.beginPath();
    ctx.moveTo(ox, oy + LH);
    const step = 10;
    for (let x = 0; x <= LW; x += step) {
      const hang = 2 + Math.sin(x * 0.14) * 1.6 + rng() * 1.4;
      ctx.lineTo(ox + x, oy + LH + hang);
    }
    ctx.lineTo(ox + LW, oy + LH);
    ctx.closePath();
    ctx.fill();
  } else if (cen.nome === 'Deserto') {
    ctx.strokeStyle = 'rgba(255, 224, 168, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ox + 2, oy + LH + slabH * 0.42);
    ctx.lineTo(ox + LW - 2, oy + LH + slabH * 0.48);
    ctx.moveTo(ox + 2, oy + LH + slabH * 0.72);
    ctx.lineTo(ox + LW - 2, oy + LH + slabH * 0.68);
    ctx.stroke();
    ctx.fillStyle = '#deb176';
    ctx.fillRect(ox, oy + LH, LW, 3);
  } else if (cen.nome === 'Neve') {
    // Crisp snow cornice overhanging glacial ice
    ctx.fillStyle = '#f4fbff';
    ctx.beginPath();
    ctx.moveTo(ox, oy + LH);
    for (let x = 0; x <= LW; x += 14) {
      const hang = 2.6 + Math.sin(x * 0.11) * 1.5;
      ctx.lineTo(ox + x, oy + LH + hang);
    }
    ctx.lineTo(ox + LW, oy + LH);
    ctx.closePath();
    ctx.fill();
    // Vertical icy refraction fissures
    ctx.strokeStyle = 'rgba(220, 246, 255, 0.34)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 14; i++) {
      const fx = ox + 16 + rng() * Math.max(10, LW - 32);
      ctx.beginPath();
      ctx.moveTo(fx, oy + LH + 3);
      ctx.lineTo(fx + (rng() - 0.5) * 4, oy + LH + slabH - 1);
      ctx.stroke();
    }
  } else if (cen.nome === 'Lava') {
    const pulse = 0.55 + Math.sin(agora / 320) * 0.3;
    ctx.strokeStyle = `rgba(255, 112, 24, ${pulse})`;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 8; i++) {
      const fx = ox + 20 + (i / 8) * (LW - 40) + rng() * 14;
      ctx.beginPath();
      ctx.moveTo(fx, oy + LH + 2);
      ctx.lineTo(fx - 4 + rng() * 8, oy + LH + slabH * 0.6);
      ctx.lineTo(fx + 5, oy + LH + slabH - 1);
      ctx.stroke();
    }
  } else if (cen.nome === 'Pântano') {
    // Hanging swamp moss & gnarled root tendrils
    ctx.fillStyle = '#296b45';
    ctx.beginPath();
    ctx.moveTo(ox, oy + LH);
    for (let x = 0; x <= LW; x += 12) {
      const hang = 2.4 + Math.sin(x * 0.16) * 2.2;
      ctx.lineTo(ox + x, oy + LH + hang);
    }
    ctx.lineTo(ox + LW, oy + LH);
    ctx.closePath();
    ctx.fill();
  } else if (cen.nome === 'Cristal') {
    ctx.strokeStyle = `rgba(216, 138, 255, ${0.38 + Math.sin(agora / 420) * 0.2})`;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 10; i++) {
      const fx = ox + 18 + rng() * Math.max(10, LW - 36);
      ctx.beginPath();
      ctx.moveTo(fx, oy + LH + 2);
      ctx.lineTo(fx + (rng() - 0.5) * 10, oy + LH + slabH - 2);
      ctx.stroke();
    }
  } else if (cen.nome === 'Ruínas') {
    // Carved ancient sandstone masonry blocks along cliff face
    ctx.strokeStyle = 'rgba(42, 34, 18, 0.45)';
    ctx.lineWidth = 1.2;
    for (let bx = 24; bx < LW; bx += 32) {
      ctx.beginPath();
      ctx.moveTo(ox + bx, oy + LH + 2);
      ctx.lineTo(ox + bx, oy + LH + slabH - 1);
      ctx.stroke();
    }
    ctx.fillStyle = '#5e9632';
    for (let bx = 14; bx < LW; bx += 46) {
      ctx.fillRect(ox + bx, oy + LH, 8, 3.5);
    }
  } else if (cen.nome === 'Cyber') {
    ctx.strokeStyle = `rgba(0, 245, 212, ${0.55 + Math.sin(agora / 260) * 0.25})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ox + 6, oy + LH + slabH * 0.5);
    ctx.lineTo(ox + LW - 6, oy + LH + slabH * 0.5);
    ctx.stroke();
  } else if (cen.nome === 'Relógio') {
    ctx.fillStyle = '#fbbf24';
    for (let rx = 18; rx < LW - 12; rx += 24) {
      ctx.beginPath();
      ctx.arc(ox + rx, oy + LH + slabH * 0.5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Glowing twilight / abyssal mineral veins
    ctx.strokeStyle = `rgba(116, 178, 255, ${0.28 + Math.sin(agora / 580) * 0.14})`;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 10; i++) {
      const fx = ox + 18 + rng() * Math.max(10, LW - 36);
      ctx.beginPath();
      ctx.moveTo(fx, oy + LH + 2);
      ctx.lineTo(fx + (rng() - 0.5) * 14, oy + LH + slabH - 2);
      ctx.stroke();
    }
  }

  // Soft bottom contact shadow along the lip seam
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(ox, oy + LH, LW, 2.2);

  // Subtle top-left sunlit inner bevel around the stage
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ox, oy + LH);
  ctx.lineTo(ox, oy);
  ctx.lineTo(ox + LW, oy);
  ctx.stroke();

  ctx.restore();
}

function drawGroundSeating(
  ctx: CanvasRenderingContext2D,
  cx: number,
  footY: number,
  rx: number,
  cenNome: string,
  seed: number,
  frontPass = false,
): void {
  const rng = mulberry32(seed);
  ctx.save();
  if (cenNome === 'Campo') {
    ctx.lineCap = 'round';
    const count = frontPass ? 5 : 4;
    for (let i = 0; i < count; i++) {
      const spread = (i / Math.max(1, count - 1) - 0.5) * rx * 1.55;
      const bx = cx + spread + (rng() - 0.5) * 3;
      const by = footY + (frontPass ? 1 + rng() * 2.5 : -2 - rng() * 1.5);
      const h = (frontPass ? 4.5 : 5.5) + rng() * 4;
      const lean = spread * 0.12 + (rng() - 0.5) * 3;
      ctx.strokeStyle = frontPass ? (rng() > 0.45 ? '#87c442' : '#5f9a2b') : '#3d691c';
      ctx.lineWidth = frontPass ? 1.5 : 1.7;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + lean * 0.35, by - h * 0.55, bx + lean, by - h);
      ctx.stroke();
    }
  } else if (cenNome === 'Deserto') {
    if (frontPass) {
      // Soft drifted sand collar hugging the lower front edge
      const g = ctx.createLinearGradient(cx, footY - 3, cx, footY + 5);
      g.addColorStop(0, 'rgba(242, 200, 134, 0.72)');
      g.addColorStop(1, 'rgba(186, 132, 70, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx + rx * 0.08, footY + 1.5, rx * 1.06, Math.max(2.5, rx * 0.24), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cenNome === 'Neve') {
    if (!frontPass) {
      // Pressed powder crater rim behind the base
      ctx.fillStyle = 'rgba(110, 152, 188, 0.32)';
      ctx.beginPath();
      ctx.ellipse(cx, footY + 1, rx * 1.15, Math.max(3, rx * 0.36), 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Crisp piled snow pillow tucked in front of base
      ctx.fillStyle = 'rgba(248, 253, 255, 0.86)';
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.25, footY + 1.2, rx * 0.56, Math.max(2, rx * 0.2), -0.1, 0, Math.PI * 2);
      ctx.ellipse(cx + rx * 0.3, footY + 1.6, rx * 0.48, Math.max(1.8, rx * 0.18), 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cenNome === 'Lava') {
    if (!frontPass) {
      // Subtle scorched ring + warm ember glow beneath object
      const g = ctx.createRadialGradient(cx, footY, rx * 0.2, cx, footY, rx * 1.25);
      g.addColorStop(0, 'rgba(255, 92, 20, 0.32)');
      g.addColorStop(0.6, 'rgba(40, 14, 10, 0.28)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, footY, rx * 1.25, Math.max(4, rx * 0.45), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cenNome === 'Noturno' && frontPass) {
    // Faint moonlit moss tufts
    ctx.fillStyle = 'rgba(64, 98, 168, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.42, footY + 1.5, rx * 0.3, Math.max(1.8, rx * 0.15), -0.15, 0, Math.PI * 2);
    ctx.ellipse(cx + rx * 0.36, footY + 1.8, rx * 0.28, Math.max(1.6, rx * 0.14), 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (cenNome === 'Pântano' && frontPass) {
    // Damp moss & reeds collar
    ctx.fillStyle = 'rgba(54, 134, 82, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.32, footY + 1.5, rx * 0.38, Math.max(1.8, rx * 0.16), -0.1, 0, Math.PI * 2);
    ctx.ellipse(cx + rx * 0.3, footY + 1.6, rx * 0.32, Math.max(1.6, rx * 0.14), 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else if (cenNome === 'Cristal' && frontPass) {
    // Faint luminescent crystal dust collar
    ctx.fillStyle = 'rgba(198, 148, 255, 0.44)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 1.2, rx * 0.72, Math.max(1.6, rx * 0.16), 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (cenNome === 'Ruínas' && frontPass) {
    // Warm sand-mortar & vine leaf edge
    ctx.fillStyle = 'rgba(104, 156, 54, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.35, footY + 1.6, rx * 0.32, Math.max(1.6, rx * 0.14), -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function desenharMaca(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pulso: number,
  tipo: AppleKind,
  data: RenderPayload,
  shadowOnly = false,
): void {
  const {metrics, agora, cenarioAtual, cobra} = data;
  const {T, ox, oy} = metrics;
  const cenNome = CENARIOS[cenarioAtual].nome;
  const atmo = getBiomeAtmo(cenNome);

  const bob = Math.sin(agora / 380 + cx * 0.05) * T * 0.025;
  const r = T * 0.39 * pulso;
  const footY = cy + T * 0.32;
  const liftY = cy - T * 0.04 + bob;
  const seed = Math.round(cx * 3 + cy * 7);

  let perto = false;
  if (tipo === 'falsa' && cobra && cobra.length > 0) {
    const cabX = ox + cobra[0].x * T + T / 2;
    const cabY = oy + cobra[0].y * T + T / 2;
    const detectRange = data.upgrades?.detector ? 4.5 : 2.5;
    perto = Math.hypot(cx - cabX, cy - cabY) < T * detectRange;
  }

  // Pass 1: Grounded contact shadow, directional sun shadow, and rear ground seating
  if (shadowOnly) {
    ctx.save();
    const bobScale = 1 - bob / (T * 0.45);
    // Wide directional cast shadow matching unified sun vector (+x, +y)
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.castAlpha})`;
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.42, footY + r * 0.08, r * 1.18 * bobScale, r * 0.40 * bobScale, 0.14, 0, Math.PI * 2);
    ctx.fill();
    // Tight dark ambient occlusion directly under the apple foot
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.aoAlpha})`;
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.08, footY, r * 0.72 * bobScale, r * 0.27 * bobScale, 0.04, 0, Math.PI * 2);
    ctx.fill();
    drawGroundSeating(ctx, cx, footY, r * 0.9, cenNome, seed, false);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(cx, liftY);

  let cor1: string, corMid: string, cor2: string, corFolha: string, corCaule: string;
  if (tipo === 'falsa' && perto) {
    cor1 = '#2d0c2d';
    corMid = '#612261';
    cor2 = '#9b489b';
    corFolha = '#5a4a2a';
    corCaule = '#3a2a1a';
  } else if (tipo === 'verde') {
    cor1 = '#194f1e';
    corMid = '#3b9640';
    cor2 = '#86e089';
    corFolha = '#1b5e20';
    corCaule = '#442b23';
  } else if (tipo === 'dourada') {
    cor1 = '#9c5200';
    corMid = '#f59e0b';
    cor2 = '#fff5b8';
    corFolha = '#ffd54f';
    corCaule = '#8c3f00';
  } else {
    cor1 = '#781010';
    corMid = '#c92626';
    cor2 = '#ff7266';
    corFolha = '#46a84a';
    corCaule = '#4d3328';
  }

  if (tipo === 'falsa' && perto) {
    const glow = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.65);
    glow.addColorStop(0, 'rgba(100, 255, 100, 0)');
    glow.addColorStop(0.5, `rgba(100, 255, 100, ${0.32 + Math.sin(agora / 100) * 0.2})`);
    glow.addColorStop(1, 'rgba(100, 255, 100, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(Math.sin(agora / 30) * 1.8, 0);
  }

  // Sculpted 3D apple silhouette: fuller upper shoulders, tapered base, dimpled top valley
  const traceApple = () => {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.72);
    ctx.bezierCurveTo(r * 0.56, -r * 1.08, r * 1.18, -r * 0.56, r * 1.02, r * 0.16);
    ctx.bezierCurveTo(r * 0.88, r * 0.78, r * 0.34, r * 1.04, 0, r * 0.88);
    ctx.bezierCurveTo(-r * 0.34, r * 1.04, -r * 0.88, r * 0.78, -r * 1.02, r * 0.16);
    ctx.bezierCurveTo(-r * 1.18, -r * 0.56, -r * 0.56, -r * 1.08, 0, -r * 0.72);
    ctx.closePath();
  };

  // Base 3D spherical lighting gradient (top-left sunlight)
  const grad = ctx.createRadialGradient(-r * 0.36, -r * 0.38, r * 0.08, r * 0.1, r * 0.1, r * 1.24);
  grad.addColorStop(0, cor2);
  grad.addColorStop(0.56, corMid);
  grad.addColorStop(1, cor1);
  ctx.fillStyle = grad;
  traceApple();
  ctx.fill();

  // Clip interior for physical biome bounce light, dimple shadow, speckles & atmosphere glaze
  ctx.save();
  traceApple();
  ctx.clip();

  // Upward biome ground bounce light reflecting onto the apple's lower belly!
  const bounceG = ctx.createRadialGradient(0, r * 0.96, r * 0.12, 0, r * 0.78, r * 1.05);
  bounceG.addColorStop(0, `rgba(${atmo.bounceRGB}, ${cenNome === 'Lava' ? 0.52 : 0.36})`);
  bounceG.addColorStop(1, `rgba(${atmo.bounceRGB}, 0)`);
  ctx.fillStyle = bounceG;
  ctx.fillRect(-r * 1.3, -r * 0.2, r * 2.6, r * 1.4);

  // Subtle ambient atmospheric color glaze matching the terrain air
  ctx.fillStyle = atmo.ambientWash;
  ctx.fillRect(-r * 1.3, -r * 1.2, r * 2.6, r * 2.4);

  // Sunken top stem dimple shadow
  const dimpleG = ctx.createRadialGradient(0, -r * 0.68, 1, 0, -r * 0.64, r * 0.44);
  dimpleG.addColorStop(0, 'rgba(0,0,0,0.48)');
  dimpleG.addColorStop(0.65, 'rgba(0,0,0,0.14)');
  dimpleG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = dimpleG;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.62, r * 0.46, r * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle sunlit sheen & crisp specular highlight window
  ctx.fillStyle = `rgba(${atmo.sunRGB}, 0.66)`;
  ctx.beginPath();
  ctx.ellipse(-r * 0.38, -r * 0.32, r * 0.26, r * 0.14, -0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(${atmo.sunRGB}, 0.34)`;
  ctx.beginPath();
  ctx.arc(-r * 0.18, -r * 0.12, r * 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Natural tiny skin speckles
  if (!(tipo === 'falsa' && perto) && tipo !== 'dourada') {
    ctx.fillStyle = 'rgba(255,245,230,0.42)';
    ctx.beginPath();
    ctx.arc(r * 0.32, r * 0.08, r * 0.048, 0, Math.PI * 2);
    ctx.arc(-r * 0.24, r * 0.34, r * 0.04, 0, Math.PI * 2);
    ctx.arc(r * 0.4, -r * 0.2, r * 0.032, 0, Math.PI * 2);
    ctx.arc(r * 0.08, r * 0.45, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Crisp subtle edge rim to separate silhouette without feeling outlined/cartoonish
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1;
  traceApple();
  ctx.stroke();

  // 3D woody stem curving out of the recessed valley
  ctx.strokeStyle = corCaule;
  ctx.lineWidth = Math.max(2.2, r * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.66);
  ctx.quadraticCurveTo(r * 0.12, -r * 1.12, r * 0.08, -r * 1.24);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,185,0.28)';
  ctx.lineWidth = Math.max(0.8, r * 0.05);
  ctx.beginPath();
  ctx.moveTo(-r * 0.03, -r * 0.7);
  ctx.quadraticCurveTo(r * 0.07, -r * 1.08, r * 0.05, -r * 1.2);
  ctx.stroke();

  // Leaf casting tiny hint of shadow onto the crown shoulder
  ctx.save();
  if (tipo === 'falsa' && perto) {
    ctx.translate(-r * 0.06, -r * 0.85);
    ctx.rotate(-1.4);
    ctx.fillStyle = corFolha;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.28, r * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.translate(r * 0.14, -r * 0.92);
    ctx.rotate(-0.42 + Math.sin(agora / 320) * 0.08);
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(1.2, 2.6, r * 0.36, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    const lg = ctx.createLinearGradient(-r * 0.36, -r * 0.14, r * 0.36, r * 0.14);
    lg.addColorStop(0, '#8fe372');
    lg.addColorStop(0.55, corFolha);
    lg.addColorStop(1, '#1e5222');
    ctx.fillStyle = tipo === 'dourada' ? '#ffe066' : lg;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.39, r * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, 0);
    ctx.lineTo(r * 0.28, 0);
    ctx.stroke();
  }
  ctx.restore();

  if (tipo === 'falsa' && perto) {
    const pTox = 0.9 + Math.sin(agora / 100) * 0.25;
    const alpha = 0.65 + Math.sin(agora / 150) * 0.3;
    for (let i = 0; i < 4; i++) {
      const bx = Math.cos(agora / 200 + i * 1.5) * r * 1.04;
      const by = Math.sin(agora / 200 + i * 1.5) * r * 1.02 - r * 0.1;
      ctx.fillStyle = `rgba(150,255,150,${alpha * 0.65})`;
      ctx.beginPath();
      ctx.arc(bx, by, r * 0.11 * pTox, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = `rgba(220, 255, 220, ${alpha})`;
    ctx.font = `bold ${Math.max(11, r * 1.25 * pTox)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('☠', 0, r * 0.1);
  } else if (tipo === 'verde') {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = `bold ${Math.max(12, r * 1.25)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('−', 0, r * 0.08);
  } else if (tipo === 'dourada') {
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.max(12, r * 1.15)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 0, r * 0.08);
  }

  ctx.restore();

  // Foreground grass/sand/snow collar tucking the bottom base physically inside the terrain
  drawGroundSeating(ctx, cx, footY, r * 0.85, cenNome, seed, true);
}

function drawRockColors(nome: string): {topLight: string; topMid: string; topDark: string; wallLight: string; wallMid: string; wallDark: string} {
  if (nome === 'Campo') {
    return {topLight: '#c4bcb0', topMid: '#948b7e', topDark: '#696156', wallLight: '#766d62', wallMid: '#554e45', wallDark: '#352f29'};
  }
  if (nome === 'Deserto') {
    return {topLight: '#f5d7ab', topMid: '#d49d64', topDark: '#a6703c', wallLight: '#b37942', wallMid: '#8a582c', wallDark: '#593617'};
  }
  if (nome === 'Neve') {
    return {topLight: '#d8e6ee', topMid: '#9db2c0', topDark: '#687d8c', wallLight: '#758c9c', wallMid: '#506575', wallDark: '#2f3f4b'};
  }
  if (nome === 'Lava') {
    return {topLight: '#766865', topMid: '#4c403e', topDark: '#2c2323', wallLight: '#3d3131', wallMid: '#241b1c', wallDark: '#120d0e'};
  }
  if (nome === 'Pântano') {
    return {topLight: '#7f9c82', topMid: '#4d6652', topDark: '#2d3f32', wallLight: '#3f5444', wallMid: '#29382d', wallDark: '#162019'};
  }
  if (nome === 'Cristal') {
    return {topLight: '#a68ce0', topMid: '#684ea6', topDark: '#3d286e', wallLight: '#543c8c', wallMid: '#362361', wallDark: '#1b1038'};
  }
  if (nome === 'Ruínas') {
    return {topLight: '#d8cb9a', topMid: '#a3976c', topDark: '#6e6545', wallLight: '#887c56', wallMid: '#61583c', wallDark: '#3a3422'};
  }
  if (nome === 'Abismo') {
    return {topLight: '#38bdf8', topMid: '#0369a1', topDark: '#0c4a6e', wallLight: '#0284c7', wallMid: '#075985', wallDark: '#042f4e'};
  }
  if (nome === 'Sakura') {
    return {topLight: '#f5e1d8', topMid: '#b08b82', topDark: '#7a5751', wallLight: '#8c655e', wallMid: '#63433f', wallDark: '#3d2424'};
  }
  if (nome === 'Cyber') {
    return {topLight: '#38bdf8', topMid: '#1e293b', topDark: '#0f172a', wallLight: '#334155', wallMid: '#1e293b', wallDark: '#090d1f'};
  }
  if (nome === 'Nuvens') {
    return {topLight: '#ffffff', topMid: '#bae6fd', topDark: '#7dd3fc', wallLight: '#93c5fd', wallMid: '#60a5fa', wallDark: '#2563eb'};
  }
  if (nome === 'Relógio') {
    return {topLight: '#fbbf24', topMid: '#b45309', topDark: '#78350f', wallLight: '#92400e', wallMid: '#78350f', wallDark: '#451a03'};
  }
  return {topLight: '#8a96cc', topMid: '#586496', topDark: '#333b66', wallLight: '#434d7d', wallMid: '#2a3258', wallDark: '#151a33'};
}

function desenharParede(
  ctx: CanvasRenderingContext2D,
  p: WallCell,
  cen: ScenarioDef,
  m: BoardMetrics,
  agora: number,
  pass: 'shadow' | 'full' | 'crown' = 'full',
): void {
  const {T, ox, oy} = m;
  const cx = ox + p.x * T + T / 2;
  const cy = oy + p.y * T + T / 2;
  const atmo = getBiomeAtmo(cen.nome);

  if (p.fogo || p.estilo === 'fogo') {
    if (pass === 'shadow' || pass === 'crown') return;
    const r = T * 0.44 + Math.sin(agora / 80 + p.x) * 2.4;
    const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.15);
    gr.addColorStop(0, 'rgba(255,248,170,.96)');
    gr.addColorStop(0.42, 'rgba(255,115,24,.86)');
    gr.addColorStop(1, 'rgba(255,45,10,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
    ctx.fill();
    // Crackling flame tongue
    ctx.fillStyle = 'rgba(255,240,120,0.85)';
    ctx.beginPath();
    ctx.moveTo(cx - T * 0.18, cy + T * 0.16);
    ctx.quadraticCurveTo(cx + Math.sin(agora / 90 + p.x) * 4, cy - T * 0.34, cx + T * 0.18, cy + T * 0.16);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (p.estilo === 'raiz') {
    if (pass === 'crown') return;
    const footR = cy + T * 0.3;
    if (pass === 'shadow') {
      ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.castAlpha * 1.1})`;
      ctx.beginPath();
      ctx.ellipse(cx + 3, footR + 2, T * 0.46, T * 0.2, 0.12, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.translate(cx, cy + T * 0.04);
    // Cracked soil mound
    ctx.fillStyle = '#4e3522';
    ctx.beginPath();
    ctx.ellipse(0, T * 0.24, T * 0.44, T * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    // Three twisted rising oak roots with bark texture
    [-1, 0, 1].forEach((k) => {
      const rx = k * T * 0.18;
      const h = k === 0 ? T * 0.42 : T * 0.32;
      const sway = Math.sin(agora / 480 + p.x + k) * 1.4;
      const rg = ctx.createLinearGradient(rx - 5, 0, rx + 5, 0);
      rg.addColorStop(0, '#442b16');
      rg.addColorStop(0.45, '#7c5330');
      rg.addColorStop(1, '#321f10');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(rx - T * 0.12, T * 0.25);
      ctx.quadraticCurveTo(rx - T * 0.08 + sway, -h * 0.4, rx + k * 4 + sway, -h);
      ctx.quadraticCurveTo(rx + T * 0.12 + sway, -h * 0.3, rx + T * 0.12, T * 0.25);
      ctx.closePath();
      ctx.fill();
      // Sprouting bright moss leaf
      ctx.fillStyle = k === 0 ? '#80e052' : '#58b83a';
      ctx.beginPath();
      ctx.ellipse(rx + k * 4 + sway, -h - 1, 4.5, 2.6, k * 0.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    return;
  }

  if (p.estilo === 'gelo') {
    if (pass === 'crown') return;
    const footI = cy + T * 0.32;
    if (pass === 'shadow') {
      ctx.fillStyle = 'rgba(48, 108, 158, 0.34)';
      ctx.beginPath();
      ctx.ellipse(cx + 4, footI + 2, T * 0.46, T * 0.2, 0.1, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.translate(cx, cy + T * 0.06);
    // Sharp faceted translucent ice spike cluster
    const shards: [number, number, number][] = [
      [-T * 0.18, T * 0.34, -0.24],
      [T * 0.18, T * 0.3, 0.26],
      [0, T * 0.52, 0.02],
    ];
    shards.forEach(([sx, sh, rot]) => {
      ctx.save();
      ctx.translate(sx, T * 0.22);
      ctx.rotate(rot);
      const ig = ctx.createLinearGradient(-T * 0.14, 0, T * 0.14, -sh);
      ig.addColorStop(0, 'rgba(66, 162, 224, 0.92)');
      ig.addColorStop(0.55, 'rgba(164, 232, 255, 0.95)');
      ig.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.moveTo(-T * 0.13, 0);
      ctx.lineTo(0, -sh);
      ctx.lineTo(T * 0.13, 0);
      ctx.lineTo(0, T * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
    return;
  }

  if (p.estilo === 'veneno') {
    if (pass === 'shadow' || pass === 'crown') return;
    // Bubbling toxic bioluminescent swamp spore pool + thorns
    const pulse = 1 + Math.sin(agora / 160 + p.x) * 0.08;
    const gr = ctx.createRadialGradient(cx, cy, 1, cx, cy, T * 0.5 * pulse);
    gr.addColorStop(0, 'rgba(182, 255, 112, 0.96)');
    gr.addColorStop(0.5, 'rgba(38, 198, 112, 0.85)');
    gr.addColorStop(1, 'rgba(12, 72, 42, 0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.ellipse(cx, cy + T * 0.08, T * 0.48 * pulse, T * 0.34 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let b = 0; b < 3; b++) {
      const phase = ((agora / 460 + b * 0.33 + p.x) % 1);
      ctx.fillStyle = `rgba(218, 255, 168, ${(1 - phase) * 0.9})`;
      ctx.beginPath();
      ctx.arc(cx + (b - 1) * T * 0.16, cy + T * 0.08 - phase * T * 0.28, 2.2 + (1 - phase) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (p.estilo === 'cristal') {
    if (pass === 'crown') return;
    const footC = cy + T * 0.32;
    if (pass === 'shadow') {
      ctx.fillStyle = 'rgba(116, 48, 224, 0.35)';
      ctx.beginPath();
      ctx.ellipse(cx + 4, footC + 2, T * 0.46, T * 0.2, 0.1, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.translate(cx, cy + T * 0.06);
    const shards: [number, number, number, boolean][] = [
      [-T * 0.16, T * 0.34, -0.25, false],
      [T * 0.18, T * 0.32, 0.26, true],
      [0, T * 0.54, 0.02, false],
    ];
    shards.forEach(([sx, sh, rot, cyan]) => {
      ctx.save();
      ctx.translate(sx, T * 0.22);
      ctx.rotate(rot);
      const ig = ctx.createLinearGradient(-T * 0.14, 0, T * 0.14, -sh);
      ig.addColorStop(0, cyan ? '#2563eb' : '#6b21a8');
      ig.addColorStop(0.55, cyan ? '#67e8f9' : '#d8b4fe');
      ig.addColorStop(1, '#ffffff');
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.moveTo(-T * 0.13, 0);
      ctx.lineTo(0, -sh);
      ctx.lineTo(T * 0.13, 0);
      ctx.lineTo(0, T * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
    return;
  }

  if (p.estilo === 'solar') {
    if (pass === 'crown') return;
    const footS = cy + T * 0.32;
    if (pass === 'shadow') {
      ctx.fillStyle = 'rgba(92, 62, 12, 0.42)';
      ctx.beginPath();
      ctx.ellipse(cx + 4, footS + 2, T * 0.46, T * 0.2, 0.1, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.translate(cx, cy + T * 0.08);
    // Carved obsidian-gold solar obelisk pillar
    const obG = ctx.createLinearGradient(-T * 0.18, -T * 0.44, T * 0.18, T * 0.24);
    obG.addColorStop(0, '#ffe082');
    obG.addColorStop(0.5, '#d97706');
    obG.addColorStop(1, '#451a03');
    ctx.fillStyle = obG;
    ctx.beginPath();
    ctx.moveTo(0, -T * 0.46);
    ctx.lineTo(T * 0.18, -T * 0.14);
    ctx.lineTo(T * 0.24, T * 0.24);
    ctx.lineTo(-T * 0.24, T * 0.24);
    ctx.lineTo(-T * 0.18, -T * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Blazing hovering golden solar orb above tip
    ctx.fillStyle = '#fff59d';
    ctx.beginPath();
    ctx.arc(0, -T * 0.52, 3.2 + Math.sin(agora / 160 + p.x) * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (p.estilo === 'coral') {
    if (pass === 'shadow' || pass === 'crown') return;
    const pulse = 0.8 + Math.sin(agora / 220 + p.x) * 0.16;
    ctx.fillStyle = '#0891b2';
    ctx.beginPath();
    ctx.arc(cx - T * 0.16, cy - T * 0.04, T * 0.22 * pulse, 0, Math.PI * 2);
    ctx.arc(cx + T * 0.14, cy + T * 0.04, T * 0.2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(cx, cy - T * 0.14, T * 0.18 * pulse, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (p.estilo === 'bambu') {
    if (pass === 'shadow' || pass === 'crown') return;
    ctx.fillStyle = '#f472b6';
    retRedondo(ctx, cx - T * 0.12, cy - T * 0.36, T * 0.24, T * 0.68, 3);
    ctx.fill();
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.ellipse(cx + T * 0.16, cy - T * 0.22, T * 0.16, T * 0.08, -0.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (p.estilo === 'neon') {
    if (pass === 'shadow' || pass === 'crown') return;
    const gl = 0.7 + Math.sin(agora / 140 + p.x) * 0.28;
    ctx.fillStyle = `rgba(15, 23, 42, 0.92)`;
    ctx.strokeStyle = `rgba(0, 245, 212, ${gl})`;
    ctx.lineWidth = 2;
    retRedondo(ctx, cx - T * 0.32, cy - T * 0.32, T * 0.64, T * 0.64, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(244, 63, 142, ${gl})`;
    ctx.fillRect(cx - T * 0.12, cy - T * 0.12, T * 0.24, T * 0.24);
    return;
  }

  if (p.estilo === 'nuvem') {
    if (pass === 'shadow' || pass === 'crown') return;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - T * 0.14, cy + T * 0.04, T * 0.24, 0, Math.PI * 2);
    ctx.arc(cx + T * 0.14, cy + T * 0.04, T * 0.24, 0, Math.PI * 2);
    ctx.arc(cx, cy - T * 0.12, T * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 3, cy - T * 0.22);
    ctx.lineTo(cx - 4, cy);
    ctx.lineTo(cx + 2, cy);
    ctx.lineTo(cx - 3, cy + T * 0.24);
    ctx.stroke();
    return;
  }

  if (p.estilo === 'ferro') {
    if (pass === 'shadow' || pass === 'crown') return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(agora / 900 + p.x);
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, T * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(0, 0, T * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const seed = p.x * 919 + p.y * 2371 + 17;
  const rad = T * 0.48;
  const extrudeH = T * 0.34;
  const footY = cy + T * 0.34;
  const topY = cy - extrudeH * 0.46;
  const cols = drawRockColors(cen.nome);

  if (pass === 'shadow') {
    ctx.save();
    // Wide directional cast shadow stretching down-right across the terrain
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.castAlpha * 1.15})`;
    ctx.beginPath();
    ctx.ellipse(cx + rad * 0.48, footY + rad * 0.04, rad * 1.32, rad * 0.56, 0.18, 0, Math.PI * 2);
    ctx.fill();
    // Tight ambient occlusion directly beneath the rock skirt
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.aoAlpha})`;
    ctx.beginPath();
    ctx.ellipse(cx + rad * 0.06, footY - 1, rad * 1.02, rad * 0.42, 0.04, 0, Math.PI * 2);
    ctx.fill();
    drawGroundSeating(ctx, cx, footY, rad * 0.96, cen.nome, seed, false);
    ctx.restore();
    return;
  }

  // Build deterministic faceted boulder footprint
  const rng = mulberry32(seed);
  const sides = 7;
  const basePts: Vec2[] = [];
  const topPts: Vec2[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + 0.25;
    const wob = 0.88 + rng() * 0.24;
    const bx = Math.cos(a) * rad * wob;
    const by = Math.sin(a) * rad * 0.58 * wob;
    basePts.push({x: cx + bx, y: footY - rad * 0.16 + by});
    topPts.push({x: cx + bx * 0.78 - rad * 0.04, y: topY + by * 0.82});
  }

  // If drawing the upper crown occlusion pass, clip tightly to the top crest above the rock base midline
  ctx.save();
  if (pass === 'crown') {
    ctx.beginPath();
    ctx.rect(cx - rad * 1.4, topY - rad * 1.3, rad * 2.8, footY - (topY - rad * 1.3) - T * 0.24);
    ctx.clip();
  }

  if (pass === 'full') {
    // 1. Extruded 3D vertical front cliff walls connecting bottom footprint to upper plateau
    for (let i = 0; i < sides; i++) {
      const n = (i + 1) % sides;
      const b0 = basePts[i];
      const b1 = basePts[n];
      const t0 = topPts[i];
      const t1 = topPts[n];
      // Render only front-facing facets (winding pointing down on screen)
      if ((b0.y + b1.y) / 2 >= footY - rad * 0.26) {
        const normalX = (b1.x - b0.x);
        const sideG = ctx.createLinearGradient(t0.x, t0.y, b1.x, b1.y);
        const shade = normalX < 0 ? cols.wallDark : i % 2 === 0 ? cols.wallMid : cols.wallLight;
        sideG.addColorStop(0, shade);
        sideG.addColorStop(1, cols.wallDark);
        ctx.fillStyle = sideG;
        ctx.beginPath();
        ctx.moveTo(t0.x, t0.y);
        ctx.lineTo(t1.x, t1.y);
        ctx.lineTo(b1.x, b1.y);
        ctx.lineTo(b0.x, b0.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    // Subtle upward biome bounce light right along the lower skirt of the rock
    const bGlow = ctx.createLinearGradient(cx, footY, cx, footY - extrudeH * 0.55);
    bGlow.addColorStop(0, `rgba(${atmo.bounceRGB}, ${cen.nome === 'Lava' ? 0.34 : 0.24})`);
    bGlow.addColorStop(1, `rgba(${atmo.bounceRGB}, 0)`);
    ctx.fillStyle = bGlow;
    ctx.beginPath();
    ctx.ellipse(cx, footY - rad * 0.08, rad * 0.92, rad * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Raised sunlit upper rock plateau (top face)
  ctx.beginPath();
  topPts.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();

  const topG = ctx.createRadialGradient(
    cx - rad * 0.32,
    topY - rad * 0.22,
    rad * 0.06,
    cx + rad * 0.1,
    topY + rad * 0.1,
    rad * 0.98,
  );
  topG.addColorStop(0, cols.topLight);
  topG.addColorStop(0.55, cols.topMid);
  topG.addColorStop(1, cols.topDark);
  ctx.fillStyle = topG;
  ctx.fill();

  // Sharp sunlit bevel ridge along top-left crest
  ctx.strokeStyle = `rgba(${atmo.sunRGB}, 0.35)`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(topPts[3].x, topPts[3].y);
  ctx.lineTo(topPts[4].x, topPts[4].y);
  ctx.lineTo(topPts[5].x, topPts[5].y);
  ctx.lineTo(topPts[6].x, topPts[6].y);
  ctx.stroke();

  // Internal ridge line / fracture on the top plane
  ctx.strokeStyle = cen.nome === 'Lava' ? `rgba(255,112,24,${0.7 + Math.sin(agora / 220 + p.x) * 0.28})` : 'rgba(0,0,0,0.28)';
  ctx.lineWidth = cen.nome === 'Lava' ? 1.8 : 1;
  ctx.beginPath();
  ctx.moveTo(cx - rad * 0.38, topY - rad * 0.06);
  ctx.lineTo(cx - rad * 0.02, topY + rad * 0.08);
  ctx.lineTo(cx + rad * 0.36, topY - rad * 0.12);
  ctx.stroke();

  // Biome-specific 3D surface topper resting naturally on top of the plateau
  if (cen.nome === 'Campo') {
    const mossG = ctx.createRadialGradient(cx - rad * 0.24, topY - rad * 0.16, 1, cx - rad * 0.12, topY - rad * 0.08, rad * 0.56);
    mossG.addColorStop(0, '#8ad048');
    mossG.addColorStop(0.65, '#4c8c26');
    mossG.addColorStop(1, '#2b5916');
    ctx.fillStyle = mossG;
    ctx.beginPath();
    ctx.ellipse(cx - rad * 0.18, topY - rad * 0.1, rad * 0.44, rad * 0.24, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + rad * 0.22, topY + rad * 0.08, rad * 0.24, rad * 0.14, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (cen.nome === 'Deserto') {
    ctx.strokeStyle = 'rgba(255, 224, 174, 0.46)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx - rad * 0.52, topY - rad * 0.06);
    ctx.quadraticCurveTo(cx, topY + rad * 0.08, cx + rad * 0.48, topY - rad * 0.1);
    ctx.stroke();
    // Drifted golden sand cap
    ctx.fillStyle = 'rgba(244, 212, 152, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - rad * 0.12, topY - rad * 0.18, rad * 0.42, rad * 0.18, -0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (cen.nome === 'Neve') {
    // Thick pillowy snow cornice overhanging the boulder top
    const snowG = ctx.createLinearGradient(cx, topY - rad * 0.45, cx, topY + rad * 0.2);
    snowG.addColorStop(0, '#ffffff');
    snowG.addColorStop(0.7, '#ddf1fb');
    snowG.addColorStop(1, '#a7cfe8');
    ctx.fillStyle = snowG;
    ctx.beginPath();
    ctx.ellipse(cx - rad * 0.04, topY - rad * 0.08, rad * 0.68, rad * 0.34, -0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (cen.nome === 'Lava') {
    const brilho = 0.65 + Math.sin(agora / 240 + p.x * 3) * 0.32;
    ctx.fillStyle = `rgba(255, 165, 52, ${brilho})`;
    ctx.beginPath();
    ctx.arc(cx - rad * 0.16, topY + rad * 0.02, 2.2, 0, Math.PI * 2);
    ctx.arc(cx + rad * 0.22, topY - rad * 0.05, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (cen.nome === 'Noturno') {
    // Protruding translucent twilight quartz spire casting soft cyan aura
    const brilho = 0.62 + Math.sin(agora / 420 + p.x) * 0.3;
    const cg = ctx.createRadialGradient(cx, topY - rad * 0.16, 1, cx, topY - rad * 0.16, rad * 0.56);
    cg.addColorStop(0, `rgba(130, 200, 255, ${brilho * 0.5})`);
    cg.addColorStop(1, 'rgba(100, 150, 255, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, topY - rad * 0.16, rad * 0.56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(190, 222, 255, ${brilho})`;
    ctx.beginPath();
    ctx.moveTo(cx - rad * 0.2, topY + rad * 0.02);
    ctx.lineTo(cx - rad * 0.04, topY - rad * 0.42);
    ctx.lineTo(cx + rad * 0.15, topY);
    ctx.lineTo(cx - rad * 0.03, topY + rad * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  } else if (cen.nome === 'Pântano') {
    // Glowing swamp moss & lime-spore fungus perched on rock
    ctx.fillStyle = '#387e4c';
    ctx.beginPath();
    ctx.ellipse(cx - rad * 0.15, topY - rad * 0.08, rad * 0.46, rad * 0.24, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#86ff92';
    ctx.beginPath();
    ctx.arc(cx + rad * 0.16, topY - rad * 0.1, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (cen.nome === 'Cristal') {
    // Shimmering magenta crystal shard protruding out of cavern rock
    ctx.fillStyle = 'rgba(224, 152, 255, 0.92)';
    ctx.beginPath();
    ctx.moveTo(cx - rad * 0.16, topY + rad * 0.04);
    ctx.lineTo(cx, topY - rad * 0.38);
    ctx.lineTo(cx + rad * 0.18, topY + rad * 0.04);
    ctx.closePath();
    ctx.fill();
  } else if (cen.nome === 'Ruínas') {
    // Carved golden temple glyph etched on stone & creeping green leaf
    ctx.strokeStyle = 'rgba(244, 198, 72, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, topY - rad * 0.04, rad * 0.28, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();

  if (pass === 'full') {
    drawGroundSeating(ctx, cx, footY, rad * 0.96, cen.nome, seed, true);
  }
}

function desenharCobra(ctx: CanvasRenderingContext2D, data: RenderPayload, shadowOnly = false): void {
  const {
    cobra,
    cobraAnt,
    progresso,
    metrics,
    agora,
    skinDef: S,
    dir,
    escudo,
    invencivelTicks,
    flashCabeca,
    piscar,
    expressaoOlhos,
    chefe,
    comida,
    cenarioAtual,
  } = data;
  if (!cobra || cobra.length === 0) return;
  const {T, COLS, ROWS, ox, oy} = metrics;
  const cenNome = CENARIOS[cenarioAtual].nome;
  const atmo = getBiomeAtmo(cenNome);

  const pontoBase = (i: number): Vec2 => {
    const rawA = cobraAnt[i] || cobra[i];
    const b = cobra[i];
    const a = Math.abs(b.x - rawA.x) > 2 || Math.abs(b.y - rawA.y) > 2 ? b : rawA;
    const t = Math.min(1, progresso);
    const e = t * t * (3 - 2 * t);
    return {
      x: ox + (a.x + (b.x - a.x) * e) * T + T / 2,
      y: oy + (a.y + (b.y - a.y) * e) * T + T / 2,
    };
  };

  const basePts = cobra.map((_, i) => pontoBase(i));
  const n = basePts.length;
  const LW = T * COLS;
  const LH = T * ROWS;
  const waterDepths = basePts.map((p) => sampleWaterDepth(cenNome, p.x - ox, p.y - oy, LW, LH, T));
  const respira = 1 + Math.sin(agora / 600) * 0.014;
  const larg = (i: number) => T * (0.86 - 0.42 * Math.pow(i / Math.max(1, n - 1), 1.38)) * (i === 0 ? 1.07 : 1) * respira;

  // Natural 3D height elevation: tail rests snugly on the turf, body lifts slightly, cobra head glides slightly higher!
  // When crossing water, the body gently sinks into the waterline while the head stays buoyantly raised above it.
  const liftAt = (i: number) => {
    const tailFactor = 1 - i / Math.max(1, n - 1);
    const headRaise = i === 0 ? T * 0.065 : i === 1 ? T * 0.032 : 0;
    const wd = waterDepths[i] || 0;
    const submergeDip = (i === 0 ? T * 0.02 : i === 1 ? T * 0.065 : T * 0.115) * wd;
    return T * (0.04 + tailFactor * 0.085) + headRaise - submergeDip;
  };
  const pts = basePts.map((p, i) => ({x: p.x, y: p.y - liftAt(i)}));

  const tracePathSafe = (arr: Vec2[], dx = 0, dy = 0) => {
    ctx.beginPath();
    ctx.moveTo(arr[0].x + dx, arr[0].y + dy);
    for (let i = 1; i < n - 1; i++) {
      const jumpPrev = Math.abs(arr[i].x - arr[i - 1].x) > T * 2.5 || Math.abs(arr[i].y - arr[i - 1].y) > T * 2.5;
      const jumpNext = Math.abs(arr[i + 1].x - arr[i].x) > T * 2.5 || Math.abs(arr[i + 1].y - arr[i].y) > T * 2.5;
      if (jumpPrev) {
        ctx.moveTo(arr[i].x + dx, arr[i].y + dy);
      }
      if (jumpNext) {
        ctx.lineTo(arr[i].x + dx, arr[i].y + dy);
      } else {
        const mx = (arr[i].x + arr[i + 1].x) / 2 + dx;
        const my = (arr[i].y + arr[i + 1].y) / 2 + dy;
        ctx.quadraticCurveTo(arr[i].x + dx, arr[i].y + dy, mx, my);
      }
    }
    if (n > 1) {
      const jumpLast = Math.abs(arr[n - 1].x - arr[n - 2].x) > T * 2.5 || Math.abs(arr[n - 1].y - arr[n - 2].y) > T * 2.5;
      if (jumpLast) ctx.moveTo(arr[n - 1].x + dx, arr[n - 1].y + dy);
      else ctx.lineTo(arr[n - 1].x + dx, arr[n - 1].y + dy);
    }
  };
  const traceBaseSpine = (dx = 0, dy = 0) => tracePathSafe(basePts, dx, dy);
  const traceLiftSpine = (dx = 0, dy = 0) => tracePathSafe(pts, dx, dy);

  const isGhost = (data.fantasmaTicks ?? 0) > 0;
  const isDash = (data.dashTicks ?? 0) > 0;

  ctx.save();
  const flickerInv = invencivelTicks > 0 && Math.floor(agora / 75) % 2 === 0 ? 0.68 : 1;
  const ghostAlpha = isGhost ? 0.58 + Math.sin(agora / 120) * 0.08 : 1;
  const baseAlpha = flickerInv * ghostAlpha;
  ctx.globalAlpha = baseAlpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Grounded contact wake + multi-layer biome-tinted directional shadow
  if (shadowOnly) {
    // Subtle terrain wake pressed underneath the snake's belly
    if (cenNome === 'Deserto' || cenNome === 'Neve') {
      traceBaseSpine(0, T * 0.14);
      ctx.strokeStyle = cenNome === 'Neve' ? 'rgba(98,142,182,0.22)' : 'rgba(138,84,32,0.20)';
      ctx.lineWidth = T * 0.96 * respira;
      ctx.stroke();
    }

    // Unified sun direction cast shadow (+x, +y) anchored to ground basePts
    traceBaseSpine(T * 0.24, T * 0.30);
    ctx.strokeStyle = `rgba(${atmo.shadowRGB}, ${atmo.castAlpha * 0.85})`;
    ctx.lineWidth = T * 1.02 * respira;
    ctx.stroke();

    traceBaseSpine(T * 0.12, T * 0.22);
    ctx.strokeStyle = `rgba(${atmo.shadowRGB}, ${atmo.castAlpha * 1.15})`;
    ctx.lineWidth = T * 0.82 * respira;
    ctx.stroke();

    traceBaseSpine(T * 0.04, T * 0.16);
    ctx.strokeStyle = `rgba(${atmo.shadowRGB}, ${atmo.aoAlpha * 0.85})`;
    ctx.lineWidth = T * 0.64 * respira;
    ctx.stroke();

    // Soft offset shadow specifically beneath elevated cobra head
    const hBase = basePts[0];
    const ang = Math.atan2(dir.y, dir.x);
    const hr = T * 0.56 * respira;
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.castAlpha * 1.15})`;
    ctx.beginPath();
    ctx.ellipse(hBase.x + T * 0.26, hBase.y + T * 0.28, hr * 1.24, hr * 0.88, ang, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Pass 2: Volumetric cylindrical body capsules with upward biome ground bounce light
  for (let i = n - 1; i >= 1; i--) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const w = larg(i);
    const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const isPortalGap = segLen > T * 2.5;
    const ang = isPortalGap ? Math.atan2(dir.y, dir.x) : Math.atan2(p1.y - p0.y, p1.x - p0.x);

    ctx.save();
    if (isPortalGap) {
      ctx.translate(p1.x, p1.y);
    } else {
      ctx.translate((p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
    }
    ctx.rotate(ang);

    const rx = isPortalGap ? w * 0.52 : segLen / 2 + w * 0.35;
    const ry = w * 0.52;

    // 3D cylindrical lighting: top sun highlight -> rich base color -> deep lower shade -> ground bounce rim
    const grad = ctx.createLinearGradient(0, -ry, 0, ry);
    grad.addColorStop(0, S.b);
    grad.addColorStop(0.24, S.a);
    grad.addColorStop(0.68, S.a);
    grad.addColorStop(0.88, S.mancha);
    grad.addColorStop(1, `rgba(${atmo.bounceRGB}, 0.85)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Very soft dark rim on lower edge to reinforce round underside curvature
    ctx.strokeStyle = isGhost ? 'rgba(170,245,255,0.45)' : 'rgba(0,0,0,0.22)';
    ctx.lineWidth = isGhost ? 1.4 : 1.0;
    ctx.stroke();
    ctx.restore();
  }

  // Ventral belly plates, dorsal markings & overlapping reptile scales
  for (let i = n - 1; i >= 1; i--) {
    const p = pts[i];
    const q = pts[i - 1];
    const isPortalGap = Math.hypot(p.x - q.x, p.y - q.y) > T * 2.5;
    const ang = isPortalGap ? Math.atan2(dir.y, dir.x) : Math.atan2(p.y - q.y, p.x - q.x);
    const w = larg(i);

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);

    // Striated belly plates along lower curved edge
    ctx.globalAlpha = baseAlpha * 0.42;
    ctx.fillStyle = S.barriga;
    ctx.beginPath();
    ctx.ellipse(0, w * 0.32, w * 0.25, w * 0.088, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, w * 0.24);
    ctx.lineTo(w * 0.08, w * 0.42);
    ctx.stroke();

    // Overlapping diamond/chevron scale mosaic
    const scR = Math.max(2.6, w * 0.22);
    const rowOffsets = i % 2 === 0 ? [-0.26, 0, 0.26] : [-0.14, 0.14];
    rowOffsets.forEach((off) => {
      const sy = off * w;
      ctx.globalAlpha = baseAlpha * 0.25;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(0.75, w * 0.042);
      ctx.beginPath();
      ctx.arc(scR * 0.18, sy, scR, -0.78, 0.78);
      ctx.stroke();
      if (off <= 0.05) {
        ctx.globalAlpha = baseAlpha * 0.24;
        ctx.strokeStyle = `rgb(${atmo.sunRGB})`;
        ctx.lineWidth = Math.max(0.6, w * 0.03);
        ctx.beginPath();
        ctx.arc(-scR * 0.1, sy - scR * 0.18, scR * 0.78, -0.65, 0.28);
        ctx.stroke();
      }
    });

    // Unique skin dorsal pattern markings
    if (S.padrao === 'listras' && i % 2 === 1) {
      ctx.globalAlpha = baseAlpha * 0.68;
      ctx.strokeStyle = S.mancha;
      ctx.lineWidth = Math.max(2, w * 0.16);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -w * 0.44);
      ctx.quadraticCurveTo(w * 0.08, 0, 0, w * 0.44);
      ctx.stroke();
    } else if (S.padrao === 'aneis' && i % 2 === 0) {
      ctx.globalAlpha = baseAlpha * 0.78;
      ctx.strokeStyle = S.b;
      ctx.lineWidth = Math.max(1.8, w * 0.13);
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.14, w * 0.43, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (S.padrao === 'gelo' && i % 2 === 0) {
      ctx.globalAlpha = baseAlpha * 0.72;
      ctx.fillStyle = 'rgba(235,252,255,0.88)';
      ctx.beginPath();
      ctx.moveTo(w * 0.24, 0);
      ctx.lineTo(0, -w * 0.28);
      ctx.lineTo(-w * 0.24, 0);
      ctx.lineTo(0, w * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(92,198,238,0.6)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    } else if (S.padrao === 'plasma') {
      const shimmer = 0.45 + Math.sin(agora / 220 + i * 0.7) * 0.35;
      ctx.globalAlpha = baseAlpha * shimmer;
      const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.44);
      pg.addColorStop(0, i % 2 === 0 ? '#52f0ff' : '#d86bff');
      pg.addColorStop(1, 'rgba(82,240,255,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.44, 0, Math.PI * 2);
      ctx.fill();
      if (i % 3 === 0) {
        ctx.fillStyle = '#fff9c4';
        ctx.beginPath();
        ctx.arc(w * 0.08, -w * 0.12, Math.max(1.1, w * 0.075), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (S.padrao === 'brilho' && i % 2 === 0) {
      const pulse = 0.55 + Math.sin(agora / 260 + i * 0.6) * 0.25;
      ctx.globalAlpha = baseAlpha * pulse;
      const bg = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.38);
      bg.addColorStop(0, 'rgba(255,248,185,0.92)');
      bg.addColorStop(1, 'rgba(255,175,30,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.38, 0, Math.PI * 2);
      ctx.fill();
    } else if (S.padrao === 'escamas' && i % 2 === 0) {
      ctx.globalAlpha = baseAlpha * 0.52;
      ctx.fillStyle = S.barriga;
      ctx.beginPath();
      ctx.arc(0, -w * 0.16, w * 0.12, 0, Math.PI * 2);
      ctx.arc(0, w * 0.14, w * 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else if (S.padrao === 'sakura' && i % 2 === 0) {
      ctx.globalAlpha = baseAlpha * 0.85;
      ctx.fillStyle = '#fff1f5';
      for (let pk = 0; pk < 5; pk++) {
        const a = (pk / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * w * 0.15, Math.sin(a) * w * 0.15, w * 0.09, w * 0.055, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.07, 0, Math.PI * 2);
      ctx.fill();
    } else if (S.padrao === 'cyber') {
      ctx.globalAlpha = baseAlpha * 0.76;
      ctx.strokeStyle = S.b;
      ctx.lineWidth = Math.max(1.2, w * 0.09);
      ctx.beginPath();
      ctx.moveTo(-w * 0.34, 0);
      ctx.lineTo(w * 0.34, 0);
      ctx.stroke();
      if (i % 2 === 0) {
        ctx.fillStyle = S.mancha;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (S.padrao === 'arcoiris') {
      const hue = ((i * 28 + Math.floor(agora / 22)) % 360);
      ctx.globalAlpha = baseAlpha * 0.82;
      ctx.fillStyle = `hsl(${hue}, 92%, 62%)`;
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (i % 2 === 0) {
      ctx.globalAlpha = baseAlpha * 0.56;
      ctx.fillStyle = S.mancha;
      ctx.beginPath();
      ctx.moveTo(w * 0.3, 0);
      ctx.quadraticCurveTo(w * 0.08, -w * 0.24, 0, -w * 0.32);
      ctx.quadraticCurveTo(-w * 0.08, -w * 0.24, -w * 0.3, 0);
      ctx.quadraticCurveTo(-w * 0.08, w * 0.24, 0, w * 0.32);
      ctx.quadraticCurveTo(w * 0.08, w * 0.24, w * 0.3, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Specular sun-tinted sheen bead on upper back
    ctx.globalAlpha = baseAlpha * 0.38;
    ctx.fillStyle = `rgb(${atmo.sunRGB})`;
    ctx.beginPath();
    ctx.ellipse(0, -w * 0.3, w * 0.2, w * 0.058, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Continuous glossy sunlight ribbon tracing the raised upper spine
  if (n > 2) {
    ctx.save();
    ctx.globalAlpha = baseAlpha * (isGhost || isDash ? 0.45 : 0.22);
    ctx.strokeStyle = isGhost ? 'rgba(165, 245, 255, 0.9)' : isDash ? 'rgba(130, 255, 195, 0.9)' : `rgb(${atmo.sunRGB})`;
    ctx.lineWidth = Math.max(1.8, T * (isGhost || isDash ? 0.16 : 0.12));
    traceLiftSpine(-1.2, -T * 0.16);
    ctx.stroke();
    ctx.restore();
  }

  if (isDash && n > 1) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = 'rgba(140, 255, 200, 0.85)';
    ctx.lineWidth = 2;
    for (let s = -1; s <= 1; s += 2) {
      const lx = pts[0].x - dir.x * T * 0.9 + dir.y * s * T * 0.34;
      const ly = pts[0].y - dir.y * T * 0.9 - dir.x * s * T * 0.34;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - dir.x * T * 0.95, ly - dir.y * T * 0.95);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.globalAlpha = baseAlpha;

  // Sculpted 3D Viper Head (elevated smoothly above neck)
  const h = pts[0];
  const ang = Math.atan2(dir.y, dir.x);
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.rotate(ang);
  const r = T * 0.56 * respira;

  // Subtle lower jaw thickness rim for genuine 3D head volume
  const drawHeadPath = (oxh = 0, oyh = 0) => {
    ctx.beginPath();
    ctx.moveTo(r * 1.26 + oxh, oyh);
    ctx.quadraticCurveTo(r * 1.08 + oxh, -r * 0.64 + oyh, r * 0.36 + oxh, -r * 0.84 + oyh);
    ctx.quadraticCurveTo(-r * 0.48 + oxh, -r * 0.94 + oyh, -r * 0.92 + oxh, -r * 0.52 + oyh);
    ctx.quadraticCurveTo(-r * 1.08 + oxh, oyh, -r * 0.92 + oxh, r * 0.52 + oyh);
    ctx.quadraticCurveTo(-r * 0.48 + oxh, r * 0.94 + oyh, r * 0.36 + oxh, r * 0.84 + oyh);
    ctx.quadraticCurveTo(r * 1.08 + oxh, r * 0.64 + oyh, r * 1.26 + oxh, oyh);
    ctx.closePath();
  };

  // Underside jaw wall for subtle 3D chin depth
  ctx.fillStyle = `rgb(${atmo.shadowRGB})`;
  ctx.globalAlpha = baseAlpha * 0.35;
  drawHeadPath(0, r * 0.14);
  ctx.fill();
  ctx.globalAlpha = baseAlpha;

  const headGrad = ctx.createRadialGradient(-r * 0.22, -r * 0.32, r * 0.08, r * 0.08, r * 0.08, r * 1.32);
  headGrad.addColorStop(0, S.b);
  headGrad.addColorStop(0.54, S.a);
  headGrad.addColorStop(0.88, S.mancha);
  headGrad.addColorStop(1, `rgba(${atmo.bounceRGB}, 0.85)`);
  ctx.fillStyle = headGrad;
  drawHeadPath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Ambient glaze so head shares biome lighting
  ctx.fillStyle = atmo.ambientWash;
  drawHeadPath();
  ctx.fill();

  // Layered head scale plates (crown diamond + subtle forehead scales)
  ctx.fillStyle = S.mancha;
  ctx.globalAlpha = baseAlpha * 0.66;
  ctx.beginPath();
  ctx.moveTo(-r * 0.06, 0);
  ctx.lineTo(-r * 0.46, -r * 0.32);
  ctx.lineTo(-r * 0.84, 0);
  ctx.lineTo(-r * 0.46, r * 0.32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Snout scale chevrons
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(r * 0.56, 0, r * 0.28, -0.7, 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.32, 0, r * 0.34, -0.62, 0.62);
  ctx.stroke();

  // Glossy specular sheen on sculpted crown
  ctx.globalAlpha = baseAlpha * 0.38;
  ctx.fillStyle = `rgb(${atmo.sunRGB})`;
  ctx.beginPath();
  ctx.ellipse(r * 0.08, -r * 0.46, r * 0.56, r * 0.16, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = baseAlpha;

  if (flashCabeca > 0) {
    ctx.fillStyle = `rgba(255,255,255,${flashCabeca * 0.75})`;
    drawHeadPath();
    ctx.fill();
  }

  // Raised eyes tracking food or boss
  const piscando = piscar > 0;
  const olhoR = r * 0.265;
  const olhoX = r * 0.46;
  let olharX = 0;
  let olharY = 0;
  const alvo = chefe || comida;
  if (alvo) {
    const dx = alvo.x - cobra[0].x;
    const dy = alvo.y - cobra[0].y;
    const dist = Math.hypot(dx, dy) || 1;
    const cos = Math.cos(-ang);
    const sin = Math.sin(-ang);
    olharX = (dx * cos - dy * sin) / dist;
    olharY = (dx * sin + dy * cos) / dist;
  }
  const maxOlhar = r * 0.17;

  [-1, 1].forEach((s) => {
    const ey = s * r * 0.48;
    // Recessed brow socket shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(olhoX, ey, olhoR * 1.18, olhoR * 1.02, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gemstone iris radial shading
    const ig = ctx.createRadialGradient(olhoX - olhoR * 0.25, ey - olhoR * 0.25, olhoR * 0.1, olhoX, ey, olhoR * 1.05);
    ig.addColorStop(0, '#fffce0');
    ig.addColorStop(0.42, S.olho);
    ig.addColorStop(1, 'rgba(30,20,8,0.85)');
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.ellipse(olhoX, ey, olhoR, olhoR * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();

    if (expressaoOlhos === 'feliz' && !piscando) {
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(olhoX - olhoR * 0.7, ey + olhoR * 0.2);
      ctx.lineTo(olhoX, ey - olhoR * 0.4);
      ctx.lineTo(olhoX + olhoR * 0.7, ey + olhoR * 0.2);
      ctx.stroke();
    } else if (expressaoOlhos === 'sonolento' && !piscando) {
      ctx.fillStyle = '#0e0e12';
      const pr = olhoR * 0.4;
      ctx.beginPath();
      ctx.ellipse(olhoX + olharX * maxOlhar, ey + olharY * maxOlhar + olhoR * 0.2, pr, pr * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = S.a;
      ctx.beginPath();
      ctx.ellipse(olhoX, ey - olhoR * 0.3, olhoR * 1.1, olhoR * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (expressaoOlhos === 'raiva' && !piscando) {
      ctx.fillStyle = '#0e0e12';
      const pr = olhoR * 0.42;
      ctx.beginPath();
      ctx.ellipse(olhoX + olharX * maxOlhar, ey + olharY * maxOlhar, pr * 0.65, pr * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0b0b0e';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(olhoX - olhoR * 0.9, ey - olhoR * 1.22);
      ctx.lineTo(olhoX + olhoR * 0.9, ey - olhoR * 0.75);
      ctx.stroke();
    } else if (!piscando) {
      ctx.fillStyle = '#0c0c10';
      const pr = olhoR * 0.36;
      const px = olhoX + olharX * maxOlhar;
      const py = ey + olharY * maxOlhar;
      ctx.beginPath();
      ctx.ellipse(px, py, pr * 0.78, pr * 1.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.arc(px - pr * 0.45, py - pr * 0.58, pr * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(px + pr * 0.35, py + pr * 0.55, pr * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(olhoX - olhoR, ey);
      ctx.lineTo(olhoX + olhoR, ey);
      ctx.stroke();
    }
  });

  // Recessed nostrils
  [-1, 1].forEach((s) => {
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.beginPath();
    ctx.ellipse(r * 1.0, s * r * 0.2, r * 0.068, r * 0.045, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Forked tongue projecting above the ground with soft offset shadow
  if (expressaoOlhos !== 'feliz' && Math.floor(agora / 350) % 3 === 0) {
    const flicker = Math.sin(agora / 50) * 2;
    ctx.strokeStyle = `rgba(${atmo.shadowRGB}, 0.28)`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(r * 1.24, 3.2);
    ctx.lineTo(r * 1.76 + flicker, 3.6);
    ctx.stroke();

    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 1.22, 0);
    ctx.lineTo(r * 1.74 + flicker, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 1.74 + flicker, 0);
    ctx.lineTo(r * 2.02 + flicker, -r * 0.2);
    ctx.moveTo(r * 1.74 + flicker, 0);
    ctx.lineTo(r * 2.02 + flicker, r * 0.2);
    ctx.stroke();
  }

  // 3D glass shield sphere when active
  if (escudo > 0 || invencivelTicks > 0) {
    const sr = r * 1.62;
    const bubbleG = ctx.createRadialGradient(-sr * 0.35, -sr * 0.35, sr * 0.1, 0, 0, sr);
    bubbleG.addColorStop(0, 'rgba(220,248,255,0.28)');
    bubbleG.addColorStop(0.7, 'rgba(110,198,255,0.08)');
    bubbleG.addColorStop(1, invencivelTicks > 0 ? 'rgba(180,235,255,0.52)' : 'rgba(110,200,255,0.42)');
    ctx.fillStyle = bubbleG;
    ctx.beginPath();
    ctx.arc(0, 0, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = invencivelTicks > 0 ? 'rgba(210,245,255,.95)' : 'rgba(130,210,255,.82)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-sr * 0.1, -sr * 0.1, sr * 0.72, -2.55, -1.7);
    ctx.stroke();
  }

  if (isGhost) {
    const gr = r * 1.48;
    ctx.strokeStyle = `rgba(160, 245, 255, ${(0.45 + Math.sin(agora / 140) * 0.2).toFixed(3)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, gr, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

function desenharPedaco(ctx: CanvasRenderingContext2D, p: DeadPiece): void {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.globalAlpha = Math.max(0, p.vida);
  const w = p.larg;
  const h = p.comp;
  if (p.noChao) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(4, h * 0.44, w * 0.76, w * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.ellipse(2, h * 0.4, w * 0.52, w * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  grad.addColorStop(0, p.corB);
  grad.addColorStop(0.3, p.corA);
  grad.addColorStop(0.7, p.corA);
  grad.addColorStop(1, p.corMancha);
  ctx.fillStyle = grad;
  retRedondo(ctx, -w / 2, -h / 2, w, h, w * 0.3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.26, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = p.corBarriga;
  ctx.globalAlpha = Math.max(0, p.vida) * 0.4;
  ctx.beginPath();
  ctx.ellipse(0, h * 0.15, w * 0.25, h * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = Math.max(0, p.vida);
  ctx.fillStyle = 'rgba(120,20,20,0.9)';
  ctx.beginPath();
  ctx.ellipse(0, -h / 2, w * 0.4, w * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();
  if (p.ehCabeca) {
    const r = w * 0.4;
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    [-1, 1].forEach((s) => {
      const ex = r * 0.3;
      const ey = -h * 0.1 + s * r * 0.3;
      ctx.beginPath();
      ctx.moveTo(ex - 3, ey - 3);
      ctx.lineTo(ex + 3, ey + 3);
      ctx.moveTo(ex + 3, ey - 3);
      ctx.lineTo(ex - 3, ey + 3);
      ctx.stroke();
    });
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * 0.3);
    ctx.quadraticCurveTo(w * 0.3, h * 0.4, w * 0.2, h * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCoin3D(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  T: number,
  agora: number,
  atmo: BiomeAtmo,
  shadowOnly: boolean,
): void {
  const r = T * 0.31;
  const spinAngle = agora / 200;
  const scaleX = Math.abs(Math.cos(spinAngle)) * 0.78 + 0.22;
  const floatH = Math.sin(agora / 260) * T * 0.085;
  const footY = my + T * 0.30;
  const liftY = my - T * 0.08 + floatH;

  if (shadowOnly) {
    const shrink = 1 - floatH / (T * 0.38);
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.castAlpha * 0.9})`;
    ctx.beginPath();
    ctx.ellipse(mx + T * 0.14, footY + T * 0.03, r * (0.42 + scaleX * 0.55) * shrink, r * 0.26 * shrink, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.aoAlpha * 0.7})`;
    ctx.beginPath();
    ctx.ellipse(mx + T * 0.04, footY, r * (0.28 + scaleX * 0.34) * shrink, r * 0.15 * shrink, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Soft floating gold aura
  const gr = ctx.createRadialGradient(mx, liftY, r * 0.3, mx, liftY, r * 1.65);
  gr.addColorStop(0, 'rgba(255, 224, 90, 0.42)');
  gr.addColorStop(1, 'rgba(255, 215, 0, 0)');
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(mx, liftY, r * 1.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(mx, liftY);

  // Extruded 3D golden rim thickness behind front face
  const thickness = Math.max(2.5, r * 0.28) * (1 - scaleX * 0.65);
  const edgeDir = Math.sin(spinAngle) >= 0 ? -1 : 1;
  ctx.fillStyle = '#b85c00';
  ctx.beginPath();
  ctx.ellipse(edgeDir * thickness, 0, r * scaleX, r, 0, 0, Math.PI * 2);
  ctx.fill();

  // Front coin face
  ctx.save();
  ctx.scale(scaleX, 1);
  const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.08, 0, 0, r * 1.08);
  grad.addColorStop(0, '#fff7a8');
  grad.addColorStop(0.5, '#ffd54f');
  grad.addColorStop(0.88, '#f59e0b');
  grad.addColorStop(1, `rgb(${atmo.bounceRGB})`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ff6f00';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner embossed coin ring
  ctx.strokeStyle = 'rgba(255,250,200,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#b44d00';
  ctx.font = `bold ${Math.max(10, r * 1.22)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 0, 1);
  ctx.restore();

  ctx.restore();
}

function drawBoss3D(
  ctx: CanvasRenderingContext2D,
  chefe: BossEntity,
  T: number,
  ox: number,
  oy: number,
  agora: number,
  atmo: BiomeAtmo,
  shadowOnly: boolean,
): void {
  const bx = ox + chefe.x * T + T / 2;
  const by = oy + chefe.y * T + T / 2;
  const hover = Math.sin(agora / 220) * T * (chefe.tipo === 'espectro' ? 0.11 : 0.055);
  const footY = by + T * 0.4;
  const liftY = by - T * 0.14 + hover;
  const br = T * 0.5;
  const enraged = chefe.fase === 3;
  const hurt = chefe.fase >= 2;
  const pFlash = chefe.poderFlash || 0;

  if (shadowOnly) {
    const shrink = 1 - hover / (T * 0.65);
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.castAlpha * 1.25})`;
    if (chefe.tipo === 'escorpiao') {
      ctx.beginPath();
      ctx.ellipse(bx + T * 0.18, footY + T * 0.04, T * 0.72, T * 0.28, 0.08, 0, Math.PI * 2);
      ctx.fill();
    } else if (chefe.tipo === 'glacial') {
      ctx.beginPath();
      ctx.moveTo(bx - T * 0.52 * shrink, footY + 2);
      ctx.lineTo(bx + T * 0.15, footY - T * 0.18 * shrink);
      ctx.lineTo(bx + T * 0.72 * shrink, footY + 3);
      ctx.lineTo(bx + T * 0.05, footY + T * 0.22 * shrink);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(bx + T * 0.2, footY + T * 0.04, T * 0.64 * shrink, T * 0.25 * shrink, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // Power discharge expanding shockwave ring when boss fires its unique skill!
  if (pFlash > 0.02) {
    const ringR = T * (0.65 + (1 - pFlash) * 1.9);
    const pRGB =
      chefe.tipo === 'guardiao'
        ? '120, 224, 86'
        : chefe.tipo === 'escorpiao'
          ? '248, 198, 78'
          : chefe.tipo === 'glacial'
            ? '126, 228, 255'
            : chefe.tipo === 'magma'
              ? '255, 118, 26'
              : chefe.tipo === 'espectro'
                ? '132, 238, 255'
                : chefe.tipo === 'hidra'
                  ? '94, 245, 138'
                  : chefe.tipo === 'prisma'
                    ? '216, 122, 255'
                    : chefe.tipo === 'sol'
                      ? '255, 212, 68'
                      : chefe.tipo === 'leviata'
                        ? '34, 211, 238'
                        : chefe.tipo === 'kitsune'
                          ? '244, 114, 182'
                          : chefe.tipo === 'virus'
                            ? '0, 245, 212'
                            : chefe.tipo === 'grifo'
                              ? '250, 204, 21'
                              : '245, 158, 11';
    ctx.save();
    ctx.strokeStyle = `rgba(${pRGB}, ${(pFlash * 0.85).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, 4.5 * pFlash);
    ctx.beginPath();
    ctx.ellipse(bx, by + T * 0.1, ringR, ringR * 0.68, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(bx, liftY);
  const breathe = 1 + Math.sin(agora / 300) * 0.035;
  const barColor =
    chefe.tipo === 'guardiao'
      ? enraged
        ? '#f97316'
        : '#65e054'
      : chefe.tipo === 'escorpiao'
        ? enraged
          ? '#ef4444'
          : '#f5b82e'
        : chefe.tipo === 'glacial'
          ? '#5ce1ff'
          : chefe.tipo === 'magma'
            ? '#ff5a1f'
            : chefe.tipo === 'espectro'
              ? '#a88bff'
              : chefe.tipo === 'hidra'
                ? '#4ade80'
                : chefe.tipo === 'prisma'
                  ? '#e879f9'
                  : chefe.tipo === 'sol'
                    ? '#facc15'
                    : chefe.tipo === 'leviata'
                      ? '#22d3ee'
                      : chefe.tipo === 'kitsune'
                        ? '#f472b6'
                        : chefe.tipo === 'virus'
                          ? '#00f5d4'
                          : chefe.tipo === 'grifo'
                            ? '#fde047'
                            : '#f59e0b';

  if (chefe.tipo === 'guardiao') {
    // --- CAMPO: GUARDIÃO DO BOSQUE (broad gnarled oak-treant golem with antler crown & mossy shoulders) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.2, 0, 0, br * 1.65);
    aura.addColorStop(0, enraged ? 'rgba(255,110,40,0.38)' : 'rgba(110,210,72,0.32)');
    aura.addColorStop(1, 'rgba(110,210,72,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Jagged antlered oak-branch crown rising behind the torso
    ctx.strokeStyle = '#4c321b';
    ctx.lineCap = 'round';
    [-1, 1].forEach((side) => {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(side * br * 0.36, -br * 0.56);
      ctx.quadraticCurveTo(side * br * 0.88, -br * 0.82, side * br * 0.78, -br * 1.24);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(side * br * 0.68, -br * 0.92);
      ctx.lineTo(side * br * 1.05, -br * 1.06);
      ctx.stroke();
      // Leaf tufts on antlers (turn fiery autumn orange in phase 3!)
      ctx.fillStyle = enraged ? '#f97316' : hurt ? '#a3e635' : '#4cc93f';
      ctx.beginPath();
      ctx.ellipse(side * br * 0.82, -br * 1.22, br * 0.24, br * 0.14, side * 0.3, 0, Math.PI * 2);
      ctx.ellipse(side * br * 1.04, -br * 1.04, br * 0.18, br * 0.11, -side * 0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Wide trapezoidal gnarled oak torso (NOT round!)
    ctx.scale(breathe, 1 / breathe);
    const barkG = ctx.createLinearGradient(-br, -br, br, br);
    barkG.addColorStop(0, '#8d5e37');
    barkG.addColorStop(0.45, '#5a3a20');
    barkG.addColorStop(1, '#2b1b0e');
    ctx.fillStyle = barkG;
    ctx.beginPath();
    ctx.moveTo(-br * 0.86, -br * 0.62);
    ctx.lineTo(br * 0.86, -br * 0.62);
    ctx.lineTo(br * 0.66, br * 0.68);
    ctx.lineTo(br * 0.22, br * 0.92);
    ctx.lineTo(-br * 0.22, br * 0.92);
    ctx.lineTo(-br * 0.66, br * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#24140a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Vertical carved bark grain ridges
    ctx.strokeStyle = 'rgba(28, 16, 8, 0.55)';
    ctx.lineWidth = 1.6;
    [-0.48, -0.18, 0.18, 0.48].forEach((gx) => {
      ctx.beginPath();
      ctx.moveTo(gx * br, -br * 0.52);
      ctx.lineTo(gx * br * 0.82, br * 0.64);
      ctx.stroke();
    });

    // Lush mossy shoulder pauldrons
    ctx.fillStyle = enraged ? '#d97706' : '#52b838';
    ctx.beginPath();
    ctx.ellipse(-br * 0.72, -br * 0.52, br * 0.36, br * 0.22, -0.35, 0, Math.PI * 2);
    ctx.ellipse(br * 0.72, -br * 0.52, br * 0.36, br * 0.22, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = enraged ? '#fbbf24' : '#96eb68';
    ctx.beginPath();
    ctx.ellipse(-br * 0.76, -br * 0.57, br * 0.2, br * 0.09, -0.35, 0, Math.PI * 2);
    ctx.ellipse(br * 0.68, -br * 0.57, br * 0.2, br * 0.09, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Glowing carved amber knot-hole eyes & angry wooden brow
    ctx.fillStyle = enraged ? '#ff3d00' : '#ffdf5e';
    ctx.beginPath();
    ctx.moveTo(-br * 0.46, -br * 0.12);
    ctx.lineTo(-br * 0.14, -br * 0.02);
    ctx.lineTo(-br * 0.42, br * 0.12);
    ctx.closePath();
    ctx.moveTo(br * 0.46, -br * 0.12);
    ctx.lineTo(br * 0.14, -br * 0.02);
    ctx.lineTo(br * 0.42, br * 0.12);
    ctx.closePath();
    ctx.fill();

    // Jagged hollow bark mouth & hanging mossy leaf beard
    ctx.fillStyle = '#1f1208';
    ctx.beginPath();
    ctx.moveTo(-br * 0.38, br * 0.32);
    ctx.lineTo(0, br * 0.42);
    ctx.lineTo(br * 0.38, br * 0.32);
    ctx.lineTo(br * 0.26, br * 0.54);
    ctx.lineTo(-br * 0.26, br * 0.54);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = enraged ? '#b45309' : '#3ea02e';
    ctx.beginPath();
    ctx.moveTo(-br * 0.48, br * 0.52);
    ctx.lineTo(-br * 0.2, br * 0.94);
    ctx.lineTo(0, br * 0.78);
    ctx.lineTo(br * 0.2, br * 0.94);
    ctx.lineTo(br * 0.48, br * 0.52);
    ctx.closePath();
    ctx.fill();
  } else if (chefe.tipo === 'escorpiao') {
    // --- DESERTO: ESCORPIÃO DAS DUNAS (armored bronze-gold diamond carapace, snapping pincers & arched venom stinger) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.2, 0, 0, br * 1.6);
    aura.addColorStop(0, enraged ? 'rgba(255,60,40,0.42)' : 'rgba(245,190,62,0.34)');
    aura.addColorStop(1, 'rgba(245,190,62,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.6, 0, Math.PI * 2);
    ctx.fill();

    const snap = Math.sin(agora / 140) * 0.16;
    const legWiggle = Math.sin(agora / 95) * 2.4;

    // 6 scuttling chitinous legs
    ctx.strokeStyle = '#6c3e16';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    [-1, 1].forEach((side) => {
      [-0.18, 0.12, 0.42].forEach((ly, li) => {
        const w = li % 2 === 0 ? legWiggle : -legWiggle;
        ctx.beginPath();
        ctx.moveTo(side * br * 0.42, ly * br);
        ctx.lineTo(side * br * 0.92, ly * br - 3 + w);
        ctx.lineTo(side * br * 1.12, ly * br + 9 + w);
        ctx.stroke();
      });
    });

    // Arched segmented stinger tail curving menacingly overhead!
    const tailSway = Math.sin(agora / 220) * 4;
    const tailSegs: [number, number, number][] = [
      [0, br * 0.56, br * 0.3],
      [tailSway * 0.3, br * 0.2, br * 0.26],
      [tailSway * 0.6, -br * 0.36, br * 0.24],
      [tailSway * 0.9, -br * 0.86, br * 0.22],
      [tailSway + br * 0.22, -br * 1.16, br * 0.19],
    ];
    tailSegs.forEach(([tx, ty, tr], idx) => {
      const tg = ctx.createRadialGradient(tx - 2, ty - 2, 1, tx, ty, tr);
      tg.addColorStop(0, enraged ? '#ff7043' : '#f4c25e');
      tg.addColorStop(1, '#683610');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.ellipse(tx, ty, tr * 1.15, tr * 0.86, idx * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3b1c06';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });
    // Dripping neon venom stinger barb
    const tipX = tailSway + br * 0.28;
    const tipY = -br * 1.18;
    ctx.fillStyle = enraged ? '#ff1744' : '#76ff03';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY - 5);
    ctx.lineTo(tipX + br * 0.36, tipY + br * 0.22);
    ctx.lineTo(tipX - 3, tipY + 6);
    ctx.closePath();
    ctx.fill();

    // Diamond-shaped segmented bronze-gold carapace body
    const cg = ctx.createLinearGradient(-br, -br * 0.4, br, br * 0.7);
    cg.addColorStop(0, '#ffe082');
    cg.addColorStop(0.45, enraged ? '#b71c1c' : '#c67d26');
    cg.addColorStop(1, '#4e2708');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.56);
    ctx.lineTo(br * 0.68, -br * 0.08);
    ctx.lineTo(br * 0.48, br * 0.68);
    ctx.lineTo(0, br * 0.82);
    ctx.lineTo(-br * 0.48, br * 0.68);
    ctx.lineTo(-br * 0.68, -br * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3c1e06';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Armor plate seam ridges across the carapace
    ctx.strokeStyle = 'rgba(255, 232, 160, 0.55)';
    ctx.lineWidth = 1.5;
    [-0.1, 0.2, 0.48].forEach((py) => {
      ctx.beginPath();
      ctx.moveTo(-br * 0.44, py * br);
      ctx.quadraticCurveTo(0, (py - 0.14) * br, br * 0.44, py * br);
      ctx.stroke();
    });

    // Two oversized curved snapping pincers reaching forward!
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side * br * 0.52, -br * 0.16);
      ctx.rotate(side * (-0.32 + snap));
      const pg = ctx.createLinearGradient(0, 0, side * br * 0.5, -br * 0.6);
      pg.addColorStop(0, '#d98c2b');
      pg.addColorStop(1, '#66310a');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * br * 0.54, -br * 0.18, side * br * 0.44, -br * 0.62);
      ctx.lineTo(side * br * 0.18, -br * 0.34);
      ctx.lineTo(side * br * 0.08, -br * 0.64);
      ctx.quadraticCurveTo(side * br * 0.04, -br * 0.18, -side * br * 0.14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3c1e06';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    });

    // Beady fierce red scorpion eyes
    ctx.fillStyle = enraged ? '#fff' : '#ff1744';
    ctx.beginPath();
    ctx.arc(-br * 0.18, -br * 0.22, br * 0.1, 0, Math.PI * 2);
    ctx.arc(br * 0.18, -br * 0.22, br * 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (chefe.tipo === 'glacial') {
    // --- NEVE: GOLEM GLACIAL (sharp angular hexagonal ice-crystal monarch with floating 3-shard crown) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.1, 0, 0, br * 1.7);
    aura.addColorStop(0, 'rgba(130, 232, 255, 0.42)');
    aura.addColorStop(1, 'rgba(130, 232, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Floating rotating miniature ice shards orbiting the crystal body
    for (let k = 0; k < 3; k++) {
      const a = agora / 520 + (k / 3) * Math.PI * 2;
      const sx = Math.cos(a) * br * 1.24;
      const sy = Math.sin(a) * br * 0.36;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a);
      ctx.fillStyle = 'rgba(214, 246, 255, 0.92)';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(4, 0);
      ctx.lineTo(0, 6);
      ctx.lineTo(-4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Floating 3-shard regal glacial crown hovering above head
    const cBob = Math.sin(agora / 260) * 3;
    ctx.fillStyle = '#e0f7ff';
    ctx.strokeStyle = '#3182ce';
    ctx.lineWidth = 1.4;
    [
      [-br * 0.42, -br * 0.96 + cBob, 0.65],
      [0, -br * 1.18 + cBob, 1.0],
      [br * 0.42, -br * 0.96 + cBob, 0.65],
    ].forEach(([cxC, cyC, sc]) => {
      ctx.beginPath();
      ctx.moveTo(cxC - 5 * sc, cyC + 7 * sc);
      ctx.lineTo(cxC, cyC - 11 * sc);
      ctx.lineTo(cxC + 5 * sc, cyC + 7 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Sharp angular jagged ice-crystal torso & broad shoulder spikes (zero round shapes!)
    const ig = ctx.createLinearGradient(-br, -br, br, br);
    ig.addColorStop(0, '#f0fbff');
    ig.addColorStop(0.38, enraged ? '#5eead4' : '#7dd3fc');
    ig.addColorStop(0.76, '#0284c7');
    ig.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.88);
    ctx.lineTo(br * 0.56, -br * 0.54);
    ctx.lineTo(br * 1.08, -br * 0.34);
    ctx.lineTo(br * 0.68, br * 0.36);
    ctx.lineTo(0, br * 0.94);
    ctx.lineTo(-br * 0.68, br * 0.36);
    ctx.lineTo(-br * 1.08, -br * 0.34);
    ctx.lineTo(-br * 0.56, -br * 0.54);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Faceted internal specular bevel planes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.86);
    ctx.lineTo(-br * 0.52, -br * 0.5);
    ctx.lineTo(-br * 0.24, br * 0.16);
    ctx.lineTo(0, -br * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.86);
    ctx.lineTo(0, br * 0.92);
    ctx.moveTo(-br * 0.68, br * 0.34);
    ctx.lineTo(0, -br * 0.14);
    ctx.lineTo(br * 0.68, br * 0.34);
    ctx.stroke();

    // Glowing icy cyan slit eyes
    ctx.fillStyle = enraged ? '#ff2a55' : '#082f49';
    ctx.beginPath();
    ctx.moveTo(-br * 0.44, -br * 0.14);
    ctx.lineTo(-br * 0.12, -br * 0.04);
    ctx.lineTo(-br * 0.4, br * 0.06);
    ctx.closePath();
    ctx.moveTo(br * 0.44, -br * 0.14);
    ctx.lineTo(br * 0.12, -br * 0.04);
    ctx.lineTo(br * 0.4, br * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = enraged ? '#ff99aa' : '#67e8f9';
    ctx.beginPath();
    ctx.arc(-br * 0.28, -br * 0.04, 2.8, 0, Math.PI * 2);
    ctx.arc(br * 0.28, -br * 0.04, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (chefe.tipo === 'magma') {
    // --- LAVA: TITÃ DA BRASA (hulking cracked obsidian-basalt demon brute with blazing magma veins & heavy stone fists) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.2, 0, 0, br * 1.7);
    aura.addColorStop(0, 'rgba(255, 86, 18, 0.5)');
    aura.addColorStop(1, 'rgba(255, 36, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Live flame plumes erupting from broad volcanic shoulders
    [-1, 1].forEach((side) => {
      const fH = br * (0.48 + Math.sin(agora / 85 + side) * 0.16 + (enraged ? 0.22 : 0));
      ctx.fillStyle = 'rgba(255, 112, 18, 0.9)';
      ctx.beginPath();
      ctx.moveTo(side * br * 0.52, -br * 0.56);
      ctx.quadraticCurveTo(side * br * 0.85, -br * 0.65 - fH, side * br * 0.96, -br * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 232, 110, 0.85)';
      ctx.beginPath();
      ctx.moveTo(side * br * 0.62, -br * 0.54);
      ctx.lineTo(side * br * 0.78, -br * 0.56 - fH * 0.62);
      ctx.lineTo(side * br * 0.86, -br * 0.46);
      ctx.closePath();
      ctx.fill();
    });

    // Twin heavy basalt horn spikes arching outward
    [-1, 1].forEach((side) => {
      const hg = ctx.createLinearGradient(side * br * 0.3, -br * 0.6, side * br * 0.85, -br * 1.2);
      hg.addColorStop(0, '#ff6d00');
      hg.addColorStop(0.55, '#3b2420');
      hg.addColorStop(1, '#140c0a');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(side * br * 0.24, -br * 0.64);
      ctx.lineTo(side * br * 0.86, -br * 1.2);
      ctx.lineTo(side * br * 0.62, -br * 0.5);
      ctx.closePath();
      ctx.fill();
    });

    // Hulking angular obsidian demon chest & jaw (broad shoulder brute silhouette!)
    const bg = ctx.createLinearGradient(-br, -br * 0.7, br, br * 0.9);
    bg.addColorStop(0, '#4f403d');
    bg.addColorStop(0.5, '#261b19');
    bg.addColorStop(1, '#0e0808');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-br * 0.94, -br * 0.42);
    ctx.lineTo(-br * 0.42, -br * 0.76);
    ctx.lineTo(br * 0.42, -br * 0.76);
    ctx.lineTo(br * 0.94, -br * 0.42);
    ctx.lineTo(br * 0.76, br * 0.42);
    ctx.lineTo(br * 0.46, br * 0.86);
    ctx.lineTo(-br * 0.46, br * 0.86);
    ctx.lineTo(-br * 0.76, br * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ff6d00';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing molten magma veins cracking across the matte charcoal armor plates
    const glow = 0.72 + Math.sin(agora / 140) * 0.26;
    ctx.strokeStyle = `rgba(255, 168, 42, ${glow.toFixed(3)})`;
    ctx.lineWidth = enraged ? 2.8 : 2.0;
    ctx.beginPath();
    ctx.moveTo(-br * 0.72, -br * 0.28);
    ctx.lineTo(-br * 0.34, br * 0.08);
    ctx.lineTo(0, br * 0.24);
    ctx.lineTo(br * 0.38, -br * 0.06);
    ctx.lineTo(br * 0.76, -br * 0.24);
    ctx.moveTo(0, br * 0.24);
    ctx.lineTo(-br * 0.14, br * 0.76);
    ctx.moveTo(0, br * 0.24);
    ctx.lineTo(br * 0.22, br * 0.74);
    ctx.stroke();

    // Heavy floating obsidian fists beside ribs
    const fBob = Math.sin(agora / 180) * 3;
    [-1, 1].forEach((side) => {
      ctx.fillStyle = '#241816';
      ctx.strokeStyle = '#ff7b24';
      ctx.lineWidth = 1.4;
      retRedondo(ctx, side * br * 0.94 - 7, br * 0.1 + fBob * side, 14, 15, 3);
      ctx.fill();
      ctx.stroke();
    });

    // Blazing volcanic-furnace eyes & tusked stone underbite
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.moveTo(-br * 0.48, -br * 0.26);
    ctx.lineTo(-br * 0.14, -br * 0.1);
    ctx.lineTo(-br * 0.44, -br * 0.04);
    ctx.closePath();
    ctx.moveTo(br * 0.48, -br * 0.26);
    ctx.lineTo(br * 0.14, -br * 0.1);
    ctx.lineTo(br * 0.44, -br * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffca28';
    ctx.beginPath();
    ctx.moveTo(-br * 0.36, br * 0.56);
    ctx.lineTo(-br * 0.24, br * 0.28);
    ctx.lineTo(-br * 0.12, br * 0.56);
    ctx.moveTo(br * 0.12, br * 0.56);
    ctx.lineTo(br * 0.24, br * 0.28);
    ctx.lineTo(br * 0.36, br * 0.56);
    ctx.closePath();
    ctx.fill();
  } else if (chefe.tipo === 'espectro') {
    // --- NOTURNO: REI ESPECTRAL (tall hooded crescent-moon phantom wraith with billowing tattered cloak & soul wisps) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.1, 0, 0, br * 1.75);
    aura.addColorStop(0, enraged ? 'rgba(232, 92, 255, 0.45)' : 'rgba(92, 224, 255, 0.35)');
    aura.addColorStop(1, 'rgba(92, 60, 220, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.75, 0, Math.PI * 2);
    ctx.fill();

    // Floating luminous silver crescent moon halo rotating gently behind shoulders
    ctx.save();
    ctx.translate(0, -br * 0.32);
    ctx.rotate(Math.sin(agora / 900) * 0.12);
    ctx.fillStyle = enraged ? '#f0abfc' : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(0, 0, br * 0.92, -Math.PI * 0.85, Math.PI * 0.85);
    ctx.arc(br * 0.24, 0, br * 0.72, Math.PI * 0.75, -Math.PI * 0.75, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3 orbiting glowing cyan soul-wisps
    for (let k = 0; k < 3; k++) {
      const a = agora / 420 + (k / 3) * Math.PI * 2;
      const wx = Math.cos(a) * br * 1.15;
      const wy = Math.sin(a * 1.3) * br * 0.45;
      ctx.fillStyle = enraged ? '#f472b6' : '#67e8f9';
      ctx.beginPath();
      ctx.arc(wx, wy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tall pointed hooded cloak tapering to 3 undulating wispy tails (zero circle!)
    const wisp = Math.sin(agora / 190) * 4;
    const cloakG = ctx.createLinearGradient(0, -br * 1.15, 0, br * 1.0);
    cloakG.addColorStop(0, '#6366f1');
    cloakG.addColorStop(0.45, '#2e1065');
    cloakG.addColorStop(1, 'rgba(30, 27, 75, 0.25)');
    ctx.fillStyle = cloakG;
    ctx.beginPath();
    ctx.moveTo(0, -br * 1.12);
    ctx.lineTo(br * 0.54, -br * 0.52);
    ctx.quadraticCurveTo(br * 0.88, br * 0.14, br * 0.66 + wisp * 0.6, br * 0.92);
    ctx.lineTo(br * 0.26, br * 0.62);
    ctx.lineTo(wisp * 0.8, br * 1.06);
    ctx.lineTo(-br * 0.26, br * 0.62);
    ctx.lineTo(-br * 0.66 - wisp * 0.6, br * 0.92);
    ctx.quadraticCurveTo(-br * 0.88, br * 0.14, -br * 0.54, -br * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = enraged ? '#f472b6' : '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Dark void cowl opening + stark pale ghostly skull mask
    ctx.fillStyle = '#09071a';
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.72);
    ctx.lineTo(br * 0.36, -br * 0.12);
    ctx.lineTo(br * 0.22, br * 0.28);
    ctx.lineTo(-br * 0.22, br * 0.28);
    ctx.lineTo(-br * 0.36, -br * 0.12);
    ctx.closePath();
    ctx.fill();

    // Piercing neon-cyan phantom slit eyes
    ctx.fillStyle = enraged ? '#f472b6' : '#67e8f9';
    ctx.beginPath();
    ctx.ellipse(-br * 0.16, -br * 0.16, br * 0.1, br * 0.06, 0.22, 0, Math.PI * 2);
    ctx.ellipse(br * 0.16, -br * 0.16, br * 0.1, br * 0.06, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(-br * 0.16, -br * 0.16, 1.8, 0, Math.PI * 2);
    ctx.arc(br * 0.16, -br * 0.16, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (chefe.tipo === 'hidra') {
    // --- PÂNTANO: HIDRA DO PÂNTANO (coiled toxic emerald serpent base with 3 snapping viper heads!) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.15, 0, 0, br * 1.72);
    aura.addColorStop(0, enraged ? 'rgba(182, 255, 86, 0.44)' : 'rgba(62, 232, 138, 0.34)');
    aura.addColorStop(1, 'rgba(30, 160, 90, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.72, 0, Math.PI * 2);
    ctx.fill();

    // Thick coiled emerald-teal lower tail ring
    const coilG = ctx.createLinearGradient(-br, br * 0.2, br, br * 0.9);
    coilG.addColorStop(0, '#14532d');
    coilG.addColorStop(0.5, '#16a34a');
    coilG.addColorStop(1, '#052e16');
    ctx.fillStyle = coilG;
    ctx.beginPath();
    ctx.ellipse(0, br * 0.56, br * 0.95, br * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Three sinuous serpentine necks & distinct triangular viper heads!
    const heads: {ox: number; oy: number; scale: number; phase: number; tilt: number}[] = [
      {ox: -br * 0.72, oy: -br * 0.42, scale: 0.76, phase: 0, tilt: -0.32},
      {ox: br * 0.72, oy: -br * 0.42, scale: 0.76, phase: 2.1, tilt: 0.32},
      {ox: 0, oy: -br * 0.78, scale: 1.0, phase: 4.2, tilt: 0},
    ];
    heads.forEach((h) => {
      const swayX = Math.sin(agora / 190 + h.phase) * 3.5;
      const swayY = Math.cos(agora / 230 + h.phase) * 2.5;
      const hx = h.ox + swayX;
      const hy = h.oy + swayY;

      // Muscular scaly serpent neck curving from coiled base
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 7.5 * h.scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(h.ox * 0.25, br * 0.46);
      ctx.quadraticCurveTo(h.ox * 0.85, br * 0.05, hx, hy);
      ctx.stroke();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.6 * h.scale;
      ctx.beginPath();
      ctx.moveTo(h.ox * 0.25 - 1.2, br * 0.44);
      ctx.quadraticCurveTo(h.ox * 0.85 - 1.2, br * 0.05, hx - 1.2, hy);
      ctx.stroke();

      // Triangular cobra-hooded serpent head with fangs & forked tongue
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(h.tilt + swayX * 0.04);
      ctx.scale(h.scale, h.scale);

      const hg = ctx.createLinearGradient(0, -br * 0.38, 0, br * 0.38);
      hg.addColorStop(0, enraged ? '#bef264' : '#6ee7b7');
      hg.addColorStop(0.55, '#15803d');
      hg.addColorStop(1, '#064e3b');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(0, -br * 0.44);
      ctx.lineTo(br * 0.42, -br * 0.08);
      ctx.lineTo(br * 0.26, br * 0.34);
      ctx.lineTo(0, br * 0.42);
      ctx.lineTo(-br * 0.26, br * 0.34);
      ctx.lineTo(-br * 0.42, -br * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#bbf7d0';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Venomous glowing amber eyes + flickering forked tongue
      ctx.fillStyle = enraged ? '#ff2a55' : '#fde047';
      ctx.beginPath();
      ctx.ellipse(-br * 0.16, -br * 0.06, 2.8, 1.8, -0.25, 0, Math.PI * 2);
      ctx.ellipse(br * 0.16, -br * 0.06, 2.8, 1.8, 0.25, 0, Math.PI * 2);
      ctx.fill();
      if (Math.sin(agora / 120 + h.phase) > 0.15) {
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, br * 0.38);
        ctx.lineTo(0, br * 0.62);
        ctx.lineTo(-3, br * 0.74);
        ctx.moveTo(0, br * 0.62);
        ctx.lineTo(3, br * 0.74);
        ctx.stroke();
      }
      ctx.restore();
    });
  } else if (chefe.tipo === 'prisma') {
    // --- CRISTAL: SOBERANO PRISMA (levitating faceted octahedron crystal monolith with orbiting diamond wings) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.1, 0, 0, br * 1.75);
    aura.addColorStop(0, 'rgba(216, 128, 255, 0.44)');
    aura.addColorStop(0.55, 'rgba(94, 234, 212, 0.2)');
    aura.addColorStop(1, 'rgba(120, 40, 220, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.75, 0, Math.PI * 2);
    ctx.fill();

    // Rotating sacred-geometry diamond halo ring
    ctx.save();
    ctx.rotate(agora / 850);
    ctx.strokeStyle = enraged ? 'rgba(255, 118, 212, 0.68)' : 'rgba(103, 232, 249, 0.62)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const px = Math.cos(a) * br * 1.24;
      const py = Math.sin(a) * br * 1.24;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Twin levitating angular crystal blade wings flanking body
    const wingBob = Math.sin(agora / 210) * 3;
    [-1, 1].forEach((side) => {
      const wg = ctx.createLinearGradient(side * br * 0.5, -br * 0.6, side * br * 1.18, br * 0.6);
      wg.addColorStop(0, '#67e8f9');
      wg.addColorStop(0.55, '#a855f7');
      wg.addColorStop(1, '#3b0764');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(side * br * 0.56, -br * 0.2 + wingBob);
      ctx.lineTo(side * br * 1.22, -br * 0.72 + wingBob);
      ctx.lineTo(side * br * 0.98, br * 0.36 + wingBob);
      ctx.lineTo(side * br * 0.54, br * 0.44 + wingBob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fae8ff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    // Multi-faceted crystalline diamond-octahedron torso (zero circles!)
    ctx.scale(breathe, 1 / breathe);
    const cg = ctx.createLinearGradient(-br, -br, br, br);
    cg.addColorStop(0, '#f5d0fe');
    cg.addColorStop(0.35, enraged ? '#f43f5e' : '#c084fc');
    cg.addColorStop(0.7, '#6d28d9');
    cg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0, -br * 1.06);
    ctx.lineTo(br * 0.68, -br * 0.22);
    ctx.lineTo(br * 0.46, br * 0.62);
    ctx.lineTo(0, br * 1.02);
    ctx.lineTo(-br * 0.46, br * 0.62);
    ctx.lineTo(-br * 0.68, -br * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Inner translucent bevel facets
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.moveTo(0, -br * 1.04);
    ctx.lineTo(-br * 0.66, -br * 0.22);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    // Glowing single diamond prism eye core
    ctx.fillStyle = '#090418';
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.28);
    ctx.lineTo(br * 0.34, 0);
    ctx.lineTo(0, br * 0.28);
    ctx.lineTo(-br * 0.34, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = enraged ? '#ff3864' : '#67e8f9';
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.16);
    ctx.lineTo(br * 0.18, 0);
    ctx.lineTo(0, br * 0.16);
    ctx.lineTo(-br * 0.18, 0);
    ctx.closePath();
    ctx.fill();
  } else if (chefe.tipo === 'sol') {
    // --- RUÍNAS: TOTEM SOLAR (winged golden-obsidian Sun Idol pillar with serrated rotating solar crown) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.15, 0, 0, br * 1.72);
    aura.addColorStop(0, enraged ? 'rgba(255, 128, 32, 0.45)' : 'rgba(255, 214, 72, 0.38)');
    aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.72, 0, Math.PI * 2);
    ctx.fill();

    // Rotating serrated golden Aztec Sun-Ray Halo behind mask
    ctx.save();
    ctx.rotate(agora / 1100);
    const rays = 10;
    ctx.fillStyle = enraged ? '#fb923c' : '#fde047';
    for (let r = 0; r < rays; r++) {
      const a = (r / rays) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-br * 0.16, -br * 0.72);
      ctx.lineTo(0, -br * 1.24);
      ctx.lineTo(br * 0.16, -br * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Flapping carved turquoise-and-gold stone wings
    const flap = Math.sin(agora / 170) * 0.16;
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side * br * 0.56, -br * 0.08);
      ctx.rotate(side * (-0.18 + flap));
      const wg = ctx.createLinearGradient(0, -br * 0.4, side * br * 0.85, br * 0.4);
      wg.addColorStop(0, '#eab308');
      wg.addColorStop(0.5, '#14b8a6');
      wg.addColorStop(1, '#115e59');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, -br * 0.36);
      ctx.lineTo(side * br * 0.82, -br * 0.58);
      ctx.lineTo(side * br * 0.68, br * 0.16);
      ctx.lineTo(side * br * 0.24, br * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    });

    // Stepped trapezoidal obsidian-gold idol monolith mask body (distinct temple silhouette!)
    const tg = ctx.createLinearGradient(-br, -br * 0.7, br, br * 0.9);
    tg.addColorStop(0, '#fde047');
    tg.addColorStop(0.42, enraged ? '#dc2626' : '#b45309');
    tg.addColorStop(1, '#292524');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-br * 0.72, -br * 0.74);
    ctx.lineTo(br * 0.72, -br * 0.74);
    ctx.lineTo(br * 0.6, br * 0.78);
    ctx.lineTo(-br * 0.6, br * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Carved inner obsidian face plate & blazing sunstone eyes + stepped fangs
    ctx.fillStyle = '#1c1917';
    retRedondo(ctx, -br * 0.48, -br * 0.46, br * 0.96, br * 0.96, 4);
    ctx.fill();
    ctx.fillStyle = enraged ? '#ff2a55' : '#38bdf8';
    ctx.fillRect(-br * 0.36, -br * 0.24, br * 0.24, br * 0.14);
    ctx.fillRect(br * 0.12, -br * 0.24, br * 0.24, br * 0.14);
    ctx.fillStyle = '#fef08a';
    for (let t = -2; t <= 2; t++) {
      ctx.fillRect(t * br * 0.15 - 2.2, br * 0.18, 4.4, br * 0.2);
    }
  } else if (chefe.tipo === 'leviata') {
    // --- ABISMO: LEVIATÃ ABISSAL (sleek bioluminescent deep-sea dragon with glowing fins & angler lure) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.15, 0, 0, br * 1.75);
    aura.addColorStop(0, enraged ? 'rgba(56, 189, 248, 0.5)' : 'rgba(6, 182, 212, 0.36)');
    aura.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.75, 0, Math.PI * 2);
    ctx.fill();
    // Side abyssal fins
    const flap = Math.sin(agora / 160) * 0.18;
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side * br * 0.45, 0);
      ctx.rotate(side * flap);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.78)';
      ctx.beginPath();
      ctx.moveTo(0, -br * 0.25);
      ctx.lineTo(side * br * 0.95, -br * 0.45);
      ctx.lineTo(side * br * 0.72, br * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    // Armoured midnight-teal serpent head
    const lg = ctx.createLinearGradient(-br, -br * 0.7, br, br * 0.8);
    lg.addColorStop(0, '#67e8f9');
    lg.addColorStop(0.45, '#0e7490');
    lg.addColorStop(1, '#082f49');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.95);
    ctx.lineTo(br * 0.65, -br * 0.2);
    ctx.lineTo(br * 0.42, br * 0.82);
    ctx.lineTo(0, br * 0.98);
    ctx.lineTo(-br * 0.42, br * 0.82);
    ctx.lineTo(-br * 0.65, -br * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a5f3fc';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Angler bioluminescent lure above brow
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.85);
    ctx.quadraticCurveTo(br * 0.25, -br * 1.25, 0, -br * 1.25);
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(0, -br * 1.25, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Glowing cyan eyes
    ctx.fillStyle = enraged ? '#fb7185' : '#67e8f9';
    ctx.beginPath();
    ctx.arc(-br * 0.24, -br * 0.14, 3.2, 0, Math.PI * 2);
    ctx.arc(br * 0.24, -br * 0.14, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (chefe.tipo === 'kitsune') {
    // --- SAKURA: KITSUNE ESPIRITUAL (white-pink spirit fox with 5 fanning tails & floating petal orbs) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.1, 0, 0, br * 1.75);
    aura.addColorStop(0, 'rgba(244, 114, 182, 0.42)');
    aura.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.75, 0, Math.PI * 2);
    ctx.fill();
    // 5 fanning spirit fox tails behind head
    for (let t = -2; t <= 2; t++) {
      const a = t * 0.42 + Math.sin(agora / 260 + t) * 0.08;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = Math.abs(t) % 2 === 0 ? '#fff1f5' : '#fbcfe8';
      ctx.beginPath();
      ctx.ellipse(0, -br * 0.68, br * 0.2, br * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Fox mask face & tall pointed ears
    ctx.fillStyle = '#fff1f5';
    ctx.beginPath();
    ctx.moveTo(0, br * 0.72);
    ctx.lineTo(br * 0.64, -br * 0.12);
    ctx.lineTo(br * 0.48, -br * 0.92);
    ctx.lineTo(br * 0.16, -br * 0.44);
    ctx.lineTo(-br * 0.16, -br * 0.44);
    ctx.lineTo(-br * 0.48, -br * 0.92);
    ctx.lineTo(-br * 0.64, -br * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#db2777';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Crimson kitsune markings & golden eyes
    ctx.fillStyle = enraged ? '#ef4444' : '#db2777';
    ctx.beginPath();
    ctx.ellipse(-br * 0.24, -br * 0.08, 3.6, 2, 0.3, 0, Math.PI * 2);
    ctx.ellipse(br * 0.24, -br * 0.08, 3.6, 2, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (chefe.tipo === 'virus') {
    // --- CYBER: VÍRUS CORROMPIDO (rotating neon hexagon cyber-core with orbiting firewall spikes) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.1, 0, 0, br * 1.75);
    aura.addColorStop(0, 'rgba(0, 245, 212, 0.42)');
    aura.addColorStop(1, 'rgba(244, 63, 142, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.rotate(-agora / 380);
    ctx.strokeStyle = enraged ? '#f43f8e' : '#00f5d4';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const vx = Math.cos(a) * br * 1.05;
      const vy = Math.sin(a) * br * 1.05;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    // Dark diamond cyber core
    ctx.fillStyle = '#090d24';
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.85);
    ctx.lineTo(br * 0.72, 0);
    ctx.lineTo(0, br * 0.85);
    ctx.lineTo(-br * 0.72, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f43f8e';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Digital visor eyes
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(-br * 0.36, -br * 0.14, br * 0.26, br * 0.14);
    ctx.fillRect(br * 0.1, -br * 0.14, br * 0.26, br * 0.14);
  } else if (chefe.tipo === 'grifo') {
    // --- NUVENS: GRIFO CELESTE (winged golden sky eagle-lion crest with sweeping feather wings) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.1, 0, 0, br * 1.75);
    aura.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.75, 0, Math.PI * 2);
    ctx.fill();
    const wingBeat = Math.sin(agora / 130) * 0.22;
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side * br * 0.42, -br * 0.1);
      ctx.rotate(side * (-0.25 + wingBeat));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -br * 0.25);
      ctx.lineTo(side * br * 1.05, -br * 0.65);
      ctx.lineTo(side * br * 0.78, br * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    });
    // Sunlit golden griffin torso & sharp eagle beak
    const gg = ctx.createLinearGradient(-br, -br, br, br);
    gg.addColorStop(0, '#fef08a');
    gg.addColorStop(0.55, '#eab308');
    gg.addColorStop(1, '#a16207');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.moveTo(0, -br * 0.88);
    ctx.lineTo(br * 0.62, -br * 0.16);
    ctx.lineTo(br * 0.42, br * 0.72);
    ctx.lineTo(-br * 0.42, br * 0.72);
    ctx.lineTo(-br * 0.62, -br * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(-br * 0.22, -br * 0.22, 2.8, 0, Math.PI * 2);
    ctx.arc(br * 0.22, -br * 0.22, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(-br * 0.16, 0);
    ctx.lineTo(br * 0.16, 0);
    ctx.lineTo(0, br * 0.34);
    ctx.closePath();
    ctx.fill();
  } else {
    // --- RELÓGIO: AUTÔMATO DE BRONZE (rotating brass-gear colossus with glowing furnace eye) ---
    const aura = ctx.createRadialGradient(0, 0, br * 0.1, 0, 0, br * 1.72);
    aura.addColorStop(0, 'rgba(245, 158, 11, 0.42)');
    aura.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.72, 0, Math.PI * 2);
    ctx.fill();
    // Spinning giant brass cogwheel halo behind head
    ctx.save();
    ctx.rotate(agora / 650);
    ctx.fillStyle = '#d97706';
    for (let t = 0; t < 8; t++) {
      const a = (t / 8) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-br * 0.14, -br * 1.14, br * 0.28, br * 0.32);
      ctx.restore();
    }
    ctx.restore();
    // Riveted octagonal bronze furnace head
    const ag = ctx.createLinearGradient(-br, -br, br, br);
    ag.addColorStop(0, '#fcd34d');
    ag.addColorStop(0.5, '#b45309');
    ag.addColorStop(1, '#451a03');
    ctx.fillStyle = ag;
    retRedondo(ctx, -br * 0.72, -br * 0.74, br * 1.44, br * 1.44, 6);
    ctx.fill();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Glowing steam-furnace eye core
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(0, -br * 0.04, br * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = enraged ? '#ef4444' : '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, -br * 0.04, br * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Floating 3D-framed themed HP bar
  const bw = T * 1.12;
  const bh = 6;
  const bx0 = bx - bw / 2;
  const by0 = liftY - br * 1.24 - 14;
  ctx.fillStyle = 'rgba(0,0,0,.7)';
  retRedondo(ctx, bx0 - 1, by0 - 1, bw + 2, bh + 2, 3);
  ctx.fill();
  ctx.fillStyle = barColor;
  retRedondo(ctx, bx0, by0, Math.max(0, bw * (chefe.vida / 3)), bh, 2.5);
  ctx.fill();
}

function isOnRotatedRect(
  px: number,
  py: number,
  cx: number,
  cy: number,
  hw: number,
  hh: number,
  angle: number,
): boolean {
  const dx = px - cx;
  const dy = py - cy;
  const c = Math.cos(-angle);
  const s = Math.sin(-angle);
  const lx = dx * c - dy * s;
  const ly = dx * s + dy * c;
  return Math.abs(lx) <= hw && Math.abs(ly) <= hh;
}

function ellipseWaterDepth(
  px: number,
  py: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angle: number,
): number {
  const dx = px - cx;
  const dy = py - cy;
  const c = Math.cos(-angle);
  const s = Math.sin(-angle);
  const lx = (dx * c - dy * s) / rx;
  const ly = (dx * s + dy * c) / ry;
  const d2 = lx * lx + ly * ly;
  if (d2 >= 1) return 0;
  return Math.min(1, Math.pow(1 - d2, 0.62) * 1.15);
}

function cubicBezierDist(
  px: number,
  py: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  steps = 26,
): number {
  let minD2 = Infinity;
  let prevX = x0;
  let prevY = y0;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const cx = mt * mt * mt * x0 + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x3;
    const cy = mt * mt * mt * y0 + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y3;
    const vx = cx - prevX;
    const vy = cy - prevY;
    const len2 = vx * vx + vy * vy || 1;
    const u = Math.max(0, Math.min(1, ((px - prevX) * vx + (py - prevY) * vy) / len2));
    const qx = prevX + u * vx;
    const qy = prevY + u * vy;
    const d2 = (px - qx) * (px - qx) + (py - qy) * (py - qy);
    if (d2 < minD2) minD2 = d2;
    prevX = cx;
    prevY = cy;
  }
  return Math.sqrt(minD2);
}

// Returns 0 (dry land) to 1 (deep center) matching exact painted water coordinates in desenharChao
function sampleWaterDepth(
  cenNome: string,
  lx: number,
  ly: number,
  LW: number,
  LH: number,
  T: number,
): number {
  if (cenNome === 'Campo') {
    // Timber footbridge stays dry above the brook
    if (isOnRotatedRect(lx, ly, LW * 0.79, LH * 0.61, 21, 17, -0.62)) return 0;
    const d = cubicBezierDist(
      lx,
      ly,
      LW * 0.62,
      LH + 20,
      LW * 0.7,
      LH * 0.72,
      LW * 0.94,
      LH * 0.56,
      LW + 24,
      LH * 0.34,
    );
    const hw = Math.max(13.5, T * 0.68);
    if (d >= hw) return 0;
    return Math.min(1, Math.pow(1 - d / hw, 0.7) * 1.12);
  }
  if (cenNome === 'Deserto') {
    const oasR = Math.max(36, T * 1.9);
    const d1 = ellipseWaterDepth(lx, ly, LW * 0.19, LH * 0.82, oasR, oasR * 0.68, -0.25);
    const spR = Math.max(22, T * 1.1);
    const d2 = ellipseWaterDepth(lx, ly, LW * 0.72, LH * 0.27, spR * 0.9, spR * 0.62, 0.3);
    return Math.max(d1, d2);
  }
  if (cenNome === 'Neve') {
    // Frosted timber bridge stays dry above the glacial river
    if (isOnRotatedRect(lx, ly, LW * 0.44, LH * 0.52, 20, 17, 0.55)) return 0;
    const dRiver = cubicBezierDist(
      lx,
      ly,
      -18,
      LH * 0.28,
      LW * 0.28,
      LH * 0.36,
      LW * 0.58,
      LH * 0.72,
      LW + 22,
      LH * 0.64,
    );
    const hw = Math.max(15, T * 0.74);
    const rDepth = dRiver < hw ? Math.min(1, Math.pow(1 - dRiver / hw, 0.7) * 1.05) : 0;
    const ipR = Math.max(28, T * 1.4);
    const pDepth = ellipseWaterDepth(lx, ly, LW * 0.72, LH * 0.27, ipR * 0.92, ipR * 0.64, -0.22);
    return Math.max(rDepth, pDepth);
  }
  if (cenNome === 'Lava') {
    // Obsidian stone bridge stays dry above the magma river
    if (isOnRotatedRect(lx, ly, LW * 0.52, LH * 0.45, 27, 17, 0.45)) return 0;
    const dRiver = cubicBezierDist(
      lx,
      ly,
      LW * 0.16,
      -18,
      LW * 0.08,
      LH * 0.32,
      LW * 0.92,
      LH * 0.56,
      LW * 0.78,
      LH + 20,
    );
    const hw = Math.max(17, T * 0.82);
    const rDepth = dRiver < hw ? Math.min(1, Math.pow(1 - dRiver / hw, 0.68) * 1.08) : 0;
    const calR = Math.max(30, T * 1.48);
    const pDepth = ellipseWaterDepth(lx, ly, LW * 0.7, LH * 0.28, calR, calR * 0.68, 0.2);
    return Math.max(rDepth, pDepth);
  }
  if (cenNome === 'Noturno') {
    const pondR = Math.max(38, T * 1.95);
    return ellipseWaterDepth(lx, ly, LW * 0.28, LH * 0.34, pondR, pondR * 0.68, -0.25);
  }
  if (cenNome === 'Pântano') {
    if (isOnRotatedRect(lx, ly, LW * 0.52, LH * 0.54, 22, 14, -0.48)) return 0;
    const bog1R = Math.max(36, T * 1.9);
    const bog2R = Math.max(32, T * 1.65);
    const d1 = ellipseWaterDepth(lx, ly, LW * 0.34, LH * 0.36, bog1R, bog1R * 0.68, -0.22);
    const d2 = ellipseWaterDepth(lx, ly, LW * 0.7, LH * 0.72, bog2R, bog2R * 0.68, 0.28);
    return Math.max(d1, d2);
  }
  if (cenNome === 'Cristal') {
    if (isOnRotatedRect(lx, ly, LW * 0.5, LH * 0.5, 24, 14, -0.62)) return 0;
    const d = cubicBezierDist(
      lx,
      ly,
      LW * 0.84,
      -18,
      LW * 0.68,
      LH * 0.44,
      LW * 0.34,
      LH * 0.58,
      LW * 0.16,
      LH + 18,
    );
    const hw = Math.max(16, T * 0.78);
    return d < hw ? Math.min(1, Math.pow(1 - d / hw, 0.7) * 1.08) : 0;
  }
  if (cenNome === 'Ruínas') {
    const by = LH * 0.7;
    const hwR = Math.max(58, T * 3.0) / 2;
    const hhR = Math.max(34, T * 1.75) / 2;
    const nx1 = Math.abs(lx - LW * 0.28) / hwR;
    const nx2 = Math.abs(lx - LW * 0.72) / hwR;
    const ny = Math.abs(ly - by) / hhR;
    const d1 = nx1 < 1 && ny < 1 ? Math.min(1, (1 - Math.max(nx1, ny)) * 2.2) : 0;
    const d2 = nx2 < 1 && ny < 1 ? Math.min(1, (1 - Math.max(nx2, ny)) * 2.2) : 0;
    return Math.max(d1, d2);
  }
  if (cenNome === 'Abismo') {
    if (isOnRotatedRect(lx, ly, LW * 0.52, LH * 0.52, 24, 14, 0.48)) return 0;
    const d = cubicBezierDist(lx, ly, LW * 0.18, LH + 18, LW * 0.32, LH * 0.62, LW * 0.72, LH * 0.42, LW * 0.86, -18);
    const hw = Math.max(16, T * 0.78);
    return d < hw ? Math.min(1, Math.pow(1 - d / hw, 0.7) * 1.1) : 0;
  }
  if (cenNome === 'Sakura') {
    const rx = Math.max(38, T * 1.95);
    const d1 = ellipseWaterDepth(lx, ly, LW * 0.66, LH * 0.36, rx, rx * 0.68, -0.22);
    const r2 = Math.max(26, T * 1.35);
    const d2 = ellipseWaterDepth(lx, ly, LW * 0.28, LH * 0.74, r2, r2, 0);
    return Math.max(d1, d2);
  }
  if (cenNome === 'Cyber') {
    if (isOnRotatedRect(lx, ly, LW * 0.5, LH * 0.5, 26, 15, 0.15)) return 0;
    const d = cubicBezierDist(lx, ly, LW * 0.2, -18, LW * 0.22, LH * 0.46, LW * 0.78, LH * 0.54, LW * 0.8, LH + 18);
    const hw = Math.max(15, T * 0.75);
    return d < hw ? Math.min(1, Math.pow(1 - d / hw, 0.7) * 1.08) : 0;
  }
  if (cenNome === 'Nuvens') {
    if (isOnRotatedRect(lx, ly, LW * 0.5, LH * 0.5, 24, 15, 0.62)) return 0;
    const d = cubicBezierDist(lx, ly, -18, LH * 0.35, LW * 0.35, LH * 0.28, LW * 0.65, LH * 0.72, LW + 18, LH * 0.62);
    const hw = Math.max(16, T * 0.78);
    return d < hw ? Math.min(1, Math.pow(1 - d / hw, 0.7) * 1.08) : 0;
  }
  if (cenNome === 'Relógio') {
    const rx = Math.max(36, T * 1.85);
    const d1 = ellipseWaterDepth(lx, ly, LW * 0.3, LH * 0.32, rx, rx * 0.68, 0.12);
    const hwR = Math.max(54, T * 2.8) / 2;
    const hhR = Math.max(32, T * 1.6) / 2;
    const nx = Math.abs(lx - LW * 0.72) / hwR;
    const ny = Math.abs(ly - LH * 0.72) / hhR;
    const d2 = nx < 1 && ny < 1 ? Math.min(1, (1 - Math.max(nx, ny)) * 2.2) : 0;
    return Math.max(d1, d2);
  }
  return 0;
}

function drawGroundTracks(
  ctx: CanvasRenderingContext2D,
  tracks: GroundTrack[] | undefined,
  cenNome: string,
  metrics: BoardMetrics,
  agora: number,
): void {
  if (!tracks || tracks.length === 0) return;
  const {T, COLS, ROWS, ox, oy} = metrics;
  const LW = T * COLS;
  const LH = T * ROWS;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < tracks.length; i++) {
    const tr = tracks[i];
    const a = Math.max(0, Math.min(1, tr.vida));
    if (a <= 0.02) continue;

    // Inside water bodies, render expanding concentric surface ripples instead of dirt/sand tracks!
    const wd = sampleWaterDepth(cenNome, tr.x - ox, tr.y - oy, LW, LH, T);
    if (wd > 0.08) {
      const expand = 1 - a;
      const rx = T * (0.28 + expand * 0.66);
      const ry = T * (0.2 + expand * 0.48);
      const ringColor =
        cenNome === 'Lava'
          ? `rgba(255, 198, 72, ${a * 0.64})`
          : cenNome === 'Noturno'
            ? `rgba(148, 232, 255, ${a * 0.52})`
            : cenNome === 'Neve'
              ? `rgba(235, 250, 255, ${a * 0.58})`
              : cenNome === 'Pântano'
                ? `rgba(196, 248, 92, ${a * 0.56})`
                : cenNome === 'Cristal'
                  ? `rgba(244, 138, 224, ${a * 0.56})`
                  : cenNome === 'Abismo' || cenNome === 'Cyber'
                    ? `rgba(34, 245, 232, ${a * 0.62})`
                    : cenNome === 'Relógio'
                      ? `rgba(253, 224, 71, ${a * 0.6})`
                      : `rgba(230, 252, 255, ${a * 0.54})`;
      ctx.save();
      ctx.translate(tr.x, tr.y);
      ctx.rotate(tr.ang);
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = Math.max(0.8, (cenNome === 'Lava' ? 2.1 : 1.8) * a);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (expand > 0.14 && expand < 0.78) {
        ctx.strokeStyle =
          cenNome === 'Lava'
            ? `rgba(255, 92, 24, ${(a * 0.48).toFixed(3)})`
            : ringColor.replace(/[\d.]+\)$/, `${(a * 0.34).toFixed(3)})`);
        ctx.lineWidth = Math.max(0.6, 1.15 * a);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.64, ry * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      continue;
    }

    ctx.save();
    ctx.translate(tr.x, tr.y);
    ctx.rotate(tr.ang);

    if (cenNome === 'Campo') {
      // Flattened darker turf groove pressed by the snake
      ctx.fillStyle = `rgba(34, 62, 16, ${a * 0.24})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.48, T * 0.30, 0, 0, Math.PI * 2);
      ctx.fill();
      // Pressed parted grass blades along both edges leaning outward
      ctx.strokeStyle = `rgba(116, 174, 62, ${a * 0.38})`;
      ctx.lineWidth = 1.25;
      [-1, 1].forEach((side) => {
        const yEdge = side * T * 0.28;
        ctx.beginPath();
        ctx.moveTo(-T * 0.16, yEdge);
        ctx.lineTo(-T * 0.26, yEdge + side * T * 0.18);
        ctx.moveTo(T * 0.12, yEdge);
        ctx.lineTo(T * 0.04, yEdge + side * T * 0.2);
        ctx.stroke();
      });
    } else if (cenNome === 'Deserto' || cenNome === 'Sakura') {
      // Authentic sidewinder sand/zen-gravel groove
      ctx.fillStyle = cenNome === 'Sakura' ? `rgba(146, 98, 92, ${a * 0.24})` : `rgba(146, 88, 34, ${a * 0.26})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.48, T * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cenNome === 'Sakura' ? `rgba(255, 224, 236, ${a * 0.4})` : `rgba(255, 224, 164, ${a * 0.36})`;
      ctx.beginPath();
      ctx.ellipse(0, -T * 0.24 + 2, T * 0.42, T * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cenNome === 'Sakura' ? `rgba(168, 108, 102, ${a * 0.22})` : `rgba(168, 108, 46, ${a * 0.24})`;
      ctx.beginPath();
      ctx.ellipse(0, T * 0.28 + 2, T * 0.42, T * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (cenNome === 'Neve' || cenNome === 'Nuvens') {
      ctx.fillStyle = cenNome === 'Nuvens' ? `rgba(125, 211, 252, ${a * 0.26})` : `rgba(88, 134, 178, ${a * 0.30})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.50, T * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${a * 0.52})`;
      ctx.beginPath();
      ctx.ellipse(0, -T * 0.27 + 2, T * 0.46, T * 0.13, 0, 0, Math.PI * 2);
      ctx.ellipse(0, T * 0.30 + 2, T * 0.46, T * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (cenNome === 'Lava') {
      // Scorched obsidian trail with cooling orange magma glow fading over time
      ctx.fillStyle = `rgba(10, 6, 6, ${a * 0.36})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.46, T * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      if (a > 0.25) {
        const ember = (a - 0.25) * 0.55 * (0.75 + Math.sin(agora / 160 + i) * 0.25);
        ctx.strokeStyle = `rgba(255, 118, 28, ${ember})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-T * 0.24, 1);
        ctx.lineTo(0, 3);
        ctx.lineTo(T * 0.22, -1);
        ctx.stroke();
      }
    } else if (cenNome === 'Pântano') {
      ctx.fillStyle = `rgba(10, 26, 16, ${a * 0.34})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.48, T * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(116, 248, 168, ${a * 0.34})`;
      ctx.beginPath();
      ctx.arc(-T * 0.15, -T * 0.2, 1.3, 0, Math.PI * 2);
      ctx.arc(T * 0.15, T * 0.2, 1.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (cenNome === 'Cristal') {
      ctx.fillStyle = `rgba(16, 8, 38, ${a * 0.3})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.46, T * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(218, 148, 255, ${a * 0.45})`;
      ctx.beginPath();
      ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (cenNome === 'Ruínas' || cenNome === 'Relógio') {
      ctx.fillStyle = `rgba(48, 34, 16, ${a * 0.28})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.46, T * 0.27, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(245, 198, 86, ${a * 0.36})`;
      ctx.beginPath();
      ctx.ellipse(0, -T * 0.24 + 2, T * 0.38, T * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (cenNome === 'Cyber' || cenNome === 'Abismo') {
      ctx.fillStyle = `rgba(2, 10, 28, ${a * 0.34})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.46, T * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cenNome === 'Cyber' ? `rgba(0, 245, 212, ${a * 0.46})` : `rgba(34, 211, 238, ${a * 0.44})`;
      ctx.beginPath();
      ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(6, 10, 30, ${a * 0.32})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.46, T * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      const dew = a * (0.4 + Math.sin(agora / 280 + i * 1.1) * 0.25);
      ctx.fillStyle = `rgba(130, 224, 255, ${dew * 0.55})`;
      ctx.beginPath();
      ctx.arc(-T * 0.14, -T * 0.2, 1.35, 0, Math.PI * 2);
      ctx.arc(T * 0.14, T * 0.22, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
  ctx.restore();
}

function drawSnakeWaterSubmersion(ctx: CanvasRenderingContext2D, data: RenderPayload): void {
  const {cobra, cobraAnt, progresso, metrics, agora, cenarioAtual, dir} = data;
  if (!cobra || cobra.length === 0) return;
  const cenNome = CENARIOS[cenarioAtual].nome;

  const {T, COLS, ROWS, ox, oy} = metrics;
  const LW = T * COLS;
  const LH = T * ROWS;
  const t = Math.min(1, progresso);
  const e = t * t * (3 - 2 * t);

  const pts = cobra.map((b, i) => {
    const rawA = cobraAnt[i] || b;
    const a = Math.abs(b.x - rawA.x) > 2 || Math.abs(b.y - rawA.y) > 2 ? b : rawA;
    return {
      x: ox + (a.x + (b.x - a.x) * e) * T + T / 2,
      y: oy + (a.y + (b.y - a.y) * e) * T + T / 2,
    };
  });
  const n = pts.length;
  const depths = pts.map((p) => sampleWaterDepth(cenNome, p.x - ox, p.y - oy, LW, LH, T));
  if (!depths.some((d) => d > 0.06)) return;

  // Biome-specific fluid/lava palette for realistic 3D submersion & refraction
  const waterTintRGB =
    cenNome === 'Lava'
      ? '255, 82, 16'
      : cenNome === 'Campo'
        ? '34, 148, 178'
        : cenNome === 'Deserto'
          ? '26, 168, 182'
          : cenNome === 'Neve' || cenNome === 'Nuvens'
            ? '96, 182, 232'
            : cenNome === 'Pântano'
              ? '96, 154, 28'
              : cenNome === 'Cristal'
                ? '208, 42, 156'
                : cenNome === 'Ruínas'
                  ? '36, 174, 164'
                  : cenNome === 'Abismo' || cenNome === 'Cyber'
                    ? '6, 182, 212'
                    : cenNome === 'Sakura'
                      ? '2, 132, 199'
                      : cenNome === 'Relógio'
                        ? '245, 158, 11'
                        : '24, 92, 158';
  const rimRGB =
    cenNome === 'Lava' || cenNome === 'Relógio'
      ? '255, 224, 108'
      : cenNome === 'Noturno'
        ? '148, 232, 255'
        : cenNome === 'Neve' || cenNome === 'Nuvens'
          ? '242, 252, 255'
          : cenNome === 'Pântano'
            ? '202, 248, 92'
            : cenNome === 'Cristal'
              ? '130, 232, 255'
              : cenNome === 'Abismo' || cenNome === 'Cyber'
                ? '103, 232, 249'
                : '225, 252, 255';
  const respira = 1 + Math.sin(agora / 600) * 0.014;
  const larg = (i: number) =>
    T * (0.86 - 0.42 * Math.pow(i / Math.max(1, n - 1), 1.38)) * (i === 0 ? 1.07 : 1) * respira;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Expanding ambient ripples wrapping around every submerged segment
  for (let i = n - 1; i >= 0; i--) {
    const wd = depths[i];
    if (wd <= 0.08) continue;
    const p = pts[i];
    const w = larg(i);
    const wavePhase = ((agora / 680 + i * 0.27) % 1);
    const rScale = 0.65 + wavePhase * 0.85;
    const rAlpha = (1 - wavePhase) * (0.28 + wd * 0.28);
    ctx.strokeStyle = `rgba(${rimRGB}, ${rAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(0.8, 1.55 * (1 - wavePhase));
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + T * 0.04, w * rScale * 0.88, w * rScale * 0.64, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 2. Translucent water sheet draped RIGHT OVER the submerged body capsules (head snout/eyes stay above surface!)
  for (let i = n - 1; i >= 1; i--) {
    const d0 = depths[i - 1];
    const d1 = depths[i];
    const dMax = Math.max(d0, d1);
    if (dMax <= 0.06) continue;
    // Slightly gentler tint right behind the neck so the head emerges cleanly out of the water
    const neckFade = i === 1 ? 0.56 : 1;
    const alpha = Math.min(0.58, (0.22 + dMax * 0.36) * neckFade);

    const p0 = pts[i - 1];
    const p1 = pts[i];
    const w = larg(i);
    const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    if (segLen > T * 2.5) continue;
    const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    const dip = T * (i === 1 ? 0.06 : 0.025) * dMax;

    ctx.save();
    ctx.translate((p0.x + p1.x) / 2, (p0.y + p1.y) / 2 + dip);
    ctx.rotate(ang);

    const rx = segLen / 2 + w * 0.38;
    const ry = w * 0.56;

    // Submerged refraction veil tinting the scales beneath the water surface
    const g = ctx.createLinearGradient(0, -ry, 0, ry);
    g.addColorStop(0, `rgba(${waterTintRGB}, ${(alpha * 0.55).toFixed(3)})`);
    g.addColorStop(0.45, `rgba(${waterTintRGB}, ${(alpha * 0.88).toFixed(3)})`);
    g.addColorStop(1, `rgba(${waterTintRGB}, ${(alpha * 1.15).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated caustic / sunlit surface sheen ribbon gliding across the submerged back
    const shimmer = 0.24 + Math.sin(agora / 260 + i * 1.1) * 0.14;
    ctx.strokeStyle = `rgba(${rimRGB}, ${(shimmer * neckFade).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.1, w * 0.12);
    ctx.beginPath();
    const waveOff = Math.sin(agora / 210 + i * 0.9) * ry * 0.18;
    ctx.moveTo(-rx * 0.55, -ry * 0.18 + waveOff);
    ctx.quadraticCurveTo(0, -ry * 0.42 - waveOff * 0.5, rx * 0.55, -ry * 0.08 + waveOff);
    ctx.stroke();

    // Lower waterline foam meniscus clinging softly along the flank edge
    if (dMax > 0.16) {
      ctx.strokeStyle = `rgba(${rimRGB}, ${(0.42 * dMax).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, ry * 0.18, rx * 0.92, ry * 0.86, 0, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
    }

    // Neve extra: crisp semi-translucent glacial ice shards / slush glimmer on top of the submerged snake
    if (cenNome === 'Neve' && i % 2 === 0 && dMax > 0.2) {
      ctx.fillStyle = 'rgba(240, 252, 255, 0.52)';
      ctx.beginPath();
      ctx.moveTo(-w * 0.22, -ry * 0.18);
      ctx.lineTo(w * 0.05, -ry * 0.36);
      ctx.lineTo(w * 0.22, -ry * 0.08);
      ctx.lineTo(-w * 0.06, ry * 0.04);
      ctx.closePath();
      ctx.fill();
    }

    // Lava extra: glowing molten magma convection veil + floating cooled basalt crust plates & golden ember glints
    if (cenNome === 'Lava' && dMax > 0.14) {
      ctx.fillStyle = `rgba(255, 190, 56, ${(0.22 * dMax).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, ry * 0.06, rx * 0.72, ry * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      if (i % 2 === 0 && dMax > 0.22) {
        ctx.fillStyle = 'rgba(34, 22, 20, 0.74)';
        ctx.beginPath();
        ctx.moveTo(-w * 0.2, -ry * 0.14);
        ctx.lineTo(w * 0.06, -ry * 0.32);
        ctx.lineTo(w * 0.24, -ry * 0.04);
        ctx.lineTo(-w * 0.04, ry * 0.08);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 168, 52, 0.78)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // 3. Water entry collar, directional V-wake bow wave & tiny curling splash droplets around the raised head!
  const headD = depths[0];
  if (headD > 0.08) {
    const hp = pts[0];
    const hang = Math.atan2(dir.y, dir.x);
    const hw = larg(0);

    ctx.save();
    ctx.translate(hp.x, hp.y + T * 0.03);
    ctx.rotate(hang);

    // Subtle wet waterline tint hugging only the very bottom chin/jaw so eyes stay totally clear & dry
    ctx.fillStyle = `rgba(${waterTintRGB}, ${(0.22 + headD * 0.22).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(-hw * 0.08, 0, hw * 0.54, hw * 0.52, 0, Math.PI * 0.45, Math.PI * 1.55);
    ctx.fill();

    // Crisp V-shaped bow wave parting around the snake's neck & head
    const bowPulse = Math.sin(agora / 120) * 1.4;
    ctx.strokeStyle = `rgba(${rimRGB}, ${(0.58 + headD * 0.28).toFixed(3)})`;
    ctx.lineWidth = 2.0;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(hw * 0.36, side * hw * 0.16);
      ctx.quadraticCurveTo(
        -hw * 0.05,
        side * (hw * 0.58 + bowPulse * 0.5),
        -hw * 0.72,
        side * (hw * 0.88 + bowPulse),
      );
      ctx.stroke();

      // Secondary trailing wake line
      ctx.strokeStyle = `rgba(${rimRGB}, 0.36)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.08, side * hw * 0.34);
      ctx.quadraticCurveTo(-hw * 0.52, side * hw * 0.72, -hw * 1.05, side * hw * 1.06);
      ctx.stroke();

      // Tiny lively splash droplets flicking off both flanks
      ctx.strokeStyle = `rgba(${rimRGB}, ${(0.58 + headD * 0.28).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      const dropPhase = (agora / 220 + (side > 0 ? 0.5 : 0)) % 1;
      const dxD = -hw * 0.15 - dropPhase * hw * 0.55;
      const dyD = side * (hw * 0.52 + dropPhase * hw * 0.48);
      ctx.fillStyle = `rgba(${rimRGB}, ${((1 - dropPhase) * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dxD, dyD, 1.3 + (1 - dropPhase) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // 4. Dry-to-wet shoreline splash ring wherever the snake crosses the edge into/out of water
  for (let i = 0; i < n - 1; i++) {
    const crossed = (depths[i] > 0.08) !== (depths[i + 1] > 0.08);
    if (!crossed) continue;
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    const ring = 0.5 + ((agora / 340 + i * 0.2) % 0.5);
    ctx.strokeStyle = `rgba(${rimRGB}, ${(0.72 - (ring - 0.5)).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(mx, my + 2, larg(i) * ring * 1.15, larg(i) * ring * 0.78, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSnakeGroundInteraction(ctx: CanvasRenderingContext2D, data: RenderPayload): void {
  const {cobra, cobraAnt, progresso, metrics, agora, cenarioAtual} = data;
  if (!cobra || cobra.length === 0) return;
  const {T, COLS, ROWS, ox, oy} = metrics;
  const LW = T * COLS;
  const LH = T * ROWS;
  const cenNome = CENARIOS[cenarioAtual].nome;

  const t = Math.min(1, progresso);
  const e = t * t * (3 - 2 * t);

  ctx.save();
  ctx.lineCap = 'round';

  // Touching grass blades / sand grains / snow lips / ember sparks / moonlit dew brushing the snake's lower flanks
  const step = cobra.length > 26 ? 2 : 1;
  for (let i = 0; i < cobra.length; i += step) {
    const rawA = cobraAnt[i] || cobra[i];
    const b = cobra[i];
    const a = Math.abs(b.x - rawA.x) > 2 || Math.abs(b.y - rawA.y) > 2 ? b : rawA;
    const px = ox + (a.x + (b.x - a.x) * e) * T + T / 2;
    const py = oy + (a.y + (b.y - a.y) * e) * T + T / 2;
    // Skip dry terrain contact tufts when the segment is swimming inside water!
    if (sampleWaterDepth(cenNome, px - ox, py - oy, LW, LH, T) > 0.12) continue;
    const cellSeed = Math.round(b.x) * 31 + Math.round(b.y) * 97 + i * 13;
    const rng = mulberry32(cellSeed);
    const sway = Math.sin(agora / 320 + cellSeed) * 1.8;

    const tailFactor = 1 - i / Math.max(1, cobra.length - 1);
    const w = T * (0.86 - 0.42 * Math.pow(1 - tailFactor, 1.38));

    if (cenNome === 'Campo') {
      // Dynamic grass blades curling right up OVER the snake's lower curved belly edge!
      const blades = i === 0 ? 3 : 2;
      for (let k = 0; k < blades; k++) {
        const bx = px + (rng() - 0.5) * w * 0.92;
        const by = py + w * 0.28 + rng() * 3.5;
        const h = (i === 0 ? 6.5 : 5) + rng() * 4.5;
        const bend = (bx - px) * 0.22 + sway;
        ctx.strokeStyle = k % 2 === 0 ? 'rgba(138, 206, 72, 0.88)' : 'rgba(84, 146, 38, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx, by + 2);
        ctx.quadraticCurveTo(bx + bend * 0.35, by - h * 0.5, bx + bend, by - h);
        ctx.stroke();
      }
    } else if (cenNome === 'Deserto') {
      // Displaced golden sand grains & subtle dust lip clinging to the snake's lower flank
      ctx.fillStyle = 'rgba(248, 212, 148, 0.62)';
      for (let k = 0; k < 2; k++) {
        const sx = px + (rng() - 0.5) * w * 0.95;
        const sy = py + w * 0.26 + rng() * 3;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 3.2 + rng() * 2.5, 1.4 + rng() * 0.8, (rng() - 0.5) * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (i <= 2) {
        ctx.fillStyle = 'rgba(255, 228, 178, 0.45)';
        ctx.beginPath();
        ctx.arc(px + (rng() - 0.5) * w * 1.1, py + w * 0.22 + Math.sin(agora / 90 + i) * 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cenNome === 'Neve') {
      // Crisp pushed snow powder overlapping the snake's lower side as it plows through!
      ctx.fillStyle = 'rgba(250, 254, 255, 0.82)';
      ctx.beginPath();
      ctx.ellipse(px - w * 0.22 + sway * 0.15, py + w * 0.26, 4.2 + rng() * 2.5, 2.0 + rng() * 1.0, -0.18, 0, Math.PI * 2);
      ctx.ellipse(px + w * 0.24 - sway * 0.15, py + w * 0.28, 3.6 + rng() * 2.2, 1.8 + rng() * 0.9, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (cenNome === 'Lava') {
      // Hot ember sparks & warm fiery dust curling off the snake's contact edge
      if (rng() > 0.45) {
        const spark = 0.55 + Math.sin(agora / 120 + cellSeed) * 0.4;
        ctx.fillStyle = `rgba(255, 175, 58, ${spark * 0.78})`;
        ctx.beginPath();
        ctx.arc(px + (rng() - 0.5) * w * 0.9, py + w * 0.24 - (agora / 25 + cellSeed) % 6, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cenNome === 'Pântano') {
      // Swamp marsh reeds & glowing green spore mist brushing the snake flanks
      const bx = px + (rng() - 0.5) * w * 0.88;
      const by = py + w * 0.26 + rng() * 3;
      const h = 5 + rng() * 4;
      ctx.strokeStyle = 'rgba(72, 164, 96, 0.78)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx, by + 2);
      ctx.quadraticCurveTo(bx + sway * 0.5, by - h * 0.5, bx + sway, by - h);
      ctx.stroke();
    } else if (cenNome === 'Cristal') {
      // Tiny amethyst crystal sparkles flicking off snake belly contact
      if (rng() > 0.45) {
        const g = 0.5 + Math.sin(agora / 160 + cellSeed) * 0.38;
        ctx.fillStyle = `rgba(218, 152, 255, ${g})`;
        ctx.beginPath();
        ctx.arc(px + (rng() - 0.5) * w * 0.85, py + w * 0.25, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cenNome === 'Ruínas') {
      // Creeping moss vines & sunlit sandstone dust motes brushing flanks
      ctx.fillStyle = 'rgba(116, 174, 62, 0.68)';
      ctx.beginPath();
      ctx.ellipse(px + (rng() - 0.5) * w * 0.75, py + w * 0.26, 3.2, 1.5, (rng() - 0.5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Noturno: moonlit twilight grass blades & soft glowing dew touching the snake
      const bx = px + (rng() - 0.5) * w * 0.88;
      const by = py + w * 0.26 + rng() * 3;
      const h = 4.5 + rng() * 4;
      ctx.strokeStyle = 'rgba(92, 146, 224, 0.72)';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(bx, by + 2);
      ctx.quadraticCurveTo(bx + sway * 0.5, by - h * 0.5, bx + sway, by - h);
      ctx.stroke();
      if (rng() > 0.55) {
        ctx.fillStyle = `rgba(148, 244, 255, ${0.45 + Math.sin(agora / 220 + cellSeed) * 0.35})`;
        ctx.beginPath();
        ctx.arc(bx + sway, by - h, 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawBiomeCanopies(
  ctx: CanvasRenderingContext2D,
  cen: ScenarioDef,
  data: RenderPayload,
  agora: number,
): void {
  const {metrics, cobra, cobraAnt, progresso} = data;
  const {T, COLS, ROWS, ox, oy} = metrics;
  const LW = T * COLS;
  const LH = T * ROWS;
  const atmo = getBiomeAtmo(cen.nome);

  const tProg = Math.min(1, progresso);
  const ease = tProg * tProg * (3 - 2 * tProg);
  const snakeWorldPts: Vec2[] = cobra
    ? cobra.map((seg, idx) => {
        const rawA = cobraAnt[idx] || seg;
        const a = Math.abs(seg.x - rawA.x) > 2 || Math.abs(seg.y - rawA.y) > 2 ? seg : rawA;
        return {
          x: (a.x + (seg.x - a.x) * ease) * T + T / 2,
          y: (a.y + (seg.y - a.y) * ease) * T + T / 2,
        };
      })
    : [];

  // Track active apples, coins, bonus items & boss so canopies gracefully clear/fade and project colored glow signals
  type TrackedBeacon = {
    x: number;
    y: number;
    rgb: string;
    coreHex: string;
    kind: 'apple' | 'gold' | 'boss';
    coverCount: number;
  };
  const trackedItems: TrackedBeacon[] = [];
  const headPt = cobra && cobra.length > 0 ? {x: cobra[0].x * T + T / 2, y: cobra[0].y * T + T / 2} : null;
  const pushTracked = (
    pos: Vec2 | null | undefined,
    rgb: string,
    coreHex: string,
    kind: 'apple' | 'gold' | 'boss',
  ) => {
    if (pos) {
      trackedItems.push({
        x: pos.x * T + T / 2,
        y: pos.y * T + T / 2,
        rgb,
        coreHex,
        kind,
        coverCount: 0,
      });
    }
  };
  pushTracked(data.comida, '255, 72, 72', '#ff9e9e', 'apple');
  if (data.falsa) {
    const fx = data.falsa.x * T + T / 2;
    const fy = data.falsa.y * T + T / 2;
    const detectRange = data.upgrades?.detector ? 4.5 : 2.5;
    const perto = headPt !== null && Math.hypot(fx - headPt.x, fy - headPt.y) < T * detectRange;
    pushTracked(
      data.falsa,
      perto ? '196, 86, 255' : '255, 72, 72',
      perto ? '#e9b8ff' : '#ff9e9e',
      'apple',
    );
  }
  pushTracked(data.verde, '72, 240, 118', '#b8ffca', 'apple');
  pushTracked(data.moeda, '255, 214, 58', '#fff2a6', 'gold');
  pushTracked(data.dourada, '255, 214, 58', '#fff2a6', 'gold');
  pushTracked(data.fantasma, '145, 235, 255', '#e2fcff', 'apple');
  pushTracked(data.chuvaMoedaItem, '255, 214, 58', '#fff5b8', 'gold');
  data.moedasExtras?.forEach((c) => pushTracked(c, '255, 214, 58', '#fff2a6', 'gold'));
  pushTracked(data.chefe, '255, 92, 56', '#ffc299', 'boss');

  // Returns dynamic canopy opacity + whether the snake is currently passing underneath
  const checkUnder = (cx: number, cy: number, rad: number, baseAlpha: number): {alpha: number; shadow: boolean} => {
    let headUnder = false;
    let bodyUnder = false;
    let itemUnder = false;
    for (let i = 0; i < snakeWorldPts.length; i++) {
      const pt = snakeWorldPts[i];
      if (Math.hypot(pt.x - cx, pt.y - cy) < rad * 1.12) {
        if (i <= 1) {
          headUnder = true;
          break;
        }
        bodyUnder = true;
      }
    }
    for (let i = 0; i < trackedItems.length; i++) {
      const item = trackedItems[i];
      if (Math.hypot(item.x - cx, item.y - cy) < rad * 1.24) {
        item.coverCount += 1;
        itemUnder = true;
      }
    }
    let alpha = baseAlpha;
    if (itemUnder) alpha = Math.min(alpha, 0.25);
    if (headUnder) alpha = Math.min(alpha, 0.42);
    else if (bodyUnder) alpha = Math.min(alpha, 0.56);
    return {alpha, shadow: headUnder || bodyUnder};
  };

  const paintDappledShadow = (cx: number, cy: number, rad: number) => {
    ctx.save();
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, 0.28)`;
    for (let i = 0; i < snakeWorldPts.length; i++) {
      const pt = snakeWorldPts[i];
      if (Math.hypot(pt.x - cx, pt.y - cy) < rad * 1.05) {
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y - T * 0.06, T * 0.42, T * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  ctx.save();
  ctx.translate(ox, oy);

  if (cen.nome === 'Campo') {
    const trBase = Math.max(24, T * 1.15);
    const trees: [number, number, number, number, boolean][] = [
      [12, 14, trBase * 1.25, 0, false],
      [46, 8, trBase * 0.86, 0.8, false],
      [8, 52, trBase * 0.9, 0, false],
      [LW - 12, 14, trBase * 1.2, 0, false],
      [LW - 46, 10, trBase * 0.84, 0.8, false],
      [LW - 6, 56, trBase * 0.85, 0, false],
      [10, LH - 14, trBase * 1.22, 0, false],
      [48, LH - 8, trBase * 0.82, 0.8, false],
      [LW - 10, LH - 14, trBase * 1.28, 0, false],
      [LW - 44, LH - 12, trBase * 0.85, 0, false],
      [6, LH * 0.52, trBase * 0.86, 0, false],
      [LW - 6, LH * 0.14, trBase * 0.78, 0.8, false],
      // Interior shade oaks the snake glides directly underneath!
      [LW * 0.24, LH * 0.54, Math.max(20, T * 0.88), 0.2, true],
      [LW * 0.76, LH * 0.26, Math.max(19, T * 0.82), 0.8, true],
    ];
    trees.forEach(([tx, ty, tr, warm, interior], idx) => {
      const sway = Math.sin(agora / 950 + idx * 1.4) * (interior ? 1.8 : 1.1);
      const st = checkUnder(tx, ty - tr * 0.14, tr * 1.05, interior ? 0.82 : 0.94);
      if (st.shadow) paintDappledShadow(tx, ty - tr * 0.14, tr * 1.05);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawOakTree(ctx, tx + sway, ty, tr, mulberry32(101 + idx * 71), warm, 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Deserto') {
    const oasX = LW * 0.19;
    const oasY = LH * 0.82;
    const oasR = Math.max(36, T * 1.9);
    const pR = Math.max(22, T * 1.05);
    const palms: [number, number, number, boolean][] = [
      [oasX - oasR * 0.85, oasY - oasR * 0.25, pR * 1.1, false],
      [oasX + oasR * 0.65, oasY + oasR * 0.52, pR * 0.96, false],
      [oasX - oasR * 0.22, oasY + oasR * 0.66, pR * 0.82, false],
      [LW * 0.74, LH * 0.27, pR * 0.92, true],
      [LW * 0.34, LH * 0.44, pR * 0.84, true],
    ];
    palms.forEach(([px, py, pr, interior], idx) => {
      const sway = Math.sin(agora / 780 + idx * 1.9) * 2.4;
      const st = checkUnder(px, py - pr * 0.1, pr * 1.08, interior ? 0.82 : 0.92);
      if (st.shadow) paintDappledShadow(px, py - pr * 0.1, pr * 1.08);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawPalmTree(ctx, px + sway, py, pr, mulberry32(202 + idx * 89), 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Neve') {
    const pSize = Math.max(24, T * 1.15);
    const pines: [number, number, number, boolean][] = [
      [12, 16, pSize * 1.28, false],
      [48, 10, pSize * 0.9, false],
      [10, 56, pSize * 0.88, false],
      [LW - 14, 16, pSize * 1.25, false],
      [LW - 50, 12, pSize * 0.86, false],
      [LW - 8, 58, pSize * 0.92, false],
      [12, LH - 16, pSize * 1.24, false],
      [50, LH - 10, pSize * 0.88, false],
      [LW - 12, LH - 16, pSize * 1.3, false],
      [LW - 48, LH - 10, pSize * 0.85, false],
      [LW - 8, LH * 0.38, pSize * 0.82, false],
      [8, LH * 0.68, pSize * 0.84, false],
      [LW * 0.22, LH * 0.44, Math.max(18, T * 0.78), true],
      [LW * 0.78, LH * 0.46, Math.max(18, T * 0.76), true],
    ];
    pines.forEach(([px, py, pr, interior], idx) => {
      const sway = Math.sin(agora / 1100 + idx * 1.2) * 1.1;
      const st = checkUnder(px, py - pr * 0.12, pr * 1.0, interior ? 0.86 : 0.96);
      if (st.shadow) paintDappledShadow(px, py - pr * 0.12, pr * 1.0);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawPineTree(ctx, px + sway, py, pr, mulberry32(303 + idx * 67), 'snow', 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Lava') {
    const cragBase = Math.max(22, T * 1.05);
    const crags: [number, number, number, boolean][] = [
      [12, 14, cragBase * 1.3, false],
      [48, 12, cragBase * 0.82, false],
      [LW - 12, 14, cragBase * 1.25, false],
      [LW - 10, 56, cragBase * 0.85, false],
      [12, LH - 14, cragBase * 1.22, false],
      [50, LH - 10, cragBase * 0.82, false],
      [LW - 14, LH - 14, cragBase * 1.32, false],
      [8, LH * 0.48, cragBase * 0.88, false],
      [LW - 8, LH * 0.52, cragBase * 0.86, false],
      [LW * 0.76, LH * 0.48, 16, true],
      [LW * 0.34, LH * 0.82, 14, true],
    ];
    crags.forEach(([lx, ly, lr, interior], idx) => {
      const st = checkUnder(lx, ly - lr * 0.2, lr * 0.92, interior ? 0.88 : 0.96);
      if (st.shadow) paintDappledShadow(lx, ly - lr * 0.2, lr * 0.92);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawVolcanicCrag(ctx, lx, ly, lr, mulberry32(404 + idx * 73), 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Pântano') {
    const cBase = Math.max(22, T * 1.08);
    const cypresses: [number, number, number, boolean][] = [
      [12, 14, cBase * 1.24, false],
      [LW - 12, 14, cBase * 1.22, false],
      [12, LH - 14, cBase * 1.24, false],
      [LW - 12, LH - 14, cBase * 1.26, false],
      [LW * 0.22, LH * 0.64, Math.max(18, T * 0.86), true],
      [LW * 0.78, LH * 0.28, Math.max(18, T * 0.84), true],
    ];
    cypresses.forEach(([px, py, pr, interior], idx) => {
      const sway = Math.sin(agora / 920 + idx * 1.6) * 1.6;
      const st = checkUnder(px, py - pr * 0.14, pr * 1.02, interior ? 0.82 : 0.94);
      if (st.shadow) paintDappledShadow(px, py - pr * 0.14, pr * 1.02);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawCypressTree(ctx, px + sway, py, pr, mulberry32(606 + idx * 71), 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Cristal') {
    const spBase = Math.max(20, T * 0.96);
    const spires: [number, number, number, boolean][] = [
      [12, 16, spBase * 1.24, false],
      [LW - 12, 16, spBase * 1.22, false],
      [12, LH - 14, spBase * 1.22, false],
      [LW - 12, LH - 14, spBase * 1.26, false],
      [LW * 0.24, LH * 0.28, Math.max(16, T * 0.78), true],
      [LW * 0.76, LH * 0.72, Math.max(16, T * 0.76), true],
    ];
    spires.forEach(([sx, sy, sr, interior], idx) => {
      const st = checkUnder(sx, sy - sr * 0.18, sr * 0.98, interior ? 0.84 : 0.94);
      if (st.shadow) paintDappledShadow(sx, sy - sr * 0.18, sr * 0.98);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawCrystalSpire(ctx, sx, sy, sr, mulberry32(707 + idx * 79), 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Ruínas') {
    const tBase = Math.max(22, T * 1.05);
    const pillars: [number, number, number, boolean][] = [
      [12, 14, tBase * 1.24, false],
      [LW - 12, 14, tBase * 1.24, false],
      [12, LH - 14, tBase * 1.22, false],
      [LW - 12, LH - 14, tBase * 1.22, false],
      [LW * 0.22, LH * 0.32, Math.max(18, T * 0.8), true],
      [LW * 0.78, LH * 0.64, Math.max(18, T * 0.8), true],
    ];
    pillars.forEach(([px, py, pr, interior], idx) => {
      const sway = Math.sin(agora / 980 + idx * 1.4) * 1.2;
      const st = checkUnder(px, py - pr * 0.12, pr * 1.0, interior ? 0.82 : 0.94);
      if (st.shadow) paintDappledShadow(px, py - pr * 0.12, pr * 1.0);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawTempleCanopy(ctx, px + sway, py, pr, mulberry32(808 + idx * 89), 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Abismo') {
    const kBase = Math.max(20, T * 0.96);
    const kelps: [number, number, number, boolean][] = [
      [14, 16, kBase * 1.2, false],
      [LW - 14, 16, kBase * 1.2, false],
      [14, LH - 14, kBase * 1.2, false],
      [LW - 14, LH - 14, kBase * 1.2, false],
      [LW * 0.22, LH * 0.28, Math.max(16, T * 0.78), true],
      [LW * 0.78, LH * 0.72, Math.max(16, T * 0.78), true],
    ];
    kelps.forEach(([kx, ky, kr, interior], idx) => {
      const sway = Math.sin(agora / 740 + idx * 1.5) * 2;
      const st = checkUnder(kx, ky - kr * 0.12, kr, interior ? 0.82 : 0.94);
      if (st.shadow) paintDappledShadow(kx, ky - kr * 0.12, kr);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawAbyssKelp(ctx, kx + sway, ky, kr, mulberry32(909 + idx * 67), 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Sakura') {
    const sBase = Math.max(22, T * 1.05);
    const boughs: [number, number, number, boolean][] = [
      [12, 14, sBase * 1.24, false],
      [LW - 12, 14, sBase * 1.22, false],
      [12, LH - 14, sBase * 1.22, false],
      [LW - 12, LH - 14, sBase * 1.24, false],
      [LW * 0.24, LH * 0.34, Math.max(18, T * 0.82), true],
      [LW * 0.76, LH * 0.74, Math.max(18, T * 0.82), true],
    ];
    boughs.forEach(([sx, sy, sr, interior], idx) => {
      const sway = Math.sin(agora / 880 + idx * 1.3) * 1.6;
      const st = checkUnder(sx, sy - sr * 0.12, sr, interior ? 0.84 : 0.94);
      if (st.shadow) paintDappledShadow(sx, sy - sr * 0.12, sr);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawSakuraBough(ctx, sx + sway, sy, sr, mulberry32(1010 + idx * 71), 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Cyber') {
    const cyBase = Math.max(20, T * 0.95);
    const towers: [number, number, number, boolean][] = [
      [12, 16, cyBase * 1.2, false],
      [LW - 12, 16, cyBase * 1.2, false],
      [12, LH - 14, cyBase * 1.2, false],
      [LW - 12, LH - 14, cyBase * 1.2, false],
      [LW * 0.74, LH * 0.26, Math.max(16, T * 0.76), true],
      [LW * 0.26, LH * 0.74, Math.max(16, T * 0.76), true],
    ];
    towers.forEach(([tx, ty, tr, interior], idx) => {
      const st = checkUnder(tx, ty - tr * 0.12, tr, interior ? 0.82 : 0.94);
      if (st.shadow) paintDappledShadow(tx, ty - tr * 0.12, tr);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawCyberTower(ctx, tx, ty, tr, mulberry32(1111 + idx * 73), 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Nuvens') {
    const clBase = Math.max(22, T * 1.04);
    const spires: [number, number, number, boolean][] = [
      [12, 14, clBase * 1.2, false],
      [LW - 12, 14, clBase * 1.2, false],
      [12, LH - 14, clBase * 1.2, false],
      [LW - 12, LH - 14, clBase * 1.2, false],
      [LW * 0.22, LH * 0.66, Math.max(18, T * 0.8), true],
      [LW * 0.78, LH * 0.3, Math.max(18, T * 0.8), true],
    ];
    spires.forEach(([cx, cy, cr, interior], idx) => {
      const sway = Math.sin(agora / 920 + idx * 1.6) * 1.4;
      const st = checkUnder(cx, cy - cr * 0.12, cr, interior ? 0.86 : 0.96);
      if (st.shadow) paintDappledShadow(cx, cy - cr * 0.12, cr);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawCloudSpire(ctx, cx + sway, cy, cr, mulberry32(1212 + idx * 79), 'canopy');
      ctx.restore();
    });
  } else if (cen.nome === 'Relógio') {
    const ckBase = Math.max(20, T * 0.96);
    const clocks: [number, number, number, boolean][] = [
      [12, 14, ckBase * 1.2, false],
      [LW - 12, 14, ckBase * 1.2, false],
      [12, LH - 14, ckBase * 1.2, false],
      [LW - 12, LH - 14, ckBase * 1.2, false],
      [LW * 0.24, LH * 0.66, Math.max(16, T * 0.78), true],
      [LW * 0.76, LH * 0.28, Math.max(16, T * 0.78), true],
    ];
    clocks.forEach(([tx, ty, tr, interior], idx) => {
      const st = checkUnder(tx, ty - tr * 0.12, tr, interior ? 0.84 : 0.94);
      if (st.shadow) paintDappledShadow(tx, ty - tr * 0.12, tr);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawClockTower(ctx, tx, ty, tr, mulberry32(1313 + idx * 83), 'canopy');
      ctx.restore();
    });
  } else {
    // Noturno: moonlit night pines overhanging perimeter and interior glade
    const nTreeR = Math.max(24, T * 1.15);
    const pines: [number, number, number, boolean][] = [
      [12, 14, nTreeR * 1.28, false],
      [48, 10, nTreeR * 0.86, false],
      [10, 56, nTreeR * 0.88, false],
      [LW - 14, 14, nTreeR * 1.22, false],
      [LW - 46, 10, nTreeR * 0.84, false],
      [LW - 8, 58, nTreeR * 0.88, false],
      [12, LH - 14, nTreeR * 1.26, false],
      [50, LH - 8, nTreeR * 0.85, false],
      [LW - 12, LH - 14, nTreeR * 1.28, false],
      [LW - 48, LH - 10, nTreeR * 0.86, false],
      [6, LH * 0.5, nTreeR * 0.84, false],
      [LW - 6, LH * 0.5, nTreeR * 0.84, false],
      [LW * 0.26, LH * 0.56, Math.max(18, T * 0.82), true],
      [LW * 0.76, LH * 0.26, Math.max(18, T * 0.78), true],
    ];
    pines.forEach(([px, py, pr, interior], idx) => {
      const sway = Math.sin(agora / 1000 + idx * 1.5) * 1.3;
      const st = checkUnder(px, py - pr * 0.12, pr * 1.0, interior ? 0.84 : 0.94);
      if (st.shadow) paintDappledShadow(px, py - pr * 0.12, pr * 1.0);
      ctx.save();
      ctx.globalAlpha = st.alpha;
      drawPineTree(ctx, px + sway, py, pr, mulberry32(505 + idx * 83), 'night', 'canopy');
      ctx.restore();
    });
  }

  // Project luminous colored glow + pulsing signal beacons through canopies for any covered apples/objects/boss
  for (let i = 0; i < trackedItems.length; i++) {
    const item = trackedItems[i];
    if (item.coverCount <= 0) continue;
    const pulse = 0.5 + 0.5 * Math.sin(agora / 220 + i * 1.3);
    const glowR = (item.kind === 'boss' ? T * 1.35 : T * 1.1) * (0.95 + pulse * 0.14);

    ctx.save();
    // 1. Soft colored through-foliage radial bloom
    const bloom = ctx.createRadialGradient(item.x, item.y, glowR * 0.08, item.x, item.y, glowR);
    bloom.addColorStop(0, `rgba(${item.rgb}, ${0.52 + pulse * 0.18})`);
    bloom.addColorStop(0.48, `rgba(${item.rgb}, ${0.24 + pulse * 0.1})`);
    bloom.addColorStop(1, `rgba(${item.rgb}, 0)`);
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(item.x, item.y, glowR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Pulsing indicator ring on the canopy surface
    const ringR = (item.kind === 'boss' ? T * 0.62 : T * 0.44) + pulse * T * 0.12;
    ctx.strokeStyle = `rgba(${item.rgb}, ${0.65 + (1 - pulse) * 0.28})`;
    ctx.lineWidth = Math.max(1.5, T * 0.085);
    ctx.beginPath();
    ctx.arc(item.x, item.y, ringR, 0, Math.PI * 2);
    ctx.stroke();

    if (item.kind === 'boss') {
      ctx.strokeStyle = `rgba(${item.rgb}, ${0.35 + pulse * 0.3})`;
      ctx.lineWidth = Math.max(1.2, T * 0.06);
      ctx.beginPath();
      ctx.arc(item.x, item.y, ringR + T * 0.18, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Crisp center beacon glint (4-point sparkle for golden items, luminous pip for apples/boss)
    if (item.kind === 'gold') {
      const sp = T * (0.24 + pulse * 0.08);
      ctx.fillStyle = item.coreHex;
      ctx.beginPath();
      ctx.moveTo(item.x, item.y - sp);
      ctx.lineTo(item.x + sp * 0.28, item.y - sp * 0.28);
      ctx.lineTo(item.x + sp, item.y);
      ctx.lineTo(item.x + sp * 0.28, item.y + sp * 0.28);
      ctx.lineTo(item.x, item.y + sp);
      ctx.lineTo(item.x - sp * 0.28, item.y + sp * 0.28);
      ctx.lineTo(item.x - sp, item.y);
      ctx.lineTo(item.x - sp * 0.28, item.y - sp * 0.28);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(${item.rgb}, ${0.78 + pulse * 0.2})`;
      ctx.beginPath();
      ctx.arc(item.x, item.y, Math.max(2.6, T * 0.13), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = item.coreHex;
      ctx.beginPath();
      ctx.arc(item.x, item.y, Math.max(1.4, T * 0.065), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

const TELEGRAPH_RGB: Record<BossType, string> = {
  guardiao: '140, 235, 90',
  escorpiao: '255, 196, 64',
  glacial: '120, 228, 255',
  magma: '255, 108, 42',
  espectro: '198, 128, 255',
  hidra: '92, 236, 138',
  prisma: '238, 126, 255',
  sol: '255, 216, 74',
  leviata: '34, 211, 238',
  kitsune: '244, 114, 182',
  virus: '0, 245, 212',
  grifo: '250, 204, 21',
  automato: '245, 158, 11',
};

function drawBossTelegraphs(
  ctx: CanvasRenderingContext2D,
  spots: BossTelegraphCell[] | undefined,
  T: number,
  ox: number,
  oy: number,
  agora: number,
): void {
  if (!spots || spots.length === 0) return;
  ctx.save();
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    const cx = ox + s.x * T + T / 2;
    const cy = oy + s.y * T + T / 2;
    const p = Math.max(0, Math.min(1, s.progress));
    const rgb = TELEGRAPH_RGB[s.tipo] || '255, 96, 72';
    const pulse = 0.65 + 0.35 * Math.sin(agora / 75 + i);

    ctx.fillStyle = `rgba(${rgb}, ${(0.16 + p * 0.24) * pulse})`;
    retRedondo(ctx, ox + s.x * T + 2, oy + s.y * T + 2, T - 4, T - 4, Math.max(3, T * 0.16));
    ctx.fill();

    ctx.strokeStyle = `rgba(${rgb}, ${0.55 + p * 0.4})`;
    ctx.lineWidth = Math.max(1.4, T * 0.075);
    ctx.stroke();

    // Closing reticle ring indicating imminent attack drop
    const ringR = T * (0.48 - p * 0.24);
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2, ringR), 0, Math.PI * 2);
    ctx.stroke();

    // Crisp corner crosshairs
    const ch = T * 0.16;
    ctx.beginPath();
    ctx.moveTo(cx - ch, cy);
    ctx.lineTo(cx + ch, cy);
    ctx.moveTo(cx, cy - ch);
    ctx.lineTo(cx, cy + ch);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGhostOrb3D(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  T: number,
  agora: number,
  atmo: BiomeAtmo,
  shadowOnly: boolean,
): void {
  const r = T * 0.32;
  const floatH = Math.sin(agora / 220) * T * 0.09;
  const footY = my + T * 0.30;
  const liftY = my - T * 0.08 + floatH;

  if (shadowOnly) {
    ctx.fillStyle = `rgba(${atmo.shadowRGB}, ${atmo.castAlpha * 0.72})`;
    ctx.beginPath();
    ctx.ellipse(mx + T * 0.12, footY + T * 0.03, r * 0.72, r * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.save();
  const aura = ctx.createRadialGradient(mx, liftY, r * 0.2, mx, liftY, r * 1.75);
  aura.addColorStop(0, 'rgba(155, 240, 255, 0.56)');
  aura.addColorStop(0.55, 'rgba(148, 130, 255, 0.26)');
  aura.addColorStop(1, 'rgba(148, 130, 255, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(mx, liftY, r * 1.75, 0, Math.PI * 2);
  ctx.fill();

  // Orbital spectral ring
  ctx.save();
  ctx.translate(mx, liftY);
  ctx.rotate(agora / 380);
  ctx.strokeStyle = 'rgba(206, 250, 255, 0.78)';
  ctx.lineWidth = Math.max(1.3, T * 0.055);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.18, r * 0.44, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Translucent spectral sphere
  const orb = ctx.createRadialGradient(mx - r * 0.28, liftY - r * 0.28, r * 0.08, mx, liftY, r);
  orb.addColorStop(0, '#ffffff');
  orb.addColorStop(0.4, '#8ff2ff');
  orb.addColorStop(0.85, '#6b78ff');
  orb.addColorStop(1, 'rgba(105, 85, 240, 0.65)');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(mx, liftY, r * 0.86, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(220, 252, 255, 0.9)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Cute phantom eye glint inside orb
  ctx.fillStyle = 'rgba(22, 34, 68, 0.8)';
  ctx.beginPath();
  ctx.arc(mx - r * 0.22, liftY - r * 0.04, r * 0.12, 0, Math.PI * 2);
  ctx.arc(mx + r * 0.22, liftY - r * 0.04, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCoinRainItem3D(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  T: number,
  agora: number,
  atmo: BiomeAtmo,
  shadowOnly: boolean,
): void {
  if (shadowOnly) {
    drawCoin3D(ctx, mx, my, T * 1.12, agora, atmo, true);
    return;
  }
  const floatH = Math.sin(agora / 210) * T * 0.07;
  // Radiant golden rain halo
  const gr = ctx.createRadialGradient(mx, my + floatH, T * 0.08, mx, my + floatH, T * 0.64);
  gr.addColorStop(0, 'rgba(255, 232, 110, 0.62)');
  gr.addColorStop(1, 'rgba(255, 195, 35, 0)');
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(mx, my + floatH, T * 0.64, 0, Math.PI * 2);
  ctx.fill();

  // Trio of mini stacked gleaming gold coins
  drawCoin3D(ctx, mx - T * 0.16, my + T * 0.05 + floatH, T * 0.72, agora + 180, atmo, false);
  drawCoin3D(ctx, mx + T * 0.16, my + T * 0.05 + floatH, T * 0.72, agora + 360, atmo, false);
  drawCoin3D(ctx, mx, my - T * 0.1 + floatH, T * 0.88, agora, atmo, false);
}

function drawWeatherOverlay(
  ctx: CanvasRenderingContext2D,
  clima: WeatherEventState | null | undefined,
  metrics: BoardMetrics,
  agora: number,
): void {
  if (!clima) return;
  const {T, COLS, ROWS, ox, oy} = metrics;
  const LW = T * COLS;
  const LH = T * ROWS;
  const fade = Math.min(1, clima.ticksLeft / 12, (clima.maxTicks - clima.ticksLeft + 4) / 8);

  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, oy, LW, LH);
  ctx.clip();

  if (clima.kind === 'chuva_verde') {
    ctx.fillStyle = `rgba(38, 185, 110, ${(0.07 * fade).toFixed(3)})`;
    ctx.fillRect(ox, oy, LW, LH);
    ctx.strokeStyle = `rgba(145, 255, 190, ${(0.34 * fade).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 26; i++) {
      const rx = ox + (((i * 97 + agora * 0.16) % (LW + 60)) - 30);
      const ry = oy + (((i * 59 + agora * 0.52) % (LH + 40)) - 20);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 14);
      ctx.stroke();
    }
  } else if (clima.kind === 'nevasca') {
    ctx.fillStyle = `rgba(175, 226, 255, ${(0.08 * fade).toFixed(3)})`;
    ctx.fillRect(ox, oy, LW, LH);
    ctx.fillStyle = `rgba(240, 252, 255, ${(0.55 * fade).toFixed(3)})`;
    for (let i = 0; i < 28; i++) {
      const sx = ox + (((i * 113 + agora * 0.12 + Math.sin(agora / 350 + i) * 14) % (LW + 40)) - 20);
      const sy = oy + (((i * 71 + agora * 0.22) % (LH + 20)) - 10);
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (clima.kind === 'meteoro') {
    ctx.fillStyle = `rgba(255, 112, 42, ${(0.065 * fade).toFixed(3)})`;
    ctx.fillRect(ox, oy, LW, LH);
    for (let i = 0; i < 9; i++) {
      const prog = ((agora / 900 + i * 0.17) % 1);
      const mx = ox + ((i * 89) % LW) + prog * 95;
      const my = oy - 16 + prog * (LH + 32);
      ctx.strokeStyle = `rgba(255, 215, 115, ${((1 - prog) * 0.55 * fade).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx - 22, my - 22);
      ctx.stroke();
    }
  } else {
    // brisa_dourada
    ctx.fillStyle = `rgba(255, 214, 72, ${(0.075 * fade).toFixed(3)})`;
    ctx.fillRect(ox, oy, LW, LH);
    ctx.fillStyle = `rgba(255, 240, 145, ${(0.52 * fade).toFixed(3)})`;
    for (let i = 0; i < 20; i++) {
      const gx = ox + (((i * 83 + agora * 0.08) % (LW + 30)) - 15);
      const gy = oy + ((i * 61 + Math.sin(agora / 400 + i) * 18) % LH);
      ctx.beginPath();
      ctx.arc(gx, gy, 1.6 + (i % 2) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function renderFrame(ctx: CanvasRenderingContext2D, data: RenderPayload): void {
  const {metrics, agora, cenarioAtual, cenarioAnterior, transicao, tremor, zoomChefe, flashTransicao} = data;
  const {W, H, T, ox, oy} = metrics;
  const cen = CENARIOS[cenarioAtual];
  const ant = CENARIOS[cenarioAnterior];
  const atmo = getBiomeAtmo(cen.nome);

  ctx.save();
  if (tremor > 0) {
    ctx.translate((Math.random() - 0.5) * tremor, (Math.random() - 0.5) * tremor);
  }
  if (zoomChefe > 0) {
    const s = 1 + zoomChefe * 0.05;
    ctx.translate(W / 2, H / 2);
    ctx.scale(s, s);
    ctx.translate(-W / 2, -H / 2);
  }

  // Full-bleed biome backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, misturar(ant.fundoA, cen.fundoA, transicao));
  bg.addColorStop(1, misturar(ant.fundoB, cen.fundoB, transicao));
  ctx.fillStyle = bg;
  ctx.fillRect(-20, -20, W + 40, H + 40);

  // 3D extruded diorama cliff slab beneath the arena ground
  drawArena3DBase(ctx, cen, metrics, agora);

  if (transicao < 1) {
    desenharChao(ctx, ant, metrics);
    ctx.globalAlpha = transicao;
    desenharChao(ctx, cen, metrics);
    ctx.globalAlpha = 1;
    desenharBorda(ctx, ant, metrics, agora, 1 - transicao);
    desenharBorda(ctx, cen, metrics, agora, transicao);
  } else {
    desenharChao(ctx, cen, metrics);
    desenharBorda(ctx, cen, metrics, agora, 1);
  }

  // Subtle living atmospheric tint over the ground (sparkling river glints / pulsing magma glow / shifting night aurora)
  if (cen.nome === 'Campo') {
    const LWc = T * metrics.COLS;
    const LHc = T * metrics.ROWS;
    ctx.save();
    for (let g = 0; g < 6; g++) {
      const u = ((agora / 4600 + g / 6) % 1);
      const mu = 1 - u;
      const gx = ox + (mu * mu * mu * (LWc * 0.62) + 3 * mu * mu * u * (LWc * 0.7) + 3 * mu * u * u * (LWc * 0.94) + u * u * u * (LWc + 24));
      const gy = oy + (mu * mu * mu * (LHc + 20) + 3 * mu * mu * u * (LHc * 0.72) + 3 * mu * u * u * (LHc * 0.56) + u * u * u * (LHc * 0.34));
      if (isOnRotatedRect(gx - ox, gy - oy, LWc * 0.79, LHc * 0.61, 22, 18, -0.62)) continue;
      const tw = 0.25 + 0.45 * Math.sin(u * Math.PI);
      ctx.fillStyle = `rgba(232, 252, 255, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 3.6, 1.5, -0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (cen.nome === 'Neve') {
    const LWn = T * metrics.COLS;
    const LHn = T * metrics.ROWS;
    ctx.save();
    for (let g = 0; g < 6; g++) {
      const u = ((agora / 5000 + g / 6) % 1);
      const mu = 1 - u;
      const gx = ox + (mu * mu * mu * -18 + 3 * mu * mu * u * (LWn * 0.28) + 3 * mu * u * u * (LWn * 0.58) + u * u * u * (LWn + 22));
      const gy = oy + (mu * mu * mu * (LHn * 0.28) + 3 * mu * mu * u * (LHn * 0.36) + 3 * mu * u * u * (LHn * 0.72) + u * u * u * (LHn * 0.64));
      if (isOnRotatedRect(gx - ox, gy - oy, LWn * 0.44, LHn * 0.52, 22, 18, 0.55)) continue;
      const tw = 0.3 + 0.48 * Math.sin(u * Math.PI);
      ctx.fillStyle = `rgba(235, 252, 255, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 3.8, 1.5, 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (cen.nome === 'Lava') {
    const LWv = T * metrics.COLS;
    const LHv = T * metrics.ROWS;
    const heat = 0.035 + Math.sin(agora / 650) * 0.022;
    ctx.fillStyle = `rgba(255, 86, 18, ${heat})`;
    ctx.fillRect(ox, oy, LWv, LHv);
    // Flowing molten magma sparks along the river + pulsing caldera glow
    ctx.save();
    for (let g = 0; g < 7; g++) {
      const u = ((agora / 4800 + g / 7) % 1);
      const mu = 1 - u;
      const gx = ox + (mu * mu * mu * (LWv * 0.16) + 3 * mu * mu * u * (LWv * 0.08) + 3 * mu * u * u * (LWv * 0.92) + u * u * u * (LWv * 0.78));
      const gy = oy + (mu * mu * mu * -18 + 3 * mu * mu * u * (LHv * 0.32) + 3 * mu * u * u * (LHv * 0.56) + u * u * u * (LHv + 20));
      if (isOnRotatedRect(gx - ox, gy - oy, LWv * 0.52, LHv * 0.45, 27, 17, 0.45)) continue;
      const tw = 0.35 + 0.5 * Math.sin(u * Math.PI);
      ctx.fillStyle = `rgba(255, 224, 98, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 4.2, 2.0, 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    const calX = ox + LWv * 0.7;
    const calY = oy + LHv * 0.28;
    const calPulse = 0.16 + Math.sin(agora / 520) * 0.09;
    const calG = ctx.createRadialGradient(calX, calY, 2, calX, calY, Math.max(28, T * 1.4));
    calG.addColorStop(0, `rgba(255, 232, 118, ${calPulse.toFixed(3)})`);
    calG.addColorStop(1, 'rgba(255, 110, 18, 0)');
    ctx.fillStyle = calG;
    ctx.beginPath();
    ctx.arc(calX, calY, Math.max(28, T * 1.4), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (cen.nome === 'Noturno') {
    const auX = ox + (0.5 + Math.sin(agora / 2200) * 0.3) * (T * metrics.COLS);
    const auG = ctx.createRadialGradient(auX, oy + T * 2, 10, auX, oy + T * 2, T * metrics.COLS * 0.6);
    auG.addColorStop(0, 'rgba(52, 206, 224, 0.065)');
    auG.addColorStop(0.5, 'rgba(38, 128, 220, 0.045)');
    auG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = auG;
    ctx.fillRect(ox, oy, T * metrics.COLS, T * metrics.ROWS);
  } else if (cen.nome === 'Pântano') {
    const mist = 0.035 + Math.sin(agora / 850) * 0.018;
    ctx.fillStyle = `rgba(148, 204, 52, ${mist})`;
    ctx.fillRect(ox, oy, T * metrics.COLS, T * metrics.ROWS);
  } else if (cen.nome === 'Cristal') {
    const prX = ox + (0.5 + Math.cos(agora / 1900) * 0.25) * (T * metrics.COLS);
    const prG = ctx.createRadialGradient(prX, oy + T * 4, 12, prX, oy + T * 4, T * metrics.COLS * 0.65);
    prG.addColorStop(0, 'rgba(236, 72, 153, 0.07)');
    prG.addColorStop(0.5, 'rgba(56, 189, 248, 0.05)');
    prG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = prG;
    ctx.fillRect(ox, oy, T * metrics.COLS, T * metrics.ROWS);
  } else if (cen.nome === 'Ruínas') {
    const sunG = ctx.createLinearGradient(ox, oy, ox + T * metrics.COLS, oy + T * metrics.ROWS);
    sunG.addColorStop(0, 'rgba(255, 224, 118, 0.07)');
    sunG.addColorStop(0.55, 'rgba(255, 210, 96, 0.02)');
    sunG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(ox, oy, T * metrics.COLS, T * metrics.ROWS);
  } else if (cen.nome === 'Abismo') {
    const abG = ctx.createRadialGradient(
      ox + (0.5 + Math.sin(agora / 1800) * 0.25) * (T * metrics.COLS),
      oy + T * 5,
      8,
      ox + T * 6,
      oy + T * 5,
      T * metrics.COLS * 0.65,
    );
    abG.addColorStop(0, 'rgba(34, 211, 238, 0.065)');
    abG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = abG;
    ctx.fillRect(ox, oy, T * metrics.COLS, T * metrics.ROWS);
  } else if (cen.nome === 'Cyber') {
    const pulse = 0.03 + Math.sin(agora / 480) * 0.02;
    ctx.fillStyle = `rgba(0, 245, 212, ${pulse})`;
    ctx.fillRect(ox, oy, T * metrics.COLS, T * metrics.ROWS);
  } else if (cen.nome === 'Sakura' || cen.nome === 'Nuvens') {
    const bloom = 0.045 + Math.sin(agora / 780) * 0.02;
    ctx.fillStyle = cen.nome === 'Sakura' ? `rgba(251, 182, 206, ${bloom})` : `rgba(254, 240, 138, ${bloom})`;
    ctx.fillRect(ox, oy, T * metrics.COLS, T * metrics.ROWS);
  } else if (cen.nome === 'Relógio') {
    const brass = 0.04 + Math.sin(agora / 620) * 0.02;
    ctx.fillStyle = `rgba(245, 158, 11, ${brass})`;
    ctx.fillRect(ox, oy, T * metrics.COLS, T * metrics.ROWS);
  }

  // Persistent realistic tracks carved/pressed into the terrain behind the snake (or water ripples inside lakes/rivers!)
  drawGroundTracks(ctx, data.rastroChao, cen.nome, metrics, agora);

  // Boss power danger telegraphs projected cleanly on the terrain grid
  drawBossTelegraphs(ctx, data.telegraphSpots, T, ox, oy, agora);

  // Midground ambient particles ON TOP of the arena terrain (beneath 3D objects/snake)
  desenharAmbiente(ctx, data.ambiente, agora, 0);

  if (data.cobra && !data.cobraDespedacada) {
    const pulso = 1 + Math.sin(agora / 150) * 0.07;

    // 1. ALL GROUND SHADOWS & REAR SEATING COLLARS FIRST (so shadows sit cleanly on terrain, never on objects)
    data.paredes.forEach((p) => desenharParede(ctx, p, cen, metrics, agora, 'shadow'));
    if (data.comida) desenharMaca(ctx, ox + data.comida.x * T + T / 2, oy + data.comida.y * T + T / 2, pulso, 'normal', data, true);
    if (data.falsa) desenharMaca(ctx, ox + data.falsa.x * T + T / 2, oy + data.falsa.y * T + T / 2, pulso, 'falsa', data, true);
    if (data.verde) desenharMaca(ctx, ox + data.verde.x * T + T / 2, oy + data.verde.y * T + T / 2, pulso, 'verde', data, true);
    if (data.moeda) drawCoin3D(ctx, ox + data.moeda.x * T + T / 2, oy + data.moeda.y * T + T / 2, T, agora, atmo, true);
    if (data.dourada) desenharMaca(ctx, ox + data.dourada.x * T + T / 2, oy + data.dourada.y * T + T / 2, pulso, 'dourada', data, true);
    if (data.fantasma) drawGhostOrb3D(ctx, ox + data.fantasma.x * T + T / 2, oy + data.fantasma.y * T + T / 2, T, agora, atmo, true);
    if (data.chuvaMoedaItem) drawCoinRainItem3D(ctx, ox + data.chuvaMoedaItem.x * T + T / 2, oy + data.chuvaMoedaItem.y * T + T / 2, T, agora, atmo, true);
    data.moedasExtras?.forEach((c) => drawCoin3D(ctx, ox + c.x * T + T / 2, oy + c.y * T + T / 2, T * 0.9, agora, atmo, true));
    if (data.chefe) drawBoss3D(ctx, data.chefe, T, ox, oy, agora, atmo, true);
    desenharCobra(ctx, data, true);

    // 2. Y-SORTED 3D WALLS / BOULDERS (drawn before collectibles so no tall rock can hide an apple or coin behind it)
    const sortedWalls = [...data.paredes].sort((a, b) => a.y - b.y);
    sortedWalls.forEach((p) => desenharParede(ctx, p, cen, metrics, agora, 'full'));

    // 3. COHESIVE 3D LIFTED SNAKE BODY + WATER SUBMERSION/WAKE + REAL-TIME GROUND CONTACT
    desenharCobra(ctx, data, false);
    drawSnakeWaterSubmersion(ctx, data);
    drawSnakeGroundInteraction(ctx, data);

    // 4. COLLECTIBLES & BOSS (above walls & snake so rocks never swallow items behind them, BELOW tree canopies!)
    const itemQueue: {sortY: number; draw: () => void}[] = [];
    if (data.comida) {
      const mx = ox + data.comida.x * T + T / 2;
      const my = oy + data.comida.y * T + T / 2;
      itemQueue.push({
        sortY: data.comida.y,
        draw: () => desenharMaca(ctx, mx, my, pulso, 'normal', data, false),
      });
    }
    if (data.falsa) {
      const mx = ox + data.falsa.x * T + T / 2;
      const my = oy + data.falsa.y * T + T / 2;
      itemQueue.push({
        sortY: data.falsa.y,
        draw: () => desenharMaca(ctx, mx, my, pulso, 'falsa', data, false),
      });
    }
    if (data.verde) {
      const mx = ox + data.verde.x * T + T / 2;
      const my = oy + data.verde.y * T + T / 2;
      itemQueue.push({
        sortY: data.verde.y,
        draw: () => desenharMaca(ctx, mx, my, pulso, 'verde', data, false),
      });
    }
    if (data.moeda) {
      const mx = ox + data.moeda.x * T + T / 2;
      const my = oy + data.moeda.y * T + T / 2;
      itemQueue.push({
        sortY: data.moeda.y,
        draw: () => drawCoin3D(ctx, mx, my, T, agora, atmo, false),
      });
    }
    if (data.dourada) {
      const mx = ox + data.dourada.x * T + T / 2;
      const my = oy + data.dourada.y * T + T / 2;
      const r = T * 0.38 + Math.sin(agora / 120) * T * 0.05;
      itemQueue.push({
        sortY: data.dourada.y,
        draw: () => {
          const gr = ctx.createRadialGradient(mx, my - T * 0.04, 0, mx, my - T * 0.04, r * 1.7);
          gr.addColorStop(0, 'rgba(255,240,150,.92)');
          gr.addColorStop(1, 'rgba(255,200,60,0)');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(mx, my - T * 0.04, r * 1.7, 0, Math.PI * 2);
          ctx.fill();
          desenharMaca(ctx, mx, my, pulso, 'dourada', data, false);
        },
      });
    }
    if (data.fantasma) {
      const mx = ox + data.fantasma.x * T + T / 2;
      const my = oy + data.fantasma.y * T + T / 2;
      itemQueue.push({
        sortY: data.fantasma.y,
        draw: () => drawGhostOrb3D(ctx, mx, my, T, agora, atmo, false),
      });
    }
    if (data.chuvaMoedaItem) {
      const mx = ox + data.chuvaMoedaItem.x * T + T / 2;
      const my = oy + data.chuvaMoedaItem.y * T + T / 2;
      itemQueue.push({
        sortY: data.chuvaMoedaItem.y,
        draw: () => drawCoinRainItem3D(ctx, mx, my, T, agora, atmo, false),
      });
    }
    data.moedasExtras?.forEach((c, idx) => {
      const mx = ox + c.x * T + T / 2;
      const my = oy + c.y * T + T / 2;
      itemQueue.push({
        sortY: c.y,
        draw: () => drawCoin3D(ctx, mx, my, T * 0.9, agora + idx * 140, atmo, false),
      });
    });
    if (data.chefe) {
      const boss = data.chefe;
      itemQueue.push({
        sortY: boss.y,
        draw: () => drawBoss3D(ctx, boss, T, ox, oy, agora, atmo, false),
      });
    }
    itemQueue.sort((a, b) => a.sortY - b.sortY);
    itemQueue.forEach((item) => item.draw());

    // 5. REAL 2.5D OCCLUSION: tall boulders in front of snake + overhead swaying tree canopies
    // (apples, coins, boss & snake ALL sit naturally underneath trees; canopy fades translucent when anything is under it!)
    const cobraRef = data.cobra;
    data.paredes.forEach((p) => {
      if (p.fogo || p.estilo) return;
      const occluded = cobraRef.some((seg) => Math.abs(seg.x - p.x) <= 0.9 && seg.y < p.y && p.y - seg.y <= 1.25);
      if (occluded) {
        desenharParede(ctx, p, cen, metrics, agora, 'crown');
      }
    });
    drawBiomeCanopies(ctx, cen, data, agora);
  } else if (data.cobraDespedacada) {
    data.paredes.forEach((p) => desenharParede(ctx, p, cen, metrics, agora, 'shadow'));
    const sortedWalls = [...data.paredes].sort((a, b) => a.y - b.y);
    sortedWalls.forEach((p) => desenharParede(ctx, p, cen, metrics, agora, 'full'));
    data.cobraMorta.forEach((p) => desenharPedaco(ctx, p));
    drawBiomeCanopies(ctx, cen, data, agora);
  }

  // Head trail (enhanced shimmering starlight ribbon when Rastro estelar upgrade is owned)
  const lenTrail = Math.max(1, data.rastroCabeca.length);
  const starTrail = !!data.upgrades?.rastro_brilho;
  data.rastroCabeca.forEach((r, i) => {
    const tRatio = (i + 1) / lenTrail;
    if (starTrail) {
      const hue = (agora / 12 + i * 26) % 360;
      const a = Math.max(0, r.vida * 0.65 * tRatio);
      const rad = Math.max(1, T * 0.34 * r.vida);
      const g = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, rad);
      g.addColorStop(0, `hsla(${hue}, 95%, 78%, ${a})`);
      g.addColorStop(1, `hsla(${hue}, 95%, 60%, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.fill();
      if (i % 3 === 0) {
        ctx.fillStyle = `rgba(255,255,255,${a * 0.9})`;
        ctx.beginPath();
        ctx.arc(r.x + Math.sin(agora / 140 + i) * 4, r.y + Math.cos(agora / 140 + i) * 4, 1.8 * r.vida, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const baseCor = data.lenta > 0 ? 'rgba(130,220,255,0.55)' : cen.rastroCor;
      const a = Math.max(0, r.vida * 0.5 * tRatio);
      ctx.fillStyle = baseCor.replace(/[\d.]+\)$/, `${a})`);
      ctx.beginPath();
      ctx.arc(r.x, r.y, Math.max(0.5, T * 0.22 * r.vida), 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Burst / blood particles
  data.particulas.forEach((p) => {
    const alpha = Math.max(0, p.vida);
    if (p.tipo === 'sangue') {
      const sz = p.tamanho || 3;
      ctx.fillStyle = `rgba(${p.cor},${alpha})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, sz * alpha, sz * alpha * 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(${p.cor},${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 * alpha + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Foreground parallax ambient particles floating gently over the whole arena
  desenharAmbiente(ctx, data.ambiente, agora, 1);

  // Dynamic biome weather event overlay
  drawWeatherOverlay(ctx, data.eventoClima, metrics, agora);

  // Subtle unified scene sunlight wash (top-left key light -> deep bottom-right lens vignette)
  const LW = T * metrics.COLS;
  const LH = T * metrics.ROWS;
  const sunWash = ctx.createRadialGradient(ox + LW * 0.14, oy + LH * 0.08, T, ox + LW * 0.45, oy + LH * 0.45, Math.max(LW, LH) * 0.95);
  sunWash.addColorStop(0, `rgba(${atmo.sunRGB}, 0.085)`);
  sunWash.addColorStop(0.55, 'rgba(0,0,0,0)');
  sunWash.addColorStop(1, `rgba(${atmo.shadowRGB}, 0.16)`);
  ctx.fillStyle = sunWash;
  ctx.fillRect(ox, oy, LW, LH);

  ctx.restore();

  if (flashTransicao > 0) {
    ctx.fillStyle = `rgba(255,255,255,${flashTransicao * 0.45})`;
    ctx.fillRect(0, 0, W, H);
  }

  if (data.emJogo && transicao < 0.72) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (0.72 - transicao) * 2.5);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    const bw = 150;
    const bh = 36;
    retRedondo(ctx, W / 2 - bw / 2, oy + 12, bw, bh, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px "Outfit", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cen.nome, W / 2, oy + 30);
    ctx.restore();
  }
}
