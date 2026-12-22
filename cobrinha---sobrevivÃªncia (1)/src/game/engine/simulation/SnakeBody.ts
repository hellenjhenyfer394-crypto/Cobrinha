import type { Vec2 } from '../../types';

export function moveSnakeBody(
  cobra: Vec2[],
  dir: Vec2,
  crescer: boolean
): { novaCobra: Vec2[]; cabecaAntiga: Vec2 } {
  const cabecaAtual = cobra[0];
  const novaCabeca: Vec2 = { x: cabecaAtual.x + dir.x, y: cabecaAtual.y + dir.y };
  const novaCobra = [novaCabeca, ...cobra];
  if (!crescer) {
    novaCobra.pop();
  }
  return { novaCobra, cabecaAntiga: cabecaAtual };
}
