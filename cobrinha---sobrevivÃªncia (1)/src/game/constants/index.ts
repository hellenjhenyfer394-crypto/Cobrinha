import type {ScaleName} from '../types';
import {SKINS, SKIN_COST} from './skins';
import {CENARIOS} from './scenarios';
import {LOJA} from './upgrades';

export {SKINS, SKIN_COST} from './skins';
export {CENARIOS} from './scenarios';
export {LOJA} from './upgrades';

export const MAX_COBRA = 40;
export const DIGESTAO_A_CADA = 8;
export const VEL_INICIAL = 150;
export const VEL_MIN = 100;
export const VEL_MIN_FRIA = 130;
export const LENTA_BONUS_MS = 55;
export const LENTA_TICKS_VERDE = 18;
export const COBRA_MIN = 4;
export const INVENCIVEL_TICKS = 8;
export const MIN_PONTOS_MISSAO_FALSA = 5;

export const MELODIAS: Record<ScaleName, number[]> = {
  maior: [262, 330, 392, 330, 294, 349, 440, 349, 262, 330, 392, 523, 392, 330, 294, 247],
  menor: [262, 311, 370, 311, 277, 330, 415, 330, 262, 311, 370, 466, 370, 311, 277, 233],
  arabe: [294, 311, 349, 392, 349, 311, 294, 262, 294, 311, 349, 440, 392, 349, 311, 262],
  grave: [131, 155, 196, 155, 147, 175, 220, 175, 131, 155, 196, 262, 196, 155, 147, 123],
  zen: [294, 330, 440, 494, 587, 494, 440, 330, 294, 392, 440, 587, 659, 587, 440, 330],
  synth: [220, 262, 330, 440, 294, 330, 392, 523, 220, 262, 349, 440, 392, 330, 294, 247],
  abismo: [196, 233, 294, 349, 294, 233, 196, 175, 196, 262, 311, 392, 349, 294, 233, 175],
};

export const MENU_MELODY: number[] = [
  262, 330, 392, 494, 392, 330,
  294, 349, 440, 523, 440, 349,
  247, 330, 392, 494, 392, 330,
  220, 262, 330, 440, 330, 262,
];
