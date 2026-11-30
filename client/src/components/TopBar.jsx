import React, { useState } from 'react';
import { Volume2, VolumeX, Sun, Moon, Copy, Check, LogOut, Globe } from 'lucide-react';
import { LANGUAGES } from '../i18n/translations';
import { CategoryMascot } from './Mascots';

export function TopBar({
  t,
  lang,
  onChangeLang,
  muted,
  onToggleMute,
  onToggleTheme,
  roomCode,
  onLeaveRoom,
  onGoHome,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyInvite = async () => {
    if (!roomCode) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="brand-pill brand-home-btn"
          onClick={onGoHome}
          title={t.appName}
        >
          <CategoryMascot type="owl" size={34} />
          <span className="brand-name">{t.appName}</span>
        </button>

        {roomCode && (
          <div className="room-chip-group">
            <span className="room-code-badge">
              {t.roomCode}: <strong>{roomCode}</strong>
            </span>
            <button
              type="button"
              className="duo-btn duo-btn-sky duo-btn-sm"
              onClick={handleCopyInvite}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? t.copied : t.copyLink}</span>
            </button>
          </div>
        )}
      </div>

      <div className="topbar-right">
        <label className="lang-select-wrap" aria-label="Language">
          <Globe size={16} />
          <select
            className="lang-select"
            value={lang}
            onChange={(e) => onChangeLang(e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="icon-pill-btn"
          onClick={onToggleMute}
          title={muted ? t.unmuteSound : t.muteSound}
          aria-label={muted ? t.unmuteSound : t.muteSound}
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>

        {/* Both icon states in markup; CSS hides inactive one per color-scheme */}
        <button
          type="button"
          className="icon-pill-btn theme-toggle-btn"
          onClick={onToggleTheme}
        >
          <span className="theme-opt-dark">
            <Moon size={18} aria-hidden="true" />
            <span className="sr-only">{t.switchToDark}</span>
          </span>
          <span className="theme-opt-light">
            <Sun size={18} aria-hidden="true" />
            <span className="sr-only">{t.switchToLight}</span>
          </span>
        </button>

        {roomCode && (
          <button
            type="button"
            className="duo-btn duo-btn-red duo-btn-sm"
            onClick={onLeaveRoom}
          >
            <LogOut size={16} />
            <span className="hide-xs">{t.leaveRoom}</span>
          </button>
        )}
      </div>
    </header>
  );
}
