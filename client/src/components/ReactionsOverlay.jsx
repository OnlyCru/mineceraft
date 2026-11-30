import React from 'react';
import { sound } from '../utils/sound';

const EMOJIS = ['🔥', '👏', '😂', '😱', '👑', '🧠'];

export function ReactionsOverlay({ reactions, onSendReaction }) {
  return (
    <>
      <div className="floating-reactions-layer" aria-hidden="true">
        {reactions.map((r) => (
          <div
            key={r.id}
            className="floating-reaction"
            style={{ left: `${r.left}%` }}
          >
            <span className="floating-reaction-emoji">{r.emoji}</span>
            <span className="floating-reaction-name">{r.playerName}</span>
          </div>
        ))}
      </div>

      <div className="reactions-dock" role="group" aria-label="Reactions">
        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            className="reaction-btn"
            onClick={() => {
              sound.playClick();
              onSendReaction(emoji);
            }}
          >
            {emoji}
          </button>
        ))}
      </div>
    </>
  );
}
