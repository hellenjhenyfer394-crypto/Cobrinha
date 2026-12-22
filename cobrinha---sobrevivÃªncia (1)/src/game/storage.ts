import {CENARIOS, MIN_PONTOS_MISSAO_FALSA} from './constants';
import type {GameMode, MissionItem, MissionsData, UpgradesMap} from './types';

export const store = {
  get(key: string, fallback: string): string {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: string | number): void {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  },
};

function safeParseJSON<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function hojeStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function gerarMissoes(): MissionsData {
  const pool: Omit<MissionItem, 'prog' | 'feito'>[] = [
    {id: 'macas', alvo: 20, desc: 'Coma 20 maçãs', rec: 45},
    {id: 'tempo', alvo: 75, desc: 'Sobreviva 75s em partida', rec: 50},
    {id: 'moedas', alvo: 8, desc: 'Colete 8 moedas', rec: 60},
    {id: 'chefe', alvo: 2, desc: 'Derrote 2 chefões', rec: 95},
    {id: 'falsa', alvo: MIN_PONTOS_MISSAO_FALSA, desc: `Faça ${MIN_PONTOS_MISSAO_FALSA} pts sem maçã falsa`, rec: 35},
    {id: 'pontos', alvo: 35, desc: 'Alcance 35 pontos acumulados', rec: 70},
    {id: 'verde', alvo: 3, desc: 'Coma 3 maçãs verdes', rec: 50},
    {id: 'dourada', alvo: 2, desc: 'Coma 2 maçãs douradas', rec: 75},
    {id: 'combo', alvo: 5, desc: 'Faça combo x3 (5 vezes)', rec: 65},
    {id: 'dash', alvo: 8, desc: 'Use Arrancada 8 vezes', rec: 55},
    {id: 'fantasma', alvo: 2, desc: 'Ative Modo Fantasma 2 vezes', rec: 65},
    {id: 'boss_rush', alvo: 2, desc: 'Derrote 2 chefes no Boss Rush', rec: 110},
  ];

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return {
    dia: hojeStr(),
    itens: pool.slice(0, 5).map((m) => ({...m, prog: 0, feito: false})),
    bonusResgatado: false,
  };
}

export interface PersistedState {
  recorde: number;
  recordeBossRush: number;
  moedas: number;
  desbloqueadas: number[];
  biomasDesbloqueados: number[];
  cenarioSelecionado: number;
  modoJogo: GameMode;
  upgrades: UpgradesMap;
  recordesCenario: number[];
  missoes: MissionsData;
  somLigado: boolean;
  volume: number;
  skin: number;
}

export function loadPersistedState(): PersistedState {
  const recorde = Number(store.get('recorde', '0')) || 0;
  const recordeBossRush = Number(store.get('recordeBossRush', '0')) || 0;
  const moedas = Number(store.get('moedas', '0')) || 0;
  const rawUnlocked = safeParseJSON<unknown>(store.get('skinsDesbloqueadas', '[0]'), [0]);
  const desbloqueadas = Array.isArray(rawUnlocked)
    ? rawUnlocked.filter((n): n is number => typeof n === 'number')
    : [0];
  if (!desbloqueadas.includes(0)) desbloqueadas.unshift(0);

  const upgrades = safeParseJSON<UpgradesMap>(store.get('upgrades', '{}'), {});
  const defaultRecords = CENARIOS.map(() => 0);
  const rawRecords = safeParseJSON<unknown>(store.get('recordesCenario', JSON.stringify(defaultRecords)), defaultRecords);
  const recordesCenario = CENARIOS.map((_, idx) =>
    Array.isArray(rawRecords) && typeof rawRecords[idx] === 'number' ? rawRecords[idx] : 0,
  );

  // Maps unlock STRICTLY by coin purchase (Campo #0 always unlocked)
  const rawBiomes = safeParseJSON<unknown>(store.get('biomasDesbloqueados', '[0]'), [0]);
  const biomeSet = new Set<number>([0]);
  if (Array.isArray(rawBiomes)) {
    rawBiomes.forEach((b) => {
      if (typeof b === 'number' && b >= 0 && b < CENARIOS.length) biomeSet.add(b);
    });
  }
  const biomasDesbloqueados = Array.from(biomeSet).sort((a, b) => a - b);

  let cenarioSelecionado = Number(store.get('cenarioSelecionado', '0')) || 0;
  if (!biomasDesbloqueados.includes(cenarioSelecionado)) cenarioSelecionado = 0;

  const rawMode = store.get('modoJogo', 'classico');
  const modoJogo: GameMode = rawMode === 'boss_rush' ? 'boss_rush' : 'classico';

  let missoes = safeParseJSON<MissionsData | null>(store.get('missoes', 'null'), null);
  if (!missoes || missoes.dia !== hojeStr() || !Array.isArray(missoes.itens) || missoes.itens.length < 5) {
    missoes = gerarMissoes();
    store.set('missoes', JSON.stringify(missoes));
  } else {
    // Normalize older saved 'falsa' mission descriptions/targets seamlessly
    missoes.itens = missoes.itens.map((m) => {
      if (m.id === 'falsa' && m.alvo === 0) {
        return {
          ...m,
          alvo: MIN_PONTOS_MISSAO_FALSA,
          desc: `Faça ${MIN_PONTOS_MISSAO_FALSA} pts sem maçã falsa`,
        };
      }
      return m;
    });
  }

  const somLigado = store.get('som', 'on') !== 'off';
  const rawVol = Number(store.get('volume', '0.7'));
  const volume = Number.isFinite(rawVol) ? Math.max(0, Math.min(1, rawVol)) : 0.7;
  let skin = Number(store.get('skin', '0')) || 0;
  if (!desbloqueadas.includes(skin)) skin = 0;

  return {
    recorde,
    recordeBossRush,
    moedas,
    desbloqueadas,
    biomasDesbloqueados,
    cenarioSelecionado,
    modoJogo,
    upgrades,
    recordesCenario,
    missoes,
    somLigado,
    volume,
    skin,
  };
}
