import type {GroundTrack} from '../../types';
import type {BoardMetrics} from '../core/metrics';
import {sampleWaterDepth} from '../core/utils';

export function drawGroundTracks(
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
      ctx.fillStyle = `rgba(34, 62, 16, ${a * 0.24})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.48, T * 0.30, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (cenNome === 'Deserto' || cenNome === 'Sakura') {
      ctx.fillStyle = cenNome === 'Sakura' ? `rgba(146, 98, 92, ${a * 0.24})` : `rgba(146, 88, 34, ${a * 0.26})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.48, T * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (cenNome === 'Neve' || cenNome === 'Nuvens') {
      ctx.fillStyle = cenNome === 'Nuvens' ? `rgba(125, 211, 252, ${a * 0.26})` : `rgba(88, 134, 178, ${a * 0.30})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.50, T * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (cenNome === 'Lava') {
      ctx.fillStyle = `rgba(10, 6, 6, ${a * 0.36})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.46, T * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(6, 10, 30, ${a * 0.32})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, T * 0.46, T * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}
