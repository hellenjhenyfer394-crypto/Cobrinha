export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function retRedondo(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function misturar(c1: string, c2: string, t: number): string {
  const p = (s: string) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const a = p(c1);
  const b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
}

export function drawOrganicBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  rng: () => number,
  irregularity = 0.22,
  ptsCount = 8,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  const pts: {x: number; y: number}[] = [];
  for (let i = 0; i < ptsCount; i++) {
    const a = (i / ptsCount) * Math.PI * 2;
    const rVar = 1 + (rng() - 0.5) * irregularity;
    pts.push({
      x: Math.cos(a) * rx * rVar,
      y: Math.sin(a) * ry * rVar,
    });
  }
  for (let i = 0; i < ptsCount; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % ptsCount];
    const mx = (curr.x + next.x) / 2;
    const my = (curr.y + next.y) / 2;
    if (i === 0) ctx.moveTo(mx, my);
    else ctx.quadraticCurveTo(curr.x, curr.y, mx, my);
  }
  ctx.closePath();
  ctx.restore();
}

export function applyMicroGrain(
  ctx: CanvasRenderingContext2D,
  LW: number,
  LH: number,
  rng: () => number,
  lightCol = 'rgba(255,255,255,0.14)',
  darkCol = 'rgba(0,0,0,0.12)',
  density = 100,
): void {
  const count = Math.min(600, Math.floor((LW * LH) / density));
  for (let i = 0; i < count; i++) {
    const x = rng() * LW;
    const y = rng() * LH;
    ctx.fillStyle = rng() > 0.5 ? lightCol : darkCol;
    ctx.fillRect(x, y, 1.2, 1.2);
  }
}

export function cubicBezierDist(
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
): number {
  let minD2 = Infinity;
  let prevX = x0;
  let prevY = y0;
  const steps = 36;
  for (let s = 1; s <= steps; s++) {
    const u = s / steps;
    const mu = 1 - u;
    const cx = mu * mu * mu * x0 + 3 * mu * mu * u * x1 + 3 * mu * u * u * x2 + u * u * u * x3;
    const cy = mu * mu * mu * y0 + 3 * mu * mu * u * y1 + 3 * mu * u * u * y2 + u * u * u * y3;
    const dx = cx - prevX;
    const dy = cy - prevY;
    const l2 = dx * dx + dy * dy;
    let t = l2 === 0 ? 0 : ((px - prevX) * dx + (py - prevY) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    const projX = prevX + t * dx;
    const projY = prevY + t * dy;
    const dist2 = (px - projX) * (px - projX) + (py - projY) * (py - projY);
    if (dist2 < minD2) minD2 = dist2;
    prevX = cx;
    prevY = cy;
  }
  return Math.sqrt(minD2);
}

export function ellipseWaterDepth(
  px: number,
  py: number,
  ex: number,
  ey: number,
  rx: number,
  ry: number,
  rot: number,
): number {
  const cos = Math.cos(-rot);
  const sin = Math.sin(-rot);
  const dx = px - ex;
  const dy = py - ey;
  const lx = cos * dx - sin * dy;
  const ly = sin * dx + cos * dy;
  const val = (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry);
  if (val >= 1) return 0;
  const norm = 1 - Math.sqrt(val);
  return Math.min(1, Math.pow(norm, 0.65) * 1.15);
}

export function isOnRotatedRect(
  px: number,
  py: number,
  cx: number,
  cy: number,
  hw: number,
  hh: number,
  angle: number,
): boolean {
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  const dx = px - cx;
  const dy = py - cy;
  const rx = cos * dx - sin * dy;
  const ry = sin * dx + cos * dy;
  return Math.abs(rx) <= hw && Math.abs(ry) <= hh;
}

export function sampleWaterDepth(
  cenNome: string,
  lx: number,
  ly: number,
  LW: number,
  LH: number,
  T: number,
): number {
  if (cenNome === 'Campo') {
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
