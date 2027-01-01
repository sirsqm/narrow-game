import { ITEMS } from '../data/items';
import type { GameState } from '../types';
export function HUD({ gameState, equippedItemId }: { gameState: GameState; equippedItemId: string }) {
  return (
    <div className="hud-stats">
      <div className="hud-title">Status · {gameState.player.gold} G</div>
      <div className="hud-row">
        <span>HP</span>
        <span>{Math.round((gameState.player.hp / gameState.player.maxHp) * 100)}%</span>
      </div>
      <div className="hud-hp-bar">
        <div style={{ width: `${(gameState.player.hp / gameState.player.maxHp) * 100}%` }} />
      </div>
      {equippedItemId && ITEMS[equippedItemId] && (
        <div className="hud-row" style={{ marginTop: 4 }}>
          <span style={{ color: '#8b96a3' }}>Weapon</span>
          <span style={{ color: ITEMS[equippedItemId].color }}>{ITEMS[equippedItemId].name}</span>
        </div>
      )}
    </div>
  );
}
