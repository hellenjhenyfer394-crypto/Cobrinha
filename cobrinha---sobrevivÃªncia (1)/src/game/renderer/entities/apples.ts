import type { AppleKind, ScenarioDef } from '../../types';

export function desenharMaca(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  pulso: number,
  kind: AppleKind,
  cen: ScenarioDef,
  agora: number
): void {
  ctx.save();
  ctx.translate(mx, my);
  const r = 13 * pulso;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.75, r * 0.8, r * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  let colA = '#ef4444';
  let colB = '#b91c1c';
  if (kind === 'verde') {
    colA = '#22c55e';
    colB = '#15803d';
  } else if (kind === 'falsa') {
    colA = '#a855f7';
    colB = '#6b21a8';
  } else if (kind === 'dourada') {
    colA = '#fbbf24';
    colB = '#d97706';
  }

  // Apple body gradient
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r * 1.2);
  grad.addColorStop(0, colA);
  grad.addColorStop(1, colB);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, r * 0.1, r, 0, Math.PI * 2);
  ctx.fill();

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, -r * 0.2 + r * 0.1, r * 0.35, r * 0.18, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Stem & leaf
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.9);
  ctx.quadraticCurveTo(r * 0.3, -r * 1.3, r * 0.5, -r * 1.1);
  ctx.stroke();

  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.ellipse(r * 0.6, -r * 1.05, r * 0.4, r * 0.22, 0.4, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'falsa') {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, r * 0.1, r * 0.6, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}
