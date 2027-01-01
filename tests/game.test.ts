import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WorldRuntime } from '../src/game/world';
import { advance, jobs, newCity, requirement, point, sites } from '../src/game/missions';
import { CollisionSystem } from '../src/engine/collision';
import { tickCity } from '../src/game/economy';
import { recover } from '../src/game/combat';
import { crash } from '../src/game/vehicles';
import { StateManager } from '../src/game/state';
import type { GameState } from '../src/types';
const pos = { x: 100, y: 100 };
const state: GameState = {
  player: {
    name: 'Jay',
    characterType: 'custom',
    pos,
    hp: 0,
    maxHp: 100,
    playtime: 50,
    gold: 20,
    inventory: [],
  },
  flags: {},
  currentLocation: 'spawn',
  unlockedAchievements: [],
  activeQuests: [],
  completedQuests: [],
};
test('mission and business destinations clear static obstacles', () => {
  const w = new WorldRuntime();
  for (const p of [...jobs.map(point), ...Object.values(sites)])
    assert.equal(
      CollisionSystem.checkCollision(p, { x: 30, y: 30 }, w.obstacleSolids()),
      false,
      JSON.stringify(p),
    );
});
test('all three shutdown outcomes and no repeat rewards', () => {
  const endings = new Set<string>();
  for (const route of [() => false, () => true, (i: number) => i % 2 === 0]) {
    let c = newCity();
    for (let i = 0; i < jobs.length; i++) c = advance(c, route(i));
    endings.add(c.finale);
    assert.equal(advance(c, false), c);
  }
  assert.equal(endings.size, 3);
});
test('getaway, escort and stealth conditions', () => {
  assert.ok(requirement(5, false, false));
  assert.ok(requirement(3, true, false));
  assert.ok(requirement(6, true, true));
  assert.equal(requirement(6, true, false), '');
});
test('property income and timed incidents', () => {
  let c = { ...newCity(), garage: true, loft: true };
  for (let i = 0; i < 60; i++) c = tickCity(c, () => 0.5);
  assert.equal(c.bank, 15);
  assert.equal(c.event, 1);
  assert.equal(tickCity({ ...c, until: 1 }).event, -1);
});
test('hospital and arrest cannot overdraw wallet', () => {
  assert.equal(recover(state, pos, true).player.gold, 0);
  assert.equal(recover(state, pos, false).player.gold, 10);
  assert.equal(recover(state, pos, false).player.hp, 100);
});
test('police search last sighting and disengage indoors and outdoors', () => {
  for (const inside of [false, true]) {
    const w = new WorldRuntime();
    w.commitCrime('theft', 0.3);
    for (let i = 0; i < 20 && !w.police.length; i++) w.update(0.1, pos);
    assert.ok(w.police.length);
    const far = { x: 4700, y: 3300 };
    w.update(0.1, far);
    assert.deepEqual(w.lastSeen, pos);
    for (let i = 0; i < 150; i++) w.update(0.1, inside ? undefined : far);
    assert.equal(w.wanted.level, 0);
    assert.equal(w.police.length, 0);
    assert.ok(w.patrol.length);
  }
});
test('world roundtrip persists wrecks, gates, chest and heat', () => {
  const w = new WorldRuntime(),
    car = w.cars[0];
  for (let i = 0; i < 4; i++) crash(car, 160);
  assert.equal(car.condition, 0);
  w.markUsed('test');
  w.openGateByFlag(w.gates[0].openFlag);
  w.commitCrime('test', 0.4);
  const restored = new WorldRuntime();
  restored.restore(JSON.parse(JSON.stringify(w.save())));
  assert.equal(restored.cars.find((c) => c.id === car.id)?.condition, 0);
  assert.equal(restored.gates[0].open, true);
  assert.ok(restored.save().openedChestIds.includes('test'));
  assert.equal(restored.wanted.level, 2);
});
test('manual slots keep actual save time, room and city; legacy slots still load', () => {
  const data = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: (k: string) => data.get(k), setItem: (k: string, v: string) => data.set(k, v) },
  });
  StateManager.saveSlot(0, { ...state, interiorId: 'room', city: newCity() });
  const saved = StateManager.loadSlot(0)!;
  assert.equal(saved.interiorId, 'room');
  assert.ok(saved.savedAt);
  assert.equal(StateManager.slots()[0].savedAt, saved.savedAt);
  data.set('narrow_arrow_slot_1', JSON.stringify(state));
  assert.equal(StateManager.slots()[1].savedAt, 0);
});
