import React, { useEffect, useState, useCallback } from 'react';
import { socket } from './utils/socket';
import { UI_TEXT } from './i18n/translations';
import { sound } from './utils/sound';
import { applyMetaScheme, getStoredScheme, toggleColorScheme } from './utils/theme';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { LobbyView } from './components/LobbyView';
import { PartyGameView } from './components/PartyGameView';
import { ClassicGameView } from './components/ClassicGameView';
import { PodiumView } from './components/PodiumView';
import { DailyChallengeView } from './components/DailyChallengeView';
import { CityBackground } from './components/CityBackground';
import { saveAvatar } from './utils/avatar';

function getTodayUtcKey() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadTodayDailyResult() {
  try {
    const raw = localStorage.getItem('mineceraft_daily_result');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.dateKey === getTodayUtcKey()) return parsed;
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('pregunduo_lang');
      return ['es', 'en', 'pt'].includes(saved) ? saved : 'es';
    } catch {
      return 'es';
    }
  });
  const [muted, setMuted] = useState(() => {
    try {
      const saved = localStorage.getItem('mineceraft_muted') === 'true';
      sound.muted = saved;
      return saved;
    } catch {
      return false;
    }
  });
  const [volume, setVolume] = useState(() => {
    try {
      const raw = Number(localStorage.getItem('mineceraft_volume'));
      const val = Number.isFinite(raw) && raw >= 0 && raw <= 1 ? raw : 0.35;
      sound.volume = val;
      return val;
    } catch {
      sound.volume = 0.35;
      return 0.35;
    }
  });
  const [myId, setMyId] = useState(socket.id || '');
  const [catalog, setCatalog] = useState({ categories: [] });
  const [room, setRoom] = useState(null);
  const [inDaily, setInDaily] = useState(false);
  const [dailyCompletedToday, setDailyCompletedToday] = useState(() => loadTodayDailyResult());
  const [errorMsg, setErrorMsg] = useState('');
  const [clockOffset, setClockOffset] = useState(0);

  const t = UI_TEXT[lang] || UI_TEXT.es;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Sync theme override across browser tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'color-scheme') {
        applyMetaScheme(getStoredScheme());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Fetch initial catalog fallback + Socket.IO listeners
  useEffect(() => {
    fetch('/api/catalog')
      .then((r) => r.json())
      .then((data) => {
        if (data?.categories) setCatalog(data);
      })
      .catch(() => {});

    const onConnect = () => setMyId(socket.id);
    const onCatalog = (data) => setCatalog(data);
    const onRoomState = (nextRoom) => {
      setRoom(nextRoom);
      setInDaily(false);
      setErrorMsg('');
      if (nextRoom?.serverNow) {
        setClockOffset(nextRoom.serverNow - Date.now());
      }
    };

    socket.on('connect', onConnect);
    socket.on('catalog:data', onCatalog);
    socket.on('room:state', onRoomState);

    if (socket.connected) setMyId(socket.id);

    return () => {
      socket.off('connect', onConnect);
      socket.off('catalog:data', onCatalog);
      socket.off('room:state', onRoomState);
    };
  }, []);

  const handleChangeLang = useCallback((nextLang) => {
    setLang(nextLang);
    try {
      localStorage.setItem('pregunduo_lang', nextLang);
    } catch {}
    socket.emit('player:update', { language: nextLang });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sound.muted = next;
      try {
        localStorage.setItem('mineceraft_muted', String(next));
      } catch {}
      return next;
    });
  }, []);

  const handleChangeVolume = useCallback((nextVol) => {
    const clamped = Math.max(0, Math.min(1, Number(nextVol)));
    setVolume(clamped);
    sound.volume = clamped;
    try {
      localStorage.setItem('mineceraft_volume', String(clamped));
    } catch {}
    if (clamped > 0 && sound.muted) {
      setMuted(false);
      sound.muted = false;
      try {
        localStorage.setItem('mineceraft_muted', 'false');
      } catch {}
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    sound.playClick();
    toggleColorScheme();
  }, []);

  const handleCreateRoom = useCallback(
    ({ name, avatar }) => {
      setErrorMsg('');
      socket.emit('room:create', { name, avatar, language: lang }, (res) => {
        if (res?.ok && res.code) {
          const url = new URL(window.location.href);
          url.searchParams.set('room', res.code);
          url.searchParams.delete('mode');
          window.history.pushState({ inRoom: true, code: res.code }, '', url);
        }
      });
    },
    [lang]
  );

  const handleJoinRoom = useCallback(
    ({ code, name, avatar }) => {
      setErrorMsg('');
      socket.emit('room:join', { code, name, avatar, language: lang }, (res) => {
        if (!res?.ok) {
          if (res?.error === 'ROOM_FULL') setErrorMsg(t.errRoomFull);
          else setErrorMsg(t.errRoomNotFound);
        } else {
          const url = new URL(window.location.href);
          url.searchParams.set('room', res.code);
          url.searchParams.delete('mode');
          window.history.pushState({ inRoom: true, code: res.code }, '', url);
        }
      });
    },
    [lang, t]
  );

  const handleStartDaily = useCallback(() => {
    setErrorMsg('');
    setInDaily(true);
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    url.searchParams.set('mode', 'daily');
    window.history.pushState({ inDaily: true }, '', url);
  }, []);

  const handleCompleteDaily = useCallback((summary) => {
    setDailyCompletedToday(summary);
    try {
      localStorage.setItem('mineceraft_daily_result', JSON.stringify(summary));
    } catch {}
  }, []);

  const handleLeaveRoom = useCallback(() => {
    sound.playClick();
    socket.emit('room:leave');
    setRoom(null);
    setInDaily(false);
    setErrorMsg('');
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    url.searchParams.delete('mode');
    window.history.pushState({ inRoom: false }, '', url);
  }, []);

  const handleGoHome = useCallback(() => {
    sound.playClick();
    if (room) {
      socket.emit('room:leave');
      setRoom(null);
    }
    if (inDaily) {
      setInDaily(false);
    }
    setErrorMsg('');
    const url = new URL(window.location.href);
    if (url.searchParams.has('room') || url.searchParams.has('mode')) {
      url.searchParams.delete('room');
      url.searchParams.delete('mode');
      window.history.pushState({ inRoom: false }, '', url);
    }
  }, [room, inDaily]);

  // Support browser Back button returning smoothly from room or Daily Challenge to Home
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      if (!params.get('room') && room) {
        socket.emit('room:leave');
        setRoom(null);
        setErrorMsg('');
      }
      if (params.get('mode') !== 'daily' && inDaily) {
        setInDaily(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [room, inDaily]);

  const handleUpdateAvatar = useCallback((nextAvatar) => {
    saveAvatar(nextAvatar);
    socket.emit('player:update', { avatar: nextAvatar });
  }, []);

  return (
    <div className="app-shell">
      <CityBackground />

      <TopBar
        t={t}
        lang={lang}
        onChangeLang={handleChangeLang}
        muted={muted}
        volume={volume}
        onChangeVolume={handleChangeVolume}
        onToggleMute={handleToggleMute}
        onToggleTheme={handleToggleTheme}
        roomCode={room?.code || null}
        onLeaveRoom={handleLeaveRoom}
        onGoHome={handleGoHome}
      />

      {!room && !inDaily && (
        <HomeView
          t={t}
          lang={lang}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onStartDaily={handleStartDaily}
          dailyCompletedToday={dailyCompletedToday}
          errorMsg={errorMsg}
        />
      )}

      {!room && inDaily && (
        <DailyChallengeView
          t={t}
          lang={lang}
          categories={catalog.categories}
          muted={muted}
          volume={volume}
          onChangeVolume={handleChangeVolume}
          initialCompletedSummary={dailyCompletedToday}
          onCompleteDaily={handleCompleteDaily}
          onExit={handleGoHome}
        />
      )}

      {room && room.status === 'lobby' && (
        <LobbyView
          t={t}
          lang={lang}
          room={room}
          myId={myId}
          categories={catalog.categories}
          onUpdateSettings={(patch) => socket.emit('room:settings', patch)}
          onUpdateAvatar={handleUpdateAvatar}
          onAddCustomQuestion={(payload, cb) =>
            socket.emit('room:addCustomQuestion', payload, cb)
          }
          onRemoveCustomQuestion={(id) => socket.emit('room:removeCustomQuestion', id)}
          onStartGame={() => socket.emit('game:start')}
        />
      )}

      {room && room.status === 'playing' && room.settings.mode === 'party' && (
        <PartyGameView
          t={t}
          lang={lang}
          room={room}
          myId={myId}
          categories={catalog.categories}
          serverClockOffset={clockOffset}
          muted={muted}
          volume={volume}
          onChangeVolume={handleChangeVolume}
          onSubmitAnswer={(idx) => socket.emit('party:answer', idx)}
          onNextRound={() => socket.emit('party:next')}
        />
      )}

      {room && room.status === 'playing' && room.settings.mode === 'classic' && (
        <ClassicGameView
          t={t}
          lang={lang}
          room={room}
          myId={myId}
          categories={catalog.categories}
          serverClockOffset={clockOffset}
          muted={muted}
          volume={volume}
          onChangeVolume={handleChangeVolume}
          onSpin={() => socket.emit('classic:spin')}
          onChooseCrown={(catId) => socket.emit('classic:chooseCrown', catId)}
          onSubmitAnswer={(idx) => socket.emit('classic:answer', idx)}
          onContinue={() => socket.emit('classic:continue')}
        />
      )}

      {room && room.status === 'finished' && (
        <PodiumView
          t={t}
          room={room}
          myId={myId}
          onPlayAgain={() => socket.emit('game:start')}
          onBackToLobby={() => socket.emit('game:returnToLobby')}
        />
      )}
    </div>
  );
}
