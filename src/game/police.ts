import type { Vector2 } from '../types';
import { BUILDINGS } from '../world/buildings';
export function sees(from: Vector2, to: Vector2) {
  const dx = to.x - from.x,
    dy = to.y - from.y;
  if (Math.hypot(dx, dy) > 340) return false;
  return !BUILDINGS.some(({ pos, size }) => {
    const x1 = (pos.x - from.x) / (dx || 1e-8),
      x2 = (pos.x + size.x - from.x) / (dx || 1e-8);
    const y1 = (pos.y - from.y) / (dy || 1e-8),
      y2 = (pos.y + size.y - from.y) / (dy || 1e-8);
    return Math.max(0, Math.min(x1, x2), Math.min(y1, y2)) < Math.min(1, Math.max(x1, x2), Math.max(y1, y2));
  });
}
