import type { GameState, Vector2 } from '../types';
export function recover(state: GameState, pos: Vector2, busted: boolean) {
  return {
    ...state,
    flags: { ...state.flags, busted: false },
    player: {
      ...state.player,
      pos,
      hp: state.player.maxHp,
      gold: Math.max(0, state.player.gold - (busted ? 25 : 10)),
    },
  };
}
