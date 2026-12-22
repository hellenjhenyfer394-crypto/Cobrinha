import type { BossEntity } from '../../types';

export function drawBoss3D(
  ctx: CanvasRenderingContext2D,
  boss: BossEntity,
  T: number,
  ox: number,
  oy: number,
  agora: number
): void {
  ctx.save();
  const bx = ox + boss.x * T + T / 2;
  const by = oy + boss.y * T + T / 2;
  ctx.translate(bx, by);

  const r = T * 0.85;

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.5, r * 0.9, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r * 1.2);
  grad.addColorStop(0, '#dc2626');
  grad.addColorStop(1, '#991b1b');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  const hpW = T * 1.6;
  const hpH = 6;
  const hpRatio = Math.max(0, boss.vida / 100);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(-hpW / 2, -r - 18, hpW, hpH);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-hpW / 2, -r - 18, hpW * hpRatio, hpH);

  ctx.restore();
}
