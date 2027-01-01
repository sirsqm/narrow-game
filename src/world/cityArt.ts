import { City, jobs, point, eventPoint, encounters, sites, distance } from '../game/missions';
import type { Renderer } from '../engine/renderer';
import type { Camera } from '../engine/camera';
import type { Vector2 } from '../types';

// Draw in world space after terrain and before actors.
export function drawCity(r: Renderer, camera: Camera, c: City, player: Vector2, now: number) {
  const ctx = r.ctx;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 13px system-ui';
  function beacon(p: Vector2, name: string, color: string) {
    const near = distance(p, player) < 115;
    const label = near ? name + '  [P]' : name;
    const width = ctx.measureText(label).width + 18;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 25 + 3 * Math.sin(now / 250), 12, 0, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#061320ec';
    ctx.fillRect(p.x - width / 2, p.y - 78, width, 24);
    ctx.fillStyle = color;
    ctx.fillText(label, p.x, p.y - 61);
    ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y - 48);
    ctx.lineTo(p.x + 6, p.y - 48);
    ctx.lineTo(p.x, p.y - 40);
    ctx.fill();
  }
  for (const [name, p] of Object.entries(sites)) {
    if (name === 'Loft' && c.stage === 0) continue;
    ctx.fillStyle = '#273747';
    ctx.fillRect(p.x - 36, p.y - 34, 16, 34);
    ctx.fillStyle = '#70ff9e';
    ctx.fillRect(p.x - 34, p.y - 32, 12, 10);
    beacon(p, name, '#70ff9e');
  }
  const task = jobs[c.stage];
  if (task) {
    const p = point(task);
    if (c.stage === 5) {
      r.drawCar(
        {
          id: 'shipment',
          name: 'Nitro',
          type: 'car',
          carKind: 'truck',
          size: { x: 92, y: 44 },
          pos: { x: p.x + 38, y: p.y - 20 },
          color: '#497',
          angle: 0,
          speed: 0,
        },
        camera,
        now / 1000,
      );
    }
    beacon(p, task[0], '#ffbd36');
  }
  if (c.event >= 0) {
    const pos = eventPoint(c.event);
    r.drawEntity(
      { type: 'npc', id: 'caller', name: 'Caller', pos, size: { x: 30, y: 30 }, color: '#fc8' },
      camera,
    );
    beacon(pos, encounters[c.event][0], '#f885ef');
  }
  if (c.pin) {
    ctx.setLineDash([6, 10]);
    ctx.strokeStyle = '#ffffff88';
    ctx.beginPath();
    ctx.moveTo(player.x + 15, player.y + 15);
    ctx.lineTo(c.pin.x, c.pin.y);
    ctx.stroke();
  }
  ctx.restore();
}
