import React, { useEffect } from 'react';
import { Trophy, RotateCcw, Home, Crown, Flame, Target } from 'lucide-react';
import { PlayerAvatar, CategoryMascot } from './Mascots';
import { sound } from '../utils/sound';

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: (i * 37) % 100,
  delay: (i % 7) * 0.22,
  color: ['#58CC02', '#FFC800', '#1CB0F6', '#EC4899', '#8B5CF6', '#FF4B4B'][i % 6],
}));

export function PodiumView({ t, room, myId, onPlayAgain, onBackToLobby }) {
  const isHost = room.hostId === myId;
  const isClassic = room.settings.mode === 'classic';

  useEffect(() => {
    sound.playFanfare();
  }, []);

  const ranked = [...room.players].sort((a, b) => {
    if (isClassic && b.crowns.length !== a.crowns.length) {
      return b.crowns.length - a.crowns.length;
    }
    return b.score - a.score;
  });

  const winner = ranked[0];
  const top3 = [ranked[1], ranked[0], ranked[2]].filter(Boolean);

  return (
    <main className="podium-layout">
      <div className="confetti-layer" aria-hidden="true">
        {CONFETTI_PIECES.map((c) => (
          <span
            key={c.id}
            className="confetti-dot"
            style={{
              left: `${c.left}%`,
              animationDelay: `${c.delay}s`,
              background: c.color,
            }}
          />
        ))}
      </div>

      <section className="duo-card podium-card">
        <div className="podium-header">
          <CategoryMascot type="crown" size={68} />
          <span className="podium-overline">{t.gameFinished}</span>
          <h1 className="podium-title">
            {winner?.name} — {t.winnerTitle}
          </h1>
        </div>

        {/* Visual Stepped Podium */}
        <div className="podium-steps">
          {top3.map((p) => {
            const rankNum = ranked.findIndex((r) => r.id === p.id) + 1;
            return (
              <div key={p.id} className={`podium-col place-${rankNum}`}>
                <div className="podium-avatar-stack">
                  {rankNum === 1 && <Crown className="winner-crown-float" size={28} />}
                  <PlayerAvatar avatar={p.avatar} size={rankNum === 1 ? 68 : 54} />
                </div>
                <strong className="podium-player-name">{p.name}</strong>
                <span className="podium-player-pts">
                  {isClassic ? `${p.crowns.length} 👑 · ` : ''}
                  {p.score} pts
                </span>
                <div className="podium-pillar">
                  <span>#{rankNum}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Full Stats Table */}
        <div className="stats-table-wrap">
          <table className="stats-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{t.players}</th>
                {isClassic && (
                  <th>
                    <Crown size={14} /> {t.crowns}
                  </th>
                )}
                <th>
                  <Trophy size={14} /> {t.score}
                </th>
                <th>
                  <Target size={14} /> {t.accuracy}
                </th>
                <th>
                  <Flame size={14} /> {t.bestStreak}
                </th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((p, idx) => {
                const total = p.correctCount + p.wrongCount;
                const acc = total > 0 ? Math.round((p.correctCount / total) * 100) : 0;
                return (
                  <tr key={p.id} className={p.id === myId ? 'is-me-row' : ''}>
                    <td>
                      <strong>#{idx + 1}</strong>
                    </td>
                    <td>
                      <div className="table-player-cell">
                        <PlayerAvatar avatar={p.avatar} size={30} />
                        <span>{p.name}</span>
                      </div>
                    </td>
                    {isClassic && <td>{p.crowns.length} 👑</td>}
                    <td>
                      <strong>{p.score}</strong>
                    </td>
                    <td>
                      {acc}% ({p.correctCount}/{total})
                    </td>
                    <td>{p.bestStreak}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {isHost ? (
          <div className="podium-actions">
            <button
              type="button"
              className="duo-btn duo-btn-green duo-btn-lg"
              onClick={() => {
                sound.playClick();
                onPlayAgain();
              }}
            >
              <RotateCcw size={20} />
              <span>{t.playAgain}</span>
            </button>
            <button
              type="button"
              className="duo-btn duo-btn-sky duo-btn-lg"
              onClick={() => {
                sound.playClick();
                onBackToLobby();
              }}
            >
              <Home size={20} />
              <span>{t.backToLobby}</span>
            </button>
          </div>
        ) : (
          <div className="waiting-pill">{t.waitingHost}</div>
        )}
      </section>
    </main>
  );
}
