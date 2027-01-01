import type { GameState, Car, Interior } from '../types';
import type { Player } from '../game/player';
import type { WorldRuntime } from '../game/world';
import { StateManager } from '../game/state';
import { useRef } from 'react';
export function useSaveGame(state: GameState | null) {
  const current = useRef(state);
  current.current = state;
  return (
    player: Player,
    world: WorldRuntime,
    playtime: number,
    room: Interior | null,
    car: Car | null,
    slot?: number,
  ) => {
    const g = current.current;
    if (!g) return;
    const snapshot = {
      ...g,
      player: { ...g.player, pos: { ...player.pos }, playtime },
      interiorId: room?.id,
      carId: car?.id,
      worldSave: world.save(),
    };
    if (slot === undefined) StateManager.autosave(snapshot);
    else StateManager.saveSlot(slot, snapshot);
  };
}
