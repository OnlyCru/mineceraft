import React, { useState, useEffect } from 'react';
import { Sparkles, Users, Gamepad2, Globe2, ArrowRight, PlusCircle } from 'lucide-react';
import { CategoryMascot } from './Mascots';
import { AvatarStudio } from './AvatarStudio';
import { loadSavedAvatar, saveAvatar } from '../utils/avatar';
import { sound } from '../utils/sound';

export function HomeView({ t, lang, onCreateRoom, onJoinRoom, errorMsg }) {
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem('pregunduo_name') || '';
    } catch {
      return '';
    }
  });
  const [avatar, setAvatar] = useState(() => loadSavedAvatar());
  const [roomCode, setRoomCode] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    if (code) setRoomCode(code.toUpperCase().slice(0, 6));
  }, []);

  const handleAvatarChange = (nextAvatar) => {
    setAvatar(nextAvatar);
    saveAvatar(nextAvatar);
  };

  const persistProfile = (n, av) => {
    try {
      localStorage.setItem('pregunduo_name', n);
    } catch {}
    saveAvatar(av);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    sound.playClick();
    const finalName = name.trim() || 'Jugador';
    persistProfile(finalName, avatar);
    onCreateRoom({ name: finalName, avatar });
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (!roomCode.trim()) return;
    sound.playClick();
    const finalName = name.trim() || 'Jugador';
    persistProfile(finalName, avatar);
    onJoinRoom({ code: roomCode.trim().toUpperCase(), name: finalName, avatar });
  };

  return (
    <main className="home-layout">
      <section className="home-hero">
        <div className="mascot-parade" aria-hidden="true">
          <div className="parade-bubble" style={{ '--delay': '0s', '--bg': '#FEF3C7' }}>
            <CategoryMascot type="helmet" size={48} />
          </div>
          <div className="parade-bubble" style={{ '--delay': '0.15s', '--bg': '#EDE9FE' }}>
            <CategoryMascot type="gamepad" size={52} />
          </div>
          <div className="parade-bubble parade-center" style={{ '--delay': '0.08s', '--bg': '#E7F9D7' }}>
            <CategoryMascot type="flask" size={62} />
          </div>
          <div className="parade-bubble" style={{ '--delay': '0.22s', '--bg': '#FCE7F3' }}>
            <CategoryMascot type="popcorn" size={52} />
          </div>
          <div className="parade-bubble" style={{ '--delay': '0.3s', '--bg': '#DFF4FF' }}>
            <CategoryMascot type="globe" size={48} />
          </div>
        </div>

        <h1 className="hero-title">{t.heroTitle}</h1>
        <p className="hero-sub">{t.heroSub}</p>

        <div className="feature-pills">
          <span className="feature-pill pill-green"><Sparkles size={15} /> {t.featuresParty}</span>
          <span className="feature-pill pill-amber"><Gamepad2 size={15} /> {t.featuresClassic}</span>
          <span className="feature-pill pill-purple"><Users size={15} /> {t.featuresDecks}</span>
          <span className="feature-pill pill-sky"><Globe2 size={15} /> {t.featuresLang}</span>
        </div>
      </section>

      <section className="duo-card home-card">
        <div className="form-group">
          <label className="field-label" htmlFor="player-name-input">
            {t.yourName}
          </label>
          <input
            id="player-name-input"
            type="text"
            className="duo-input"
            maxLength={18}
            placeholder={t.namePlaceholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <span className="field-label">{t.chooseAvatar}</span>
          <AvatarStudio t={t} lang={lang} value={avatar} onChange={handleAvatarChange} compact />
        </div>

        {errorMsg && (
          <div className="error-banner" role="alert">
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          className="duo-btn duo-btn-green duo-btn-lg full-width"
          onClick={handleCreate}
        >
          <PlusCircle size={22} />
          <span>{t.createRoom}</span>
        </button>

        <div className="divider-label">
          <span>{t.orJoin}</span>
        </div>

        <form className="join-row" onSubmit={handleJoin}>
          <input
            type="text"
            className="duo-input code-input"
            maxLength={6}
            placeholder={t.roomCodePlaceholder}
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            aria-label={t.roomCodePlaceholder}
          />
          <button
            type="submit"
            className="duo-btn duo-btn-sky duo-btn-lg"
            disabled={!roomCode.trim()}
          >
            <span>{t.joinRoom}</span>
            <ArrowRight size={20} />
          </button>
        </form>
      </section>
    </main>
  );
}
