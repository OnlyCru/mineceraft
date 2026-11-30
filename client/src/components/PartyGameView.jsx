import React, { useEffect, useState, useRef } from 'react';
import { Trophy, Flame, CheckCircle2, Users } from 'lucide-react';
import { QuestionCard } from './QuestionCard';
import { PlayerAvatar } from './Mascots';
import { sound } from '../utils/sound';

export function PartyGameView({
  t,
  lang,
  room,
  myId,
  categories,
  serverClockOffset,
  muted,
  volume,
  onChangeVolume,
  onSubmitAnswer,
  onNextRound,
}) {
  const { game, players } = room;
  const [mySelected, setMySelected] = useState(null);
  const lastSoundRoundRef = useRef(0);

  // Reset local selection when a new round begins
  useEffect(() => {
    if (game?.phase === 'question') {
      setMySelected(null);
    }
  }, [game?.round, game?.phase]);

  // Play reveal sound once per round
  useEffect(() => {
    if (game?.phase === 'reveal' && lastSoundRoundRef.current !== game.round) {
      lastSoundRoundRef.current = game.round;
      const myAns = game.revealData?.answers?.[myId];
      if (myAns?.isCorrect) sound.playCorrect();
      else sound.playWrong();
    }
  }, [game?.phase, game?.round, game?.revealData, myId]);

  const isReveal = game.phase === 'reveal';
  const myRevealAns = isReveal ? game.revealData?.answers?.[myId] : null;
  const me = players.find((p) => p.id === myId);
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const isHost = room.hostId === myId;

  const feedbackMeta = isReveal
    ? {
        isCorrect: Boolean(myRevealAns?.isCorrect),
        isTimeout: myRevealAns?.optionIndex === -1,
        pointsEarned: myRevealAns?.pointsEarned || 0,
        streak: me?.streak || 0,
      }
    : null;

  return (
    <main className="game-arena-layout">
      <div className="game-main-col">
        <div className="party-hud">
          <div className="hud-pill hud-round">
            {t.roundLabel} <strong>{game.round}</strong> {t.of} {game.totalRounds}
          </div>
          <div className="hud-pill hud-answered">
            <Users size={16} />
            <strong>{game.answeredPlayerIds?.length || 0}</strong>/{players.length} {t.answered}
          </div>
        </div>

        <QuestionCard
          t={t}
          lang={lang}
          question={game.question}
          categories={categories}
          serverClockOffset={serverClockOffset}
          globalMuted={muted}
          volume={volume}
          onChangeVolume={onChangeVolume}
          canAnswer={true}
          selectedOption={isReveal ? myRevealAns?.optionIndex ?? mySelected : mySelected}
          isReveal={isReveal}
          correctIndex={game.revealData?.correctIndex}
          feedbackMeta={feedbackMeta}
          onSelectOption={(idx) => {
            setMySelected(idx);
            onSubmitAnswer(idx);
          }}
          canContinue={isHost}
          onContinue={onNextRound}
          continueLabel={t.nextRound}
        />
      </div>

      <aside className="duo-card leaderboard-panel">
        <h3 className="section-title">
          <Trophy size={19} />
          <span>{t.leaderboard}</span>
        </h3>

        <ul className="live-rank-list">
          {sortedPlayers.map((p, idx) => {
            const hasAnswered = game.answeredPlayerIds?.includes(p.id);
            const roundAns = isReveal ? game.revealData?.answers?.[p.id] : null;
            return (
              <li key={p.id} className={`live-rank-row ${p.id === myId ? 'is-me' : ''}`}>
                <span className={`rank-pos rank-${idx + 1}`}>#{idx + 1}</span>
                <PlayerAvatar avatar={p.avatar} size={36} />
                <div className="rank-info">
                  <span className="rank-name">{p.name}</span>
                  <div className="rank-sub-stats">
                    {p.streak >= 2 && (
                      <span className="mini-flame">
                        <Flame size={12} /> {p.streak}
                      </span>
                    )}
                    {!isReveal && hasAnswered && (
                      <span className="answered-dot">
                        <CheckCircle2 size={13} />
                      </span>
                    )}
                    {isReveal && roundAns && (
                      <span className={`round-delta ${roundAns.isCorrect ? 'pos' : 'neg'}`}>
                        {roundAns.isCorrect ? `+${roundAns.pointsEarned}` : '+0'}
                      </span>
                    )}
                  </div>
                </div>
                <strong className="rank-score">{p.score}</strong>
              </li>
            );
          })}
        </ul>
      </aside>
    </main>
  );
}
