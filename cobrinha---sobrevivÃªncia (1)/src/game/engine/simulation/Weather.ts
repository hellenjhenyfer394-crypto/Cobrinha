import type { WeatherEventState } from '../../types';

export function triggerWeatherEvent(cenarioId: number): WeatherEventState {
  return {
    kind: 'nevasca',
    label: 'Nevasca',
    ticksLeft: 300,
    maxTicks: 300,
  };
}
