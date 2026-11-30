import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Calendar, Target, Globe2, Clock, Share2, Check, Home, RotateCcw, Trophy } from 'lucide-react';
import { QuestionCard } from './QuestionCard';
import { GaussianChart } from './GaussianChart';
import { sound } from '../utils/sound';

function formatCountdown(targetMs) {
  const diff = Math.max(0, targetMs - Date.now());
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function DailyChallengeView({
  t,
  lang,
  categories,
  muted,
  volume,
  onChangeVolume,
  initialCompletedSummary,
  onCompleteDaily,
  onExit,
}) {
  const [loading, setLoading] = useState(!initialCompletedSummary);
  const [sessionId, setSessionId] = useState(null);
  const [dateKey, setDateKey] = useState(initialCompletedSummary?.dateKey || '');
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState(null);
  const [totalScore, setTotalScore] = useState(0);
  const [results, setResults] = useState([]);
  const [clockOffset, setClockOffset] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [revealData, setRevealData] = useState(null);
  const [finalSummary, setFinalSummary] = useState(initialCompletedSummary || null);
  const [isPractice, setIsPractice] = useState(false);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState('');
  const timeoutSubmittedRef = useRef(false);

  const startNewRun = useCallback(async (practice = false) => {
    setLoading(true);
    setFinalSummary(null);
    setRevealData(null);
    setSelectedOption(null);
    setIsPractice(practice);
    timeoutSubmittedRef.current = false;

    try {
      const res = await fetch('/api/daily/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPractice: practice }),
      });
      const data = await res.json();
      setSessionId(data.sessionId);
      setDateKey(data.dateKey);
      setTotalQuestions(data.totalQuestions);
      setQuestionIndex(data.questionIndex);
      setTotalScore(data.totalScore);
      setResults(data.results || []);
      setQuestion(data.question);
      if (data.serverNow) setClockOffset(data.serverNow - Date.now());
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh live global stats if viewing already-completed result
  useEffect(() => {
    if (!initialCompletedSummary) {
      startNewRun(false);
      return;
    }
    fetch(
      `/api/daily/stats?date=${encodeURIComponent(initialCompletedSummary.dateKey)}&score=${encodeURIComponent(initialCompletedSummary.score)}`
    )
      .then((r) => r.json())
      .then((fresh) => {
        if (fresh?.mean) {
          setFinalSummary((prev) => ({
            ...prev,
            ...fresh,
          }));
        }
      })
      .catch(() => {});
  }, [initialCompletedSummary, startNewRun]);

  // Countdown to next UTC daily reset
  useEffect(() => {
    if (!finalSummary?.nextResetAt) return;
    const tick = () => setCountdown(formatCountdown(finalSummary.nextResetAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [finalSummary?.nextResetAt]);

  const submitAnswer = useCallback(
    async (optionIndex) => {
      if (!sessionId || revealData) return;
      setSelectedOption(optionIndex);
      timeoutSubmittedRef.current = true;

      const res = await fetch('/api/daily/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, optionIndex }),
      });
      const data = await res.json();
      if (data.error) return;

      if (data.isCorrect) sound.playCorrect();
      else sound.playWrong();

      setTotalScore(data.totalScore);
      setResults(data.results || []);
      setQuestion(data.question);
      setRevealData(data);
    },
    [sessionId, revealData]
  );

  // Auto-submit timeout when 20s expires
  useEffect(() => {
    if (!question || revealData || finalSummary) return;
    timeoutSubmittedRef.current = false;
    const approxNow = Date.now() + clockOffset;
    const remain = Math.max(100, question.durationMs - (approxNow - question.startedAt));
    const timer = setTimeout(() => {
      if (!timeoutSubmittedRef.current) {
        submitAnswer(-1);
      }
    }, remain + 150);
    return () => clearTimeout(timer);
  }, [question, revealData, finalSummary, clockOffset, submitAnswer]);

  const handleContinue = async () => {
    if (!revealData) return;

    if (revealData.isFinished && revealData.finalSummary) {
      sound.playFanfare();
      setFinalSummary(revealData.finalSummary);
      if (!isPractice && onCompleteDaily) {
        onCompleteDaily(revealData.finalSummary);
      }
      return;
    }

    const res = await fetch('/api/daily/next', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    });
    const data = await res.json();
    if (data.error) return;

    setRevealData(null);
    setSelectedOption(null);
    timeoutSubmittedRef.current = false;
    setQuestionIndex(data.questionIndex);
    setQuestion(data.question);
    if (data.serverNow) setClockOffset(data.serverNow - Date.now());
  };

  const handleShare = async () => {
    if (!finalSummary) return;
    const boxes = (finalSummary.results || []).map((ok) => (ok ? '🟩' : '🟥')).join('');
    const text = `mineceraft · ${t.dailyTitle} (${finalSummary.dateKey})\n${boxes}\n${finalSummary.score.toLocaleString()} pts · ${t.dailyBetterThan} ${finalSummary.percentile}% 🌍`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  if (loading) {
    return (
      <main className="daily-layout">
        <div className="duo-card daily-loading-card">{t.dailyLoading}</div>
      </main>
    );
  }

  if (finalSummary) {
    return (
      <main className="daily-layout">
        <section className="duo-card daily-results-card">
          <div className="daily-results-head">
            <span className="daily-date-chip">
              <Calendar size={14} /> {t.dailyTitle} · {finalSummary.dateKey}
            </span>
            <h1 className="daily-results-title">{t.dailyCompleteHeading}</h1>
            <p className="daily-anon-note">{t.dailyAnonNote}</p>
          </div>

          <GaussianChart
            t={t}
            score={finalSummary.score}
            maxScore={finalSummary.maxScore}
            mean={finalSummary.mean}
            stdDev={finalSummary.stdDev}
            percentile={finalSummary.percentile}
            deltaFromMean={finalSummary.deltaFromMean}
          />

          {/* Result dot strip (10 questions) */}
          {Array.isArray(finalSummary.results) && finalSummary.results.length > 0 && (
            <div className="daily-result-strip" aria-label="Results">
              {finalSummary.results.map((ok, i) => (
                <span key={i} className={`daily-sq ${ok ? 'ok' : 'bad'}`}>
                  {i + 1}
                </span>
              ))}
            </div>
          )}

          {/* Anonymous global summary stats */}
          <div className="daily-stat-grid">
            <div className="daily-stat-box">
              <Target size={18} />
              <span className="daily-stat-label">{t.dailyCorrectStat}</span>
              <strong>
                {finalSummary.correctCount}/{finalSummary.totalQuestions || 10}
              </strong>
            </div>

            <div className="daily-stat-box">
              <Globe2 size={18} />
              <span className="daily-stat-label">{t.dailyGlobalAvg}</span>
              <strong>{finalSummary.mean?.toLocaleString()} pts</strong>
            </div>

            <div className="daily-stat-box">
              <Clock size={18} />
              <span className="daily-stat-label">{t.dailyAvgTime}</span>
              <strong>{finalSummary.avgTimeSec}s</strong>
            </div>
          </div>

          {countdown && (
            <div className="daily-next-timer">
              <Clock size={15} /> {t.dailyNextIn} <strong>{countdown}</strong>
            </div>
          )}

          <div className="daily-result-actions">
            <button
              type="button"
              className="duo-btn duo-btn-sky duo-btn-lg"
              onClick={handleShare}
            >
              {copied ? <Check size={19} /> : <Share2 size={19} />}
              <span>{copied ? t.dailyCopied : t.dailyShare}</span>
            </button>

            <button
              type="button"
              className="duo-btn duo-btn-amber duo-btn-lg"
              onClick={() => {
                sound.playClick();
                startNewRun(true);
              }}
            >
              <RotateCcw size={19} />
              <span>{t.dailyPracticeAgain}</span>
            </button>

            <button
              type="button"
              className="duo-btn duo-btn-green duo-btn-lg"
              onClick={() => {
                sound.playClick();
                onExit();
              }}
            >
              <Home size={19} />
              <span>{t.dailyBackHome}</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="daily-layout">
      <div className="daily-hud">
        <div className="hud-pill">
          <Calendar size={16} />
          <strong>{t.dailyTitle}</strong> · {questionIndex + 1}/{totalQuestions}
        </div>

        <div className="daily-progress-dots" aria-hidden="true">
          {Array.from({ length: totalQuestions }, (_, idx) => {
            let cls = '';
            if (idx < results.length) cls = results[idx] ? 'dot-ok' : 'dot-bad';
            else if (idx === questionIndex) cls = 'dot-now';
            return <span key={idx} className={`daily-dot ${cls}`} />;
          })}
        </div>

        <div className="hud-pill hud-score-pill">
          <Trophy size={16} />
          <strong>{totalScore.toLocaleString()}</strong> pts
        </div>
      </div>

      <QuestionCard
        t={t}
        lang={lang}
        question={question}
        categories={categories}
        serverClockOffset={clockOffset}
        globalMuted={muted}
        volume={volume}
        onChangeVolume={onChangeVolume}
        canAnswer={!revealData}
        selectedOption={selectedOption}
        isReveal={Boolean(revealData)}
        correctIndex={revealData?.correctIndex}
        feedbackMeta={
          revealData
            ? {
                isCorrect: revealData.isCorrect,
                isTimeout: revealData.isTimeout,
                pointsEarned: revealData.pointsEarned,
                streak: 0,
              }
            : null
        }
        onSelectOption={submitAnswer}
        canContinue={Boolean(revealData)}
        onContinue={handleContinue}
        continueLabel={revealData?.isFinished ? t.dailySeeResults : t.nextRound}
      />
    </main>
  );
}
