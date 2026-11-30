import React, { useEffect, useRef } from 'react';
import { Crown, Flame, Sparkles, Check } from 'lucide-react';
import { SpinWheel } from './SpinWheel';
import { QuestionCard } from './QuestionCard';
import { CategoryMascot, PlayerAvatar } from './Mascots';
import { sound } from '../utils/sound';

export function ClassicGameView({
  t,
  lang,
  room,
  myId,
  categories,
  serverClockOffset,
  muted,
  volume,
  onChangeVolume,
  onSpin,
  onChooseCrown,
  onSubmitAnswer,
  onContinue,
}) {
  const { game, players } = room;
  const activePlayer = players.find((p) => p.id === game.activePlayerId) || players[0];
  const isMyTurn = game.activePlayerId === myId;
  const isHost = room.hostId === myId;
  const lastRevealIdRef = useRef('');

  // Keyboard spacebar to spin when it's your turn
  useEffect(() => {
    if (!isMyTurn || game.phase !== 'wheel') return;
    const onKeyDown = (e) => {
      if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        sound.playClick();
        onSpin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMyTurn, game.phase, onSpin]);

  // Play sound on classic answer reveal
  useEffect(() => {
    if (game.phase === 'reveal' && game.answerResult) {
      const key = `${game.question?.id}-${game.answerResult.nextAt}`;
      if (lastRevealIdRef.current !== key) {
        lastRevealIdRef.current = key;
        if (game.answerResult.earnedCrownCategory) sound.playCrown();
        else if (game.answerResult.isCorrect) sound.playCorrect();
        else sound.playWrong();
      }
    }
  }, [game.phase, game.answerResult, game.question]);

  const enabledCatObjs = (game.enabledCategories || [])
    .map((id) => categories.find((c) => c.id === id))
    .filter(Boolean);

  const earnedCatObj = game.answerResult?.earnedCrownCategory
    ? categories.find((c) => c.id === game.answerResult.earnedCrownCategory)
    : null;

  const feedbackMeta =
    game.phase === 'reveal' && game.answerResult
      ? {
          isCorrect: game.answerResult.isCorrect,
          isTimeout: game.answerResult.optionIndex === -1,
          pointsEarned: game.answerResult.isCorrect
            ? game.answerResult.earnedCrownCategory
              ? 500
              : 200
            : 0,
          streak: activePlayer?.streak || 0,
          earnedCrownName: earnedCatObj?.names?.[lang] || earnedCatObj?.names?.es,
          subMessage: game.answerResult.turnContinues ? t.turnContinues : t.turnPasses,
        }
      : null;

  return (
    <main className="game-arena-layout classic-layout">
      {/* Main Classic Stage */}
      <div className="game-main-col">
        {/* Turn Header & 3-step Crown Charge Bar */}
        <div className={`turn-banner duo-card ${isMyTurn ? 'turn-mine' : ''}`}>
          <div className="turn-player-wrap">
            <PlayerAvatar avatar={activePlayer?.avatar} size={46} />
            <div>
              <span className="turn-overline">{isMyTurn ? t.yourTurn : t.turnOf}</span>
              <h2 className="turn-player-name">{activePlayer?.name}</h2>
            </div>
          </div>

          {/* 3-Step Crown Meter (Preguntados × Duolingo style) */}
          <div className="crown-meter-box">
            <span className="crown-meter-label">
              <Flame size={15} /> {t.crownCharge}
            </span>
            <div className="crown-charge-steps">
              {[0, 1, 2].map((step) => {
                const filled = (activePlayer?.crownCharge || 0) > step;
                return (
                  <div key={step} className={`charge-step ${filled ? 'filled' : ''}`}>
                    {filled ? <Flame size={16} /> : step + 1}
                  </div>
                );
              })}
              <div className="charge-arrow">→</div>
              <div className="charge-crown-goal">
                <Crown size={18} />
              </div>
            </div>
          </div>
        </div>

        {/* Phase 1: Wheel / Spinning */}
        {(game.phase === 'wheel' || game.phase === 'spinning') && (
          <section className="duo-card wheel-card">
            <SpinWheel
              t={t}
              lang={lang}
              categories={categories}
              enabledCategories={game.enabledCategories}
              wheelResult={game.wheelResult}
              isMyTurn={isMyTurn}
              isSpinning={game.phase === 'spinning'}
              onSpin={onSpin}
            />

            {isMyTurn && game.phase === 'wheel' && (
              <button
                type="button"
                className="duo-btn duo-btn-amber duo-btn-xl spin-cta-btn"
                onClick={() => {
                  sound.playClick();
                  onSpin();
                }}
              >
                <Sparkles size={20} />
                <span>{t.spinWheel}</span>
              </button>
            )}
          </section>
        )}

        {/* Phase 2: Choose Crown Category */}
        {game.phase === 'choose_crown' && (
          <section className="duo-card crown-picker-card">
            <div className="crown-picker-head">
              <CategoryMascot type="crown" size={64} />
              <h2>{t.chooseCrownTitle}</h2>
              <p>
                {isMyTurn
                  ? t.chooseCrownSub
                  : `${activePlayer?.name} ${t.waitingCrownChoice}`}
              </p>
            </div>

            <div className="crown-choice-grid">
              {enabledCatObjs.map((cat) => {
                const alreadyOwned = activePlayer?.crowns?.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`crown-choice-tile ${alreadyOwned ? 'owned' : ''}`}
                    style={{
                      '--cat-color': cat.color,
                      '--cat-dark': cat.darkColor,
                    }}
                    disabled={!isMyTurn || alreadyOwned}
                    onClick={() => {
                      sound.playClick();
                      onChooseCrown(cat.id);
                    }}
                  >
                    <CategoryMascot type={cat.mascot} size={52} />
                    <strong>{cat.names[lang] || cat.names.es}</strong>
                    {alreadyOwned && (
                      <span className="owned-check">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Phase 3 & 4: Question & Reveal */}
        {(game.phase === 'question' || game.phase === 'reveal') && (
          <QuestionCard
            t={t}
            lang={lang}
            question={game.question}
            categories={categories}
            serverClockOffset={serverClockOffset}
            globalMuted={muted}
            volume={volume}
            onChangeVolume={onChangeVolume}
            canAnswer={isMyTurn}
            selectedOption={
              game.phase === 'reveal' ? game.answerResult?.optionIndex ?? null : null
            }
            isReveal={game.phase === 'reveal'}
            correctIndex={game.answerResult?.correctIndex}
            isCrownChallenge={game.isCrownQuestion}
            feedbackMeta={feedbackMeta}
            onSelectOption={onSubmitAnswer}
            canContinue={isMyTurn || isHost}
            onContinue={onContinue}
            continueLabel={t.continueBtn}
            spectatingLabel={!isMyTurn ? `${t.spectatingTurn} ${activePlayer?.name}` : null}
          />
        )}
      </div>

      {/* Sidebar: Players & Crown Collections */}
      <aside className="duo-card leaderboard-panel classic-roster">
        <h3 className="section-title">
          <Crown size={19} />
          <span>
            {t.crowns} ({game.crownsToWin})
          </span>
        </h3>

        <ul className="classic-players-list">
          {players.map((p) => {
            const isCurrent = p.id === game.activePlayerId;
            return (
              <li
                key={p.id}
                className={`classic-player-card ${isCurrent ? 'is-turn' : ''} ${
                  p.id === myId ? 'is-me' : ''
                }`}
              >
                <div className="classic-p-top">
                  <PlayerAvatar avatar={p.avatar} size={36} />
                  <div className="classic-p-meta">
                    <span className="rank-name">{p.name}</span>
                    <span className="classic-p-score">
                      {p.crowns.length}/{game.crownsToWin} 👑 · {p.score} pts
                    </span>
                  </div>
                </div>

                <div className="crown-slots-row">
                  {enabledCatObjs.map((cat) => {
                    const owned = p.crowns.includes(cat.id);
                    return (
                      <div
                        key={cat.id}
                        className={`crown-slot ${owned ? 'earned' : 'locked'}`}
                        style={{ '--cat-color': cat.color }}
                        title={cat.names[lang] || cat.names.es}
                      >
                        <CategoryMascot type={cat.mascot} size={26} />
                      </div>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      </aside>
    </main>
  );
}
