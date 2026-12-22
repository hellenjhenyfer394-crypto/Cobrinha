export function calculateMapCost(cenarioId: number): number {
  const costs = [0, 60, 90, 120, 160, 200, 250, 300, 360, 420, 480, 550, 650];
  return costs[cenarioId] || 100;
}
