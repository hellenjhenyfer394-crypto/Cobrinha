import type { Vec2 } from '../../types';

export function handleInputDirection(currentDir: Vec2, requestedDir: Vec2): Vec2 {
  // Prevent 180-degree immediate reversal
  if (currentDir.x + requestedDir.x === 0 && currentDir.y + requestedDir.y === 0) {
    return currentDir;
  }
  return requestedDir;
}
