import type { Vector2 } from '../types';
import { MAP_HEIGHT, MAP_WIDTH } from '../engine/collision';
import { sites, jobs, point, eventPoint, City } from '../game/missions';
export function markers(c: City, police: { pos: Vector2 }[]) {
  return [
    ...Object.values(sites).map((pos) => ({ pos, color: '#70ff9e' })),
    ...police.map(({ pos }) => ({ pos, color: '#699fff' })),
    ...(jobs[c.stage] ? [{ pos: point(jobs[c.stage]), color: '#ffbd36' }] : []),
    ...(c.event >= 0 ? [{ pos: eventPoint(c.event), color: '#f885ef' }] : []),
    ...(c.pin ? [{ pos: c.pin, color: '#fff' }] : []),
  ];
}
export function CityMap({
  city,
  pos,
  police,
  pin,
}: {
  city: City;
  pos: Vector2;
  police: { pos: Vector2 }[];
  pin: (p: Vector2) => void;
}) {
  return (
    <svg
      className="cityMap"
      viewBox={'0 0 ' + MAP_WIDTH + ' ' + MAP_HEIGHT}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pin({
          x: ((e.clientX - rect.left) * MAP_WIDTH) / rect.width,
          y: ((e.clientY - rect.top) * MAP_HEIGHT) / rect.height,
        });
      }}
    >
      {ROADS.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="#314557" />
      ))}
      {BUILDINGS.map((b) => (
        <rect key={b.id} x={b.pos.x} y={b.pos.y} width={b.size.x} height={b.size.y} fill="#546275" />
      ))}
      {markers(city, police).map(({ pos, color }, i) => (
        <circle key={i} cx={pos.x} cy={pos.y} r={58} fill={color} />
      ))}
      <circle cx={pos.x} cy={pos.y} r={48} fill="cyan" />
    </svg>
  );
}
import { ROADS } from '../world/roads';
import { BUILDINGS } from '../world/buildings';
