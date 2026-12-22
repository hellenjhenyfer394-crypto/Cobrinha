import { CENARIOS } from '../../constants';
import type { DeadPiece, Vec2 } from '../../types';
import type { RenderPayload } from '../../renderer';
import { getBiomeAtmo } from '../core/colors';
import { sampleWaterDepth } from '../core/utils';

export function desenharCobra(ctx: CanvasRenderingContext2D, data: RenderPayload, shadowOnly = false): void {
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
  const { T, COLS, ROWS, ox, oy } = metrics;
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

  const basePts = cobra.map((_: Vec2, i: number) => pontoBase(i));
  const n = basePts.length;
  const LW = T * COLS;
  const LH = T * ROWS;
  const waterDepths = basePts.map((p: Vec2) => sampleWaterDepth(cenNome, p.x - ox, p.y - oy, LW, LH, T));
  const respira = 1 + Math.sin(agora / 600) * 0.014;
  const larg = (i: number) => T * (0.86 - 0.42 * Math.pow(i / Math.max(1, n - 1), 1.38)) * (i === 0 ? 1.07 : 1) * respira;

  const liftAt = (i: number) => {
    const tailFactor = 1 - i / Math.max(1, n - 1);
    const headRaise = i === 0 ? T * 0.065 : i === 1 ? T * 0.032 : 0;
    const wd = waterDepths[i] || 0;
    const submergeDip = (i === 0 ? T * 0.02 : i === 1 ? T * 0.065 : T * 0.115) * wd;
    return T * (0.04 + tailFactor * 0.085) + headRaise - submergeDip;
  };
  const pts = basePts.map((p: Vec2, i: number) => ({ x: p.x, y: p.y - liftAt(i) }));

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

  if (shadowOnly) {
    if (cenNome === 'Deserto' || cenNome === 'Neve') {
      traceBaseSpine(0, T * 0.14);
      ctx.strokeStyle = cenNome === 'Neve' ? 'rgba(98,142,182,0.22)' : 'rgba(138,84,32,0.20)';
      ctx.lineWidth = T * 0.96 * respira;
      ctx.stroke();
    }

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

    ctx.strokeStyle = isGhost ? 'rgba(170,245,255,0.45)' : 'rgba(0,0,0,0.22)';
    ctx.lineWidth = isGhost ? 1.4 : 1.0;
    ctx.stroke();
    ctx.restore();
  }

  for (let i = n - 1; i >= 1; i--) {
    const p = pts[i];
    const q = pts[i - 1];
    const isPortalGap = Math.hypot(p.x - q.x, p.y - q.y) > T * 2.5;
    const ang = isPortalGap ? Math.atan2(dir.y, dir.x) : Math.atan2(p.y - q.y, p.x - q.x);
    const w = larg(i);

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);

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
      const hue = (i * 28 + Math.floor(agora / 22)) % 360;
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

    ctx.globalAlpha = baseAlpha * 0.38;
    ctx.fillStyle = `rgb(${atmo.sunRGB})`;
    ctx.beginPath();
    ctx.ellipse(0, -w * 0.3, w * 0.2, w * 0.058, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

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

  const h = pts[0];
  const ang = Math.atan2(dir.y, dir.x);
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.rotate(ang);
  const r = T * 0.56 * respira;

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

  ctx.fillStyle = atmo.ambientWash;
  drawHeadPath();
  ctx.fill();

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

  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(r * 0.56, 0, r * 0.28, -0.7, 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.32, 0, r * 0.34, -0.62, 0.62);
  ctx.stroke();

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
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(olhoX, ey, olhoR * 1.18, olhoR * 1.02, 0, 0, Math.PI * 2);
    ctx.fill();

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

  [-1, 1].forEach((s) => {
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.beginPath();
    ctx.ellipse(r * 1.0, s * r * 0.2, r * 0.068, r * 0.045, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  });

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

function retRedondo(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function desenharPedaco(ctx: CanvasRenderingContext2D, p: DeadPiece): void {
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
