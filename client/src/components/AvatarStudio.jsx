import React, { useState } from 'react';
import { Dices, Smile, Palette, Crown, Glasses, Image, Sparkles } from 'lucide-react';
import {
  AVATAR_SPECIES,
  AVATAR_COLORS,
  AVATAR_FACES,
  AVATAR_HATS,
  AVATAR_GLASSES,
  AVATAR_BGS,
  randomAvatar,
  normalizeAvatar,
} from '../utils/avatar';
import { PlayerAvatar } from './Mascots';
import { sound } from '../utils/sound';

const TABS = [
  { id: 'species', icon: Sparkles, key: 'avatarTabSpecies' },
  { id: 'color', icon: Palette, key: 'avatarTabColor' },
  { id: 'face', icon: Smile, key: 'avatarTabFace' },
  { id: 'hat', icon: Crown, key: 'avatarTabHat' },
  { id: 'glasses', icon: Glasses, key: 'avatarTabGlasses' },
  { id: 'bg', icon: Image, key: 'avatarTabBg' },
];

export function AvatarStudio({ t, lang, value, onChange, compact = false }) {
  const [activeTab, setActiveTab] = useState('species');
  const avatar = normalizeAvatar(value);

  const update = (patch) => {
    sound.playClick();
    onChange({ ...avatar, ...patch });
  };

  const handleRandom = () => {
    sound.playCorrect();
    onChange(randomAvatar());
  };

  return (
    <div className={`avatar-studio ${compact ? 'studio-compact' : ''}`}>
      <div className="avatar-preview-stage">
        <PlayerAvatar avatar={avatar} size={compact ? 94 : 112} className="preview-avatar-pop" />
        <button
          type="button"
          className="duo-btn duo-btn-amber duo-btn-sm randomize-btn"
          onClick={handleRandom}
        >
          <Dices size={16} />
          <span>{t.randomizeAvatar}</span>
        </button>
      </div>

      <div className="avatar-controls-panel">
        <div className="studio-tabs" role="tablist">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`studio-tab-btn ${active ? 'active' : ''}`}
                onClick={() => {
                  sound.playClick();
                  setActiveTab(tab.id);
                }}
              >
                <Icon size={15} />
                <span>{t[tab.key]}</span>
              </button>
            );
          })}
        </div>

        <div className="studio-options-box">
          {activeTab === 'species' && (
            <div className="studio-grid studio-grid-4">
              {AVATAR_SPECIES.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className={`studio-item-btn ${avatar.species === sp.id ? 'selected' : ''}`}
                  onClick={() => update({ species: sp.id })}
                >
                  <PlayerAvatar avatar={{ ...avatar, species: sp.id }} size={40} />
                  <span>{sp.labels[lang] || sp.labels.es}</span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'color' && (
            <div className="studio-swatch-grid">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`swatch-btn ${avatar.color === c.id ? 'selected' : ''}`}
                  style={{ background: c.id, boxShadow: `0 4px 0 ${c.shade}` }}
                  onClick={() => update({ color: c.id })}
                  aria-label={c.id}
                  aria-pressed={avatar.color === c.id}
                />
              ))}
            </div>
          )}

          {activeTab === 'face' && (
            <div className="studio-grid studio-grid-3">
              {AVATAR_FACES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`studio-item-btn ${avatar.face === f.id ? 'selected' : ''}`}
                  onClick={() => update({ face: f.id })}
                >
                  <PlayerAvatar avatar={{ ...avatar, face: f.id }} size={40} />
                  <span>{f.labels[lang] || f.labels.es}</span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'hat' && (
            <div className="studio-grid studio-grid-3">
              {AVATAR_HATS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className={`studio-item-btn ${avatar.hat === h.id ? 'selected' : ''}`}
                  onClick={() => update({ hat: h.id })}
                >
                  <PlayerAvatar avatar={{ ...avatar, hat: h.id }} size={40} />
                  <span>{h.labels[lang] || h.labels.es}</span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'glasses' && (
            <div className="studio-grid studio-grid-3">
              {AVATAR_GLASSES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`studio-item-btn ${avatar.glasses === g.id ? 'selected' : ''}`}
                  onClick={() => update({ glasses: g.id })}
                >
                  <PlayerAvatar avatar={{ ...avatar, glasses: g.id }} size={40} />
                  <span>{g.labels[lang] || g.labels.es}</span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'bg' && (
            <div className="studio-swatch-grid">
              {AVATAR_BGS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`swatch-btn swatch-bg ${avatar.bg === b.id ? 'selected' : ''}`}
                  style={{
                    background: `linear-gradient(135deg, ${b.from}, ${b.to})`,
                    boxShadow: `0 4px 0 ${b.ring}`,
                  }}
                  onClick={() => update({ bg: b.id })}
                  aria-label={b.id}
                  aria-pressed={avatar.bg === b.id}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
