import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Clock, Crown, Flame, ArrowRight, Keyboard } from 'lucide-react';
import { CategoryMascot } from './Mascots';
import { AudioClipPlayer } from './AudioClipPlayer';
import { sound } from '../utils/sound';

export function QuestionCard({
  t,
  lang,
  question,
  categories,
  serverClockOffset = 0,
  globalMuted = false,
  volume = 0.35,
  onChangeVolume,
  canAnswer,
  selectedOption,
  isReveal,
  correctIndex,
  isCrownChallenge = false,
  feedbackMeta, // { isCorrect, isTimeout, pointsEarned, streak, earnedCrownName, subMessage }
  onSelectOption,
  canContinue,
  onContinue,
  continueLabel,
  spectatingLabel,
}) {
  const [secsLeft, setSecsLeft] = useState(() => Math.ceil((question?.durationMs || 20000) / 1000));

  // Only re-render when the displayed integer second actually changes (1x/sec instead of 10x/sec!)
  useEffect(() => {
    if (!question || isReveal) return;
    const updateSec = () => {
      const approxServerNow = Date.now() + serverClockOffset;
      const rem = Math.max(0, question.durationMs - (approxServerNow - question.startedAt));
      const nextSec = Math.ceil(rem / 1000);
      setSecsLeft((prev) => (prev === nextSec ? prev : nextSec));
    };
    updateSec();
    const id = setInterval(updateSec, 250);
    return () => clearInterval(id);
  }, [question, isReveal, serverClockOffset]);

  // Keyboard shortcuts 1-4 on PC
  useEffect(() => {
    if (!canAnswer || isReveal || selectedOption !== null) return;
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const num = Number(e.key);
      if (num >= 1 && num <= 4) {
        e.preventDefault();
        sound.playClick();
        onSelectOption(num - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canAnswer, isReveal, selectedOption, onSelectOption]);

  if (!question) return null;

  const cat = categories.find((c) => c.id === question.category);
  const sub = cat?.subcategories?.find((s) => s.id === question.subcategory);
  const tr = question.translations?.[lang] || question.translations?.es || question.translations?.en;

  const totalSecs = Math.max(1, Math.round(question.durationMs / 1000));
  const pct = Math.max(0, Math.min(100, (secsLeft / totalSecs) * 100));
  const timerState = pct < 25 ? 'danger' : pct < 50 ? 'warn' : 'ok';
  const elapsedInitMs = Math.max(0, Date.now() + serverClockOffset - question.startedAt);

  return (
    <div className="question-shell">
      <div
        className="question-card duo-card"
        style={{
          '--cat-color': cat?.color || '#58CC02',
          '--cat-dark': cat?.darkColor || '#46A302',
        }}
      >
        {/* Top category banner */}
        <div className="question-banner">
          <div className="question-cat-left">
            <div className="question-mascot-wrap">
              <CategoryMascot type={cat?.mascot || 'owl'} size={52} />
            </div>
            <div>
              <div className="question-cat-badges">
                <span className="q-cat-title">{cat?.names?.[lang] || cat?.names?.es}</span>
                {sub && (
                  <span className="q-sub-badge">{sub.names?.[lang] || sub.names?.es}</span>
                )}
              </div>
              {isCrownChallenge && (
                <div className="crown-challenge-pill">
                  <Crown size={14} />
                  <span>{t.crownChallengeBadge}</span>
                </div>
              )}
            </div>
          </div>

          <div className={`timer-pill timer-${timerState}`}>
            <Clock size={17} />
            <span>{isReveal ? '0' : secsLeft}s</span>
          </div>
        </div>

        {/* Pure transform-based progress bar (zero layout reflow on CPU) */}
        <div className="duo-progress-track">
          <div
            key={question.id + '-' + question.startedAt}
            className={`duo-progress-fill fill-${timerState} ${isReveal ? 'fill-stopped' : 'fill-running'}`}
            style={
              isReveal
                ? { transform: 'scaleX(0)' }
                : {
                    animationDuration: `${question.durationMs}ms`,
                    animationDelay: `-${Math.min(question.durationMs, elapsedInitMs)}ms`,
                  }
            }
          />
        </div>

        {spectatingLabel && !isReveal && (
          <div className="spectator-banner">{spectatingLabel}</div>
        )}

        {/* Question text */}
        <h2 className="question-text">{tr?.q}</h2>

        {/* Hitster-style Audio Clip Player when question has a song preview */}
        {question.isAudioClip && question.audioUrl && (
          <div className="question-audio-wrap">
            <AudioClipPlayer
              t={t}
              audioUrl={question.audioUrl}
              clipType={question.clipType}
              isReveal={isReveal}
              trackMeta={question.trackMeta}
              globalMuted={globalMuted}
              volume={volume}
              onChangeVolume={onChangeVolume}
            />
          </div>
        )}

        {/* 4 Chunky Answer Buttons */}
        <div className="options-grid">
          {(tr?.options || []).map((optText, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrectOpt = isReveal && correctIndex === idx;
            const isWrongChosen = isReveal && isSelected && correctIndex !== idx;

            let stateClass = '';
            if (isCorrectOpt) stateClass = 'opt-correct';
            else if (isWrongChosen) stateClass = 'opt-wrong';
            else if (isSelected) stateClass = 'opt-selected';
            else if (isReveal) stateClass = 'opt-dimmed';

            return (
              <button
                key={idx}
                type="button"
                className={`answer-tile ${stateClass}`}
                disabled={!canAnswer || isReveal || selectedOption !== null}
                onClick={() => {
                  sound.playClick();
                  onSelectOption(idx);
                }}
              >
                <span className="keycap-badge">{idx + 1}</span>
                <span className="answer-text">{optText}</span>
                {isCorrectOpt && <CheckCircle2 className="answer-status-icon" size={22} />}
                {isWrongChosen && <XCircle className="answer-status-icon" size={22} />}
              </button>
            );
          })}
        </div>

        {canAnswer && !isReveal && selectedOption === null && (
          <p className="keyboard-hint">
            <Keyboard size={14} /> {t.keyboardHint}
          </p>
        )}

        {!isReveal && selectedOption !== null && canAnswer && (
          <div className="locked-waiting-pill">{t.waitingOthers}</div>
        )}
      </div>

      {/* Duolingo-style slide-up Feedback Banner */}
      {isReveal && feedbackMeta && (
        <div
          className={`feedback-banner ${
            feedbackMeta.isCorrect ? 'feedback-correct' : 'feedback-wrong'
          }`}
          role="status"
        >
          <div className="feedback-main">
            <div className="feedback-icon-circle">
              {feedbackMeta.isCorrect ? <CheckCircle2 size={30} /> : <XCircle size={30} />}
            </div>
            <div className="feedback-copy">
              <div className="feedback-title-row">
                <strong>
                  {feedbackMeta.isCorrect
                    ? t.correctTitle
                    : feedbackMeta.isTimeout
                    ? t.timeoutTitle
                    : t.wrongTitle}
                </strong>

                {feedbackMeta.pointsEarned > 0 && (
                  <span className="xp-chip">
                    +{feedbackMeta.pointsEarned} {t.pointsEarned}
                  </span>
                )}

                {feedbackMeta.streak >= 2 && (
                  <span className="streak-chip">
                    <Flame size={14} /> {t.streakLabel} x{feedbackMeta.streak}
                  </span>
                )}

                {feedbackMeta.earnedCrownName && (
                  <span className="crown-won-chip">
                    <Crown size={14} /> {t.crownWonBanner} ({feedbackMeta.earnedCrownName})
                  </span>
                )}
              </div>

              {tr?.explanation && <p className="feedback-explanation">{tr.explanation}</p>}
              {feedbackMeta.subMessage && (
                <p className="feedback-submsg">{feedbackMeta.subMessage}</p>
              )}
            </div>
          </div>

          {canContinue && onContinue && (
            <button
              type="button"
              className={`duo-btn ${
                feedbackMeta.isCorrect ? 'duo-btn-green' : 'duo-btn-red'
              } duo-btn-md`}
              onClick={() => {
                sound.playClick();
                onContinue();
              }}
            >
              <span>{continueLabel || t.continueBtn}</span>
              <ArrowRight size={18} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
