import type { WallCell, ScenarioDef } from '../../types';
import type { BoardMetrics } from '../../renderer';

export function desenharParede(
  ctx: CanvasRenderingContext2D,
  p: WallCell,
  cen: ScenarioDef,
  metrics: BoardMetrics,
  agora: number,
  mode: 'full' | 'shadow' | 'crown' = 'full'
): void {
  ctx.save();
  const T = metrics.T;
  const x = metrics.ox + p.x * T;
  const y = metrics.oy + p.y * T;

  if (mode === 'shadow') {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(x + T / 2, y + T * 0.75, T * 0.45, T * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.fillStyle = cen.bordaCor || '#475569';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, T - 4, T - 4, 8);
  ctx.fill();
  ctx.restore();
}
