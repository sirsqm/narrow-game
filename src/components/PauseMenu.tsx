import { SLOT_COUNT } from '../game/state';
import type { GameState } from '../types';
import type { AudioManager } from '../audio';
type Setter<T> = React.Dispatch<React.SetStateAction<T>>;
export function PauseMenu({
  isPaused,
  setIsPaused,
  manualSave,
  setShowInventory,
  equipBestWeapon,
  addToast,
  setGameState,
  getAudio,
  strongLanguage,
  setStrongLanguage,
  radioOn,
  setRadioOn,
}: {
  isPaused: boolean;
  setIsPaused: Setter<boolean>;
  manualSave: (i: number) => void;
  setShowInventory: Setter<boolean>;
  equipBestWeapon: () => void;
  addToast: (title: string, text: string) => void;
  setGameState: Setter<GameState | null>;
  getAudio: () => AudioManager;
  strongLanguage: boolean;
  setStrongLanguage: Setter<boolean>;
  radioOn: boolean;
  setRadioOn: Setter<boolean>;
}) {
  return (
    <>
      {isPaused && (
        <div className="pause-overlay">
          <h2 className="text-4xl font-bold text-neon-orange mb-6 uppercase tracking-widest">Paused</h2>
          <button className="pause-button cyan" onClick={() => setIsPaused(false)}>
            Resume
          </button>
          {[0, 1, 2].slice(0, SLOT_COUNT).map((slot) => (
            <button key={slot} className="pause-button gold" onClick={() => manualSave(slot)}>
              Save to Slot {slot + 1}
            </button>
          ))}
          <button className="pause-button purple" onClick={() => setShowInventory((v) => !v)}>
            Toggle Inventory
          </button>
          <button
            className="pause-button purple"
            onClick={() => {
              equipBestWeapon();
              addToast('Equipped', 'Best weapon equipped.');
            }}
          >
            Equip Best Weapon
          </button>
          <button
            className="pause-button grey"
            onClick={() => {
              setGameState((prev) => (prev ? { ...prev, flags: { ...prev.flags, game_ended: true } } : null));
            }}
          >
            Quit to Ending
          </button>
          <button
            className="pause-button grey"
            onClick={() => {
              const a = getAudio();
              a.setMuted(true);
              addToast('Audio', 'Muted.');
            }}
          >
            Mute Audio
          </button>
          <button className="pause-button purple" onClick={() => setStrongLanguage((v) => !v)}>
            Strong Language: {strongLanguage ? 'On' : 'Bleeped'}
          </button>
          <button className="pause-button purple" onClick={() => setRadioOn((v) => !v)}>
            Radio: {radioOn ? 'On' : 'Off'}
          </button>
        </div>
      )}
    </>
  );
}
