import type { ScenarioDef } from '../../types';
import type { BoardMetrics } from '../../renderer';

export function drawBiomePantano(
  ctx: CanvasRenderingContext2D,
  metrics: BoardMetrics,
  cen: ScenarioDef,
  agora: number
): void {
  const { ox, oy, T, COLS, ROWS } = metrics;
  ctx.save();
  ctx.fillStyle = cen.fundoA;
  ctx.fillRect(ox, oy, COLS * T, ROWS * T);
  ctx.restore();
}
