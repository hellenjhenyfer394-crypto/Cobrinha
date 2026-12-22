import type {WeatherEventState} from '../../types';
import type {BoardMetrics} from '../core/metrics';

export function drawWeatherOverlay(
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
