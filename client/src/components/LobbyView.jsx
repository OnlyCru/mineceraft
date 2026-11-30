import React, { useRef, useEffect } from 'react';
import { Crown, Users, Zap, Disc3, Play, Clock, Hash, Award, Pencil } from 'lucide-react';
import { PlayerAvatar } from './Mascots';
import { DeckCustomizer } from './DeckCustomizer';
import { AvatarStudio } from './AvatarStudio';
import { sound } from '../utils/sound';

export function LobbyView({
  t,
  lang,
  room,
  myId,
  categories,
  onUpdateSettings,
  onUpdateAvatar,
  onAddCustomQuestion,
  onRemoveCustomQuestion,
  onStartGame,
}) {
  const isHost = room.hostId === myId;
  const { settings, players } = room;
  const enabledCatCount = settings.enabledCategoryIds?.length || 1;
  const me = players.find((p) => p.id === myId);
  const avatarDialogRef = useRef(null);

  useEffect(() => {
    const dialog = avatarDialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e) => {
      pressedOutside = outside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const setPatch = (patch) => {
    if (!isHost) return;
    sound.playClick();
    onUpdateSettings(patch);
  };

  const canStart = settings.availableQuestionCount > 0;

  return (
    <main className="lobby-layout">
      <div className="lobby-top-grid">
        {/* Players Roster */}
        <section className="duo-card lobby-players-card">
          <div className="card-head-row">
            <h2 className="section-title">
              <Users size={20} />
              <span>
                {t.players} ({players.length}/12)
              </span>
            </h2>
          </div>

          <ul className="players-list">
            {players.map((p) => (
              <li key={p.id} className={`player-row ${p.id === myId ? 'is-me' : ''}`}>
                <div className="player-row-main">
                  <PlayerAvatar avatar={p.avatar} size={46} />
                  <div className="player-row-info">
                    <span className="player-row-name">
                      <span className="player-name-text">{p.name}</span>
                      {p.id === room.hostId && (
                        <span
                          className="host-crown-badge"
                          title={t.hostBadge}
                          aria-label={t.hostBadge}
                        >
                          <Crown size={14} />
                        </span>
                      )}
                      {p.id === myId && <span className="mini-tag tag-sky">{t.youBadge}</span>}
                    </span>
                  </div>
                </div>
                {p.id === myId && (
                  <button
                    type="button"
                    className="duo-btn duo-btn-purple duo-btn-sm edit-avatar-btn"
                    onClick={() => {
                      sound.playClick();
                      avatarDialogRef.current?.showModal();
                    }}
                  >
                    <Pencil size={13} />
                    <span>{t.editAvatar}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>

          {!isHost ? (
            <div className="waiting-pill">{t.waitingHost}</div>
          ) : (
            <div className="start-action-box">
              {!canStart && <p className="warn-text">{t.needQuestions}</p>}
              <button
                type="button"
                className="duo-btn duo-btn-green duo-btn-xl full-width pulse-cta"
                disabled={!canStart}
                onClick={() => {
                  sound.playFanfare();
                  onStartGame();
                }}
              >
                <Play size={22} fill="currentColor" />
                <span>{t.startGame}</span>
              </button>
            </div>
          )}
        </section>

        {/* Game Settings */}
        <section className="duo-card lobby-settings-card">
          <h2 className="section-title">{t.gameSettings}</h2>

          <div className="mode-cards">
            <button
              type="button"
              disabled={!isHost}
              className={`mode-card ${settings.mode === 'party' ? 'selected mode-party' : ''}`}
              onClick={() => setPatch({ mode: 'party' })}
            >
              <div className="mode-icon-circle bg-green">
                <Zap size={24} />
              </div>
              <div className="mode-card-body">
                <strong>{t.modeParty}</strong>
                <p>{t.modePartyDesc}</p>
              </div>
            </button>

            <button
              type="button"
              disabled={!isHost}
              className={`mode-card ${settings.mode === 'classic' ? 'selected mode-classic' : ''}`}
              onClick={() => setPatch({ mode: 'classic' })}
            >
              <div className="mode-icon-circle bg-amber">
                <Disc3 size={24} />
              </div>
              <div className="mode-card-body">
                <strong>{t.modeClassic}</strong>
                <p>{t.modeClassicDesc}</p>
              </div>
            </button>
          </div>

          <div className="config-rows">
            <div className="config-row">
              <span className="config-label">
                <Clock size={16} /> {t.timePerQ}
              </span>
              <div className="pill-options">
                {[10, 15, 20, 30].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={!isHost}
                    className={`option-pill ${settings.timePerQuestion === sec ? 'active' : ''}`}
                    onClick={() => setPatch({ timePerQuestion: sec })}
                  >
                    {sec} {t.secondsShort}
                  </button>
                ))}
              </div>
            </div>

            {settings.mode === 'party' ? (
              <div className="config-row">
                <span className="config-label">
                  <Hash size={16} /> {t.rounds}
                </span>
                <div className="pill-options">
                  {[5, 8, 10, 15, 20].map((r) => (
                    <button
                      key={r}
                      type="button"
                      disabled={!isHost}
                      className={`option-pill ${settings.rounds === r ? 'active' : ''}`}
                      onClick={() => setPatch({ rounds: r })}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="config-row">
                <span className="config-label">
                  <Award size={16} /> {t.crownsToWin}
                </span>
                <div className="pill-options">
                  {[2, 3, 4, 5, 6, 7, 8, 9]
                    .filter((n) => n <= Math.max(enabledCatCount, 2))
                    .map((c) => {
                      const disabled = !isHost || c > enabledCatCount;
                      return (
                        <button
                          key={c}
                          type="button"
                          disabled={disabled}
                          className={`option-pill ${settings.crownsToWin === c ? 'active' : ''}`}
                          onClick={() => setPatch({ crownsToWin: c })}
                        >
                          {c} 👑
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Category & Subcategory Deck Customizer */}
      <DeckCustomizer
        t={t}
        lang={lang}
        categories={categories}
        selectedSubcategories={settings.selectedSubcategories}
        musicClipMode={settings.musicClipMode}
        musicClipTypes={settings.musicClipTypes}
        customQuestions={settings.customQuestions}
        isHost={isHost}
        onChangeSelection={(nextSel) => onUpdateSettings({ selectedSubcategories: nextSel })}
        onUpdateSettings={onUpdateSettings}
        onAddCustomQuestion={onAddCustomQuestion}
        onRemoveCustomQuestion={onRemoveCustomQuestion}
      />

      {/* Native <dialog> for live Avatar Customization inside the lobby */}
      <dialog
        ref={avatarDialogRef}
        className="duo-dialog avatar-dialog"
        aria-labelledby="lobby-avatar-dialog-title"
        closedby="any"
      >
        <div className="dialog-header">
          <h1 id="lobby-avatar-dialog-title" className="dialog-title">
            {t.editAvatarTitle}
          </h1>
          <form method="dialog">
            <button type="submit" className="icon-pill-btn" aria-label={t.cancel}>
              ✕
            </button>
          </form>
        </div>

        {me && (
          <AvatarStudio
            t={t}
            lang={lang}
            value={me.avatar}
            onChange={(nextAvatar) => onUpdateAvatar(nextAvatar)}
          />
        )}

        <div className="dialog-actions">
          <form method="dialog">
            <button type="submit" className="duo-btn duo-btn-green duo-btn-md" autoFocus>
              {t.saveAvatar}
            </button>
          </form>
        </div>
      </dialog>
    </main>
  );
}
