import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Disc3, Mic2, Calendar, Music } from 'lucide-react';

export function AudioClipPlayer({
  t,
  audioUrl,
  clipType,
  isReveal,
  trackMeta,
  globalMuted,
  volume = 0.35,
  onChangeVolume,
}) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;

    setProgress(0);
    setNeedsTap(false);
    el.src = audioUrl;
    el.currentTime = 0;
    el.volume = globalMuted ? 0 : volume;

    const tryPlay = async () => {
      try {
        await el.play();
        setIsPlaying(true);
        setNeedsTap(false);
      } catch {
        setIsPlaying(false);
        setNeedsTap(true);
      }
    };
    tryPlay();

    return () => {
      el.pause();
      el.removeAttribute('src');
      el.load();
    };
  }, [audioUrl]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = globalMuted ? 0 : volume;
  }, [volume, globalMuted]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
        setNeedsTap(false);
      } catch {
        setNeedsTap(true);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = async () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    try {
      await el.play();
      setIsPlaying(true);
      setNeedsTap(false);
    } catch {
      setNeedsTap(true);
    }
  };

  const promptBadge =
    clipType === 'year'
      ? { icon: Calendar, label: t.clipTypeYear }
      : clipType === 'title'
      ? { icon: Music, label: t.clipTypeTitle }
      : { icon: Mic2, label: t.clipTypeArtist };
  const PromptIcon = promptBadge.icon;

  return (
    <div className={`hitster-player ${isReveal ? 'hitster-revealed' : ''}`}>
      <audio
        ref={audioRef}
        preload="auto"
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration > 0) setProgress((el.currentTime / el.duration) * 100);
        }}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Vinyl Disc / Revealed Album Art */}
      <div className="vinyl-slot">
        {isReveal && trackMeta?.artworkUrl ? (
          <img
            src={trackMeta.artworkUrl}
            alt={trackMeta.title}
            className="revealed-artwork"
          />
        ) : (
          <div className={`vinyl-disc ${isPlaying ? 'spinning' : ''}`}>
            <div className="vinyl-grooves" />
            <div className="vinyl-label">
              <Disc3 size={22} />
            </div>
          </div>
        )}
      </div>

      {/* Info & Equalizer */}
      <div className="hitster-center">
        {isReveal && trackMeta ? (
          <div className="revealed-track-info">
            <strong className="revealed-title">{trackMeta.title}</strong>
            <span className="revealed-artist">
              {trackMeta.artist} · <span className="revealed-year">{trackMeta.year}</span>
            </span>
          </div>
        ) : (
          <div className="mystery-track-row">
            <span className="hitster-mode-tag">
              <PromptIcon size={14} /> {promptBadge.label}
            </span>
            <div className={`eq-bars ${isPlaying ? 'playing' : ''}`} aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
        )}

        <div className="audio-progress-bar">
          <div className="audio-progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="hitster-controls">
          <button
            type="button"
            className={`duo-btn duo-btn-sm ${needsTap ? 'duo-btn-amber pulse-cta' : 'duo-btn-sky'}`}
            onClick={togglePlay}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
            <span>{needsTap ? t.tapToListen : isPlaying ? t.pauseClip : t.playClip}</span>
          </button>

          <button
            type="button"
            className="icon-pill-btn audio-mini-btn"
            onClick={handleReplay}
            title={t.replayClip}
            aria-label={t.replayClip}
          >
            <RotateCcw size={15} />
          </button>

          <label className="audio-vol-wrap" aria-label="Volume">
            {volume === 0 || globalMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              value={globalMuted ? 0 : volume}
              onChange={(e) => onChangeVolume?.(Number(e.target.value))}
              className="audio-vol-slider"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
