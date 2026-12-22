import type {BossType, SkinRarity} from '../../types';

export const RARITY_STYLE: Record<SkinRarity, {label: string; text: string; border: string}> = {
  comum: {label: 'Comum', text: 'text-emerald-200/75', border: 'border-white/12'},
  rara: {label: 'Rara', text: 'text-sky-300', border: 'border-sky-400/35'},
  epica: {label: 'Épica', text: 'text-fuchsia-300', border: 'border-fuchsia-400/40'},
  lendaria: {label: 'Lendária', text: 'text-amber-300', border: 'border-amber-400/50'},
};

export const TELEGRAPH_RGB: Record<BossType, string> = {
  guardiao: '140, 235, 90',
  escorpiao: '255, 196, 64',
  glacial: '120, 228, 255',
  magma: '255, 108, 42',
  espectro: '198, 128, 255',
  hidra: '92, 236, 138',
  prisma: '238, 126, 255',
  sol: '255, 216, 74',
  leviata: '34, 211, 238',
  kitsune: '244, 114, 182',
  virus: '0, 245, 212',
  grifo: '250, 204, 21',
  automato: '245, 158, 11',
};

export interface BiomeAtmo {
  shadowRGB: string;
  bounceRGB: string;
  sunRGB: string;
  sunTint: string;
  aoAlpha: number;
  castAlpha: number;
  ambientWash: string;
}

export function getBiomeAtmo(nome: string): BiomeAtmo {
  switch (nome) {
    case 'Campo':
      return {
        shadowRGB: '18,40,12',
        bounceRGB: '128,186,66',
        sunRGB: '255,248,205',
        sunTint: 'rgba(255,248,195,0.20)',
        aoAlpha: 0.44,
        castAlpha: 0.24,
        ambientWash: 'rgba(255,246,190,0.06)',
      };
    case 'Deserto':
      return {
        shadowRGB: '94,48,14',
        bounceRGB: '242,188,108',
        sunRGB: '255,240,192',
        sunTint: 'rgba(255,232,168,0.24)',
        aoAlpha: 0.46,
        castAlpha: 0.26,
        ambientWash: 'rgba(255,205,120,0.07)',
      };
    case 'Neve':
      return {
        shadowRGB: '46,84,126',
        bounceRGB: '205,236,255',
        sunRGB: '240,250,255',
        sunTint: 'rgba(235,248,255,0.26)',
        aoAlpha: 0.36,
        castAlpha: 0.22,
        ambientWash: 'rgba(210,238,255,0.06)',
      };
    case 'Lava':
      return {
        shadowRGB: '8,4,4',
        bounceRGB: '255,112,32',
        sunRGB: '255,195,125',
        sunTint: 'rgba(255,165,85,0.20)',
        aoAlpha: 0.56,
        castAlpha: 0.32,
        ambientWash: 'rgba(255,90,24,0.06)',
      };
    case 'Pântano':
      return {
        shadowRGB: '14,20,8',
        bounceRGB: '152,216,74',
        sunRGB: '226,250,182',
        sunTint: 'rgba(196,242,126,0.20)',
        aoAlpha: 0.5,
        castAlpha: 0.28,
        ambientWash: 'rgba(138,192,46,0.06)',
      };
    case 'Cristal':
      return {
        shadowRGB: '14,6,34',
        bounceRGB: '236,92,224',
        sunRGB: '236,246,255',
        sunTint: 'rgba(232,168,255,0.22)',
        aoAlpha: 0.48,
        castAlpha: 0.28,
        ambientWash: 'rgba(218,88,212,0.07)',
      };
    case 'Ruínas':
      return {
        shadowRGB: '46,36,16',
        bounceRGB: '238,196,98',
        sunRGB: '255,242,190',
        sunTint: 'rgba(255,228,148,0.24)',
        aoAlpha: 0.46,
        castAlpha: 0.26,
        ambientWash: 'rgba(235,192,88,0.06)',
      };
    case 'Abismo':
      return {
        shadowRGB: '2,10,24',
        bounceRGB: '34,211,238',
        sunRGB: '165,243,252',
        sunTint: 'rgba(34,211,238,0.22)',
        aoAlpha: 0.54,
        castAlpha: 0.30,
        ambientWash: 'rgba(6,182,212,0.07)',
      };
    case 'Sakura':
      return {
        shadowRGB: '72,28,44',
        bounceRGB: '244,114,182',
        sunRGB: '255,241,245',
        sunTint: 'rgba(253,164,175,0.24)',
        aoAlpha: 0.4,
        castAlpha: 0.22,
        ambientWash: 'rgba(251,182,206,0.06)',
      };
    case 'Cyber':
      return {
        shadowRGB: '4,6,20',
        bounceRGB: '0,245,212',
        sunRGB: '207,250,254',
        sunTint: 'rgba(0,245,212,0.22)',
        aoAlpha: 0.54,
        castAlpha: 0.32,
        ambientWash: 'rgba(244,63,142,0.06)',
      };
    case 'Nuvens':
      return {
        shadowRGB: '14,82,126',
        bounceRGB: '186,230,253',
        sunRGB: '255,251,235',
        sunTint: 'rgba(254,240,138,0.26)',
        aoAlpha: 0.34,
        castAlpha: 0.20,
        ambientWash: 'rgba(255,255,255,0.07)',
      };
    case 'Relógio':
      return {
        shadowRGB: '32,16,6',
        bounceRGB: '245,158,11',
        sunRGB: '254,243,199',
        sunTint: 'rgba(251,191,36,0.24)',
        aoAlpha: 0.5,
        castAlpha: 0.28,
        ambientWash: 'rgba(217,119,6,0.06)',
      };
    default:
      return {
        shadowRGB: '5,10,24',
        bounceRGB: '88,162,245',
        sunRGB: '198,232,255',
        sunTint: 'rgba(176,222,255,0.20)',
        aoAlpha: 0.52,
        castAlpha: 0.30,
        ambientWash: 'rgba(56,148,225,0.07)',
      };
  }
}

export function drawRockColors(nome: string): {topLight: string; topMid: string; topDark: string; wallLight: string; wallMid: string; wallDark: string} {
  if (nome === 'Campo') {
    return {topLight: '#c4bcb0', topMid: '#948b7e', topDark: '#696156', wallLight: '#766d62', wallMid: '#554e45', wallDark: '#352f29'};
  }
  if (nome === 'Deserto') {
    return {topLight: '#f5d7ab', topMid: '#d49d64', topDark: '#a6703c', wallLight: '#b37942', wallMid: '#8a582c', wallDark: '#593617'};
  }
  if (nome === 'Neve') {
    return {topLight: '#d8e6ee', topMid: '#9db2c0', topDark: '#687d8c', wallLight: '#758c9c', wallMid: '#506575', wallDark: '#2f3f4b'};
  }
  if (nome === 'Lava') {
    return {topLight: '#766865', topMid: '#4c403e', topDark: '#2c2323', wallLight: '#3d3131', wallMid: '#241b1c', wallDark: '#120d0e'};
  }
  if (nome === 'Pântano') {
    return {topLight: '#7f9c82', topMid: '#4d6652', topDark: '#2d3f32', wallLight: '#3f5444', wallMid: '#29382d', wallDark: '#162019'};
  }
  if (nome === 'Cristal') {
    return {topLight: '#a68ce0', topMid: '#684ea6', topDark: '#3d286e', wallLight: '#543c8c', wallMid: '#362361', wallDark: '#1b1038'};
  }
  if (nome === 'Ruínas') {
    return {topLight: '#d8cb9a', topMid: '#a3976c', topDark: '#6e6545', wallLight: '#887c56', wallMid: '#61583c', wallDark: '#3a3422'};
  }
  if (nome === 'Abismo') {
    return {topLight: '#38bdf8', topMid: '#0369a1', topDark: '#0c4a6e', wallLight: '#0284c7', wallMid: '#075985', wallDark: '#042f4e'};
  }
  if (nome === 'Sakura') {
    return {topLight: '#f5e1d8', topMid: '#b08b82', topDark: '#7a5751', wallLight: '#8c655e', wallMid: '#63433f', wallDark: '#3d2424'};
  }
  if (nome === 'Cyber') {
    return {topLight: '#38bdf8', topMid: '#1e293b', topDark: '#0f172a', wallLight: '#334155', wallMid: '#1e293b', wallDark: '#090d1f'};
  }
  if (nome === 'Nuvens') {
    return {topLight: '#ffffff', topMid: '#bae6fd', topDark: '#7dd3fc', wallLight: '#93c5fd', wallMid: '#60a5fa', wallDark: '#2563eb'};
  }
  if (nome === 'Relógio') {
    return {topLight: '#fbbf24', topMid: '#b45309', topDark: '#78350f', wallLight: '#92400e', wallMid: '#78350f', wallDark: '#451a03'};
  }
  return {topLight: '#8a96cc', topMid: '#586496', topDark: '#333b66', wallLight: '#434d7d', wallMid: '#2a3258', wallDark: '#151a33'};
}
