import { NPCS } from '../data/npcs';
import { WORLD_OBJECTS } from '../world/objects';
import { Renderer } from '../engine/renderer';
import { applyLanguageFilter } from '../data/humor';
import type { GameState, DialogueNode } from '../types';
export function DialogueBox({
  currentDialogue,
  dialogueSpeaker,
  strongLanguage,
  gameState,
  mode,
  handleDialogueOption,
}: {
  currentDialogue: DialogueNode | null;
  dialogueSpeaker: string | null;
  strongLanguage: boolean;
  gameState: GameState;
  mode: string;
  handleDialogueOption: (id: string) => void;
}) {
  return (
    <>
      {currentDialogue && (
        <div className="dialogue-box">
          <canvas
            className="portrait-canvas"
            width={80}
            height={80}
            ref={(el) => {
              if (!el) return;
              const ctx = el.getContext('2d');
              if (!ctx) return;
              const speakerNpc = NPCS.find((n) => n.name === dialogueSpeaker);
              const speakerObj = WORLD_OBJECTS.find((o) => o.name === dialogueSpeaker);
              const entity = speakerNpc || speakerObj;
              if (entity) {
                const r = new Renderer(el);
                r.drawPortrait(ctx, entity, 0, 0, 80);
              } else {
                ctx.fillStyle = '#333';
                ctx.fillRect(0, 0, 80, 80);
                ctx.fillStyle = '#fff';
                ctx.font = '40px Inter';
                ctx.textAlign = 'center';
                ctx.fillText('?', 40, 55);
              }
            }}
          />
          <div className="dialogue-content">
            <div className="character-name text-neon-cyan">{dialogueSpeaker}</div>
            <div className="dialogue-text">{applyLanguageFilter(currentDialogue.text, strongLanguage)}</div>
            <div className="mt-4 flex gap-4 flex-wrap">
              {currentDialogue.options ? (
                currentDialogue.options
                  .filter((opt) => !opt.condition || opt.condition(gameState))
                  .map((opt, i) => (
                    <button
                      key={i}
                      className="dialogue-option"
                      onClick={() => handleDialogueOption(opt.nextNodeId)}
                    >
                      {mode === 'keyboard' && <span className="option-key">{i + 1}</span>}
                      {applyLanguageFilter(opt.text, strongLanguage)}
                    </button>
                  ))
              ) : (
                <button className="dialogue-option close" onClick={() => handleDialogueOption('')}>
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
