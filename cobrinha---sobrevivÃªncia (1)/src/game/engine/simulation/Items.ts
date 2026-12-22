import type { Vec2, TimedCell } from '../../types';

export function spawnItem(cols: number, rows: number, ocupados: Vec2[]): Vec2 {
  let pos: Vec2;
  let tentativa = 0;
  do {
    pos = {
      x: Math.floor(Math.random() * cols),
      y: Math.floor(Math.random() * rows),
    };
    tentativa++;
    if (tentativa > 200) break;
  } while (ocupados.some((o) => o.x === pos.x && o.y === pos.y));
  return pos;
}
