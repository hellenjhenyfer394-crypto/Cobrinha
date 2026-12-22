import type { BossEntity, BossType } from '../../types';

export function spawnBoss(tipo: BossType, cols: number, rows: number): BossEntity {
  return {
    tipo,
    nome: 'Chefe',
    x: Math.floor(cols / 2),
    y: Math.floor(rows / 3),
    vida: 100,
    fase: 1,
    dir: { x: 0, y: 1 },
    poderTick: 0,
    poderFlash: 0,
  };
}
