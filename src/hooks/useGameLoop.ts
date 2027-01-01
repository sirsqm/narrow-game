import { useRef } from 'react';
import { tickCity } from '../game/economy';
import { newCity } from '../game/missions';
import type { GameState } from '../types';
export function useGameLoop(
  frozen: boolean,
  state: GameState | null,
  setState: React.Dispatch<React.SetStateAction<GameState | null>>,
) {
  const live = useRef(state);
  live.current = state;
  const seconds = useRef(0);
  const stopped = useRef(frozen);
  stopped.current = frozen;
  function step(dt: number) {
    if (stopped.current) return false;
    seconds.current += dt;
    if (seconds.current >= 1) {
      seconds.current -= 1;
      const roll = Math.random();
      setState((s) => (s ? { ...s, city: tickCity(s.city ?? newCity(), () => roll) } : s));
    }
    return true;
  }
  return { live, step };
}
