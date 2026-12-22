import type {AmbientParticle, Particle} from '../../types';

export function desenharAmbiente(ctx: CanvasRenderingContext2D, ambiente: AmbientParticle[] | undefined): void {
  if (!ambiente || ambiente.length === 0) return;
  ctx.save();
  for (let i = 0; i < ambiente.length; i++) {
    const p = ambiente[i];
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.tam || 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function desenharParticulas(ctx: CanvasRenderingContext2D, particulas: Particle[] | undefined): void {
  if (!particulas || particulas.length === 0) return;
  ctx.save();
  for (let i = 0; i < particulas.length; i++) {
    const pt = particulas[i];
    const a = Math.max(0, Math.min(1, pt.vida / 20));
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.cor || '#ffffff';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.tamanho || 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
