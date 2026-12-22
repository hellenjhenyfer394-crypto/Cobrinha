import type { Vec2, WallCell } from '../../types';

export function checkCollision(
  cabeca: Vec2,
  cobra: Vec2[],
  paredes: WallCell[],
  cols: number,
  rows: number,
  fantasma: boolean
): boolean {
  // Wall collision
  if (cabeca.x < 0 || cabeca.x >= cols || cabeca.y < 0 || cabeca.y >= rows) {
    return true;
  }
  // Obstacle walls
  if (paredes.some((p) => p.x === cabeca.x && p.y === cabeca.y)) {
    return true;
  }
  // Self collision (if not ghost mode)
  if (!fantasma && cobra.slice(1).some((seg) => seg.x === cabeca.x && seg.y === cabeca.y)) {
    return true;
  }
  return false;
}
