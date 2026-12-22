import type { ScenarioDef } from '../../types';
import type { BoardMetrics } from '../../renderer';
import { drawBiomeCampo } from './campo';
import { drawBiomeDeserto } from './deserto';
import { drawBiomeNeve } from './neve';
import { drawBiomeLava } from './lava';
import { drawBiomeNoturno } from './noturno';
import { drawBiomePantano } from './pantano';
import { drawBiomeCristal } from './cristal';
import { drawBiomeRuinas } from './ruinas';
import { drawBiomeAbismo } from './abismo';
import { drawBiomeSakura } from './sakura';
import { drawBiomeCyber } from './cyber';
import { drawBiomeNuvens } from './nuvens';
import { drawBiomeRelogio } from './relogio';

export function drawBiomeBackground(
  ctx: CanvasRenderingContext2D,
  metrics: BoardMetrics,
  cen: ScenarioDef,
  cenarioId: number,
  agora: number
): void {
  switch (cenarioId) {
    case 1:
      drawBiomeDeserto(ctx, metrics, cen, agora);
      break;
    case 2:
      drawBiomeNeve(ctx, metrics, cen, agora);
      break;
    case 3:
      drawBiomeLava(ctx, metrics, cen, agora);
      break;
    case 4:
      drawBiomeNoturno(ctx, metrics, cen, agora);
      break;
    case 5:
      drawBiomePantano(ctx, metrics, cen, agora);
      break;
    case 6:
      drawBiomeCristal(ctx, metrics, cen, agora);
      break;
    case 7:
      drawBiomeRuinas(ctx, metrics, cen, agora);
      break;
    case 8:
      drawBiomeAbismo(ctx, metrics, cen, agora);
      break;
    case 9:
      drawBiomeSakura(ctx, metrics, cen, agora);
      break;
    case 10:
      drawBiomeCyber(ctx, metrics, cen, agora);
      break;
    case 11:
      drawBiomeNuvens(ctx, metrics, cen, agora);
      break;
    case 12:
      drawBiomeRelogio(ctx, metrics, cen, agora);
      break;
    default:
      drawBiomeCampo(ctx, metrics, cen, agora);
      break;
  }
}
