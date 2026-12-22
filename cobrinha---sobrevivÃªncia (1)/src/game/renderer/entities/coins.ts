export function drawCoin3D(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  T: number,
  agora: number,
  isFloating = false
): void {
  ctx.save();
  ctx.translate(mx, my);
  const floatY = isFloating ? Math.sin(agora / 180) * 4 : 0;
  ctx.translate(0, floatY);

  const r = T * 0.36;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, r + 4, r * 0.85, r * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  const scaleX = Math.abs(Math.cos(agora / 250));
  ctx.scale(Math.max(0.2, scaleX), 1);

  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r * 1.15);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.5, '#eab308');
  grad.addColorStop(1, '#ca8a04');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawGhostOrb3D(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  T: number,
  agora: number
): void {
  ctx.save();
  ctx.translate(mx, my);
  const r = T * 0.38;
  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.5);
  grad.addColorStop(0, 'rgba(186, 230, 253, 0.95)');
  grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCoinRainItem3D(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  T: number,
  agora: number
): void {
  ctx.save();
  ctx.translate(mx, my);
  const r = T * 0.4;
  ctx.fillStyle = 'rgba(254, 240, 138, 0.95)';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
