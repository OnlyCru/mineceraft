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
import { ReactionsOverlay } from './components/ReactionsOverlay';
import { CityBackground } from './components/CityBackground';
import { saveAvatar } from './utils/avatar';

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('pregunduo_lang');
      return ['es', 'en', 'pt'].includes(saved) ? saved : 'es';
    } catch {
      return 'es';
    }
  });
  const [muted, setMuted] = useState(false);
  const [myId, setMyId] = useState(socket.id || '');
  const [catalog, setCatalog] = useState({ categories: [] });
  const [room, setRoom] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [clockOffset, setClockOffset] = useState(0);
  const [reactions, setReactions] = useState([]);

  const t = UI_TEXT[lang] || UI_TEXT.es;

  // Keep <html lang> in sync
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
      setErrorMsg('');
      if (nextRoom?.serverNow) {
        setClockOffset(nextRoom.serverNow - Date.now());
      }
    };
    const onReaction = (ev) => {
      const enriched = { ...ev, left: 12 + Math.random() * 76 };
      setReactions((prev) => [...prev.slice(-14), enriched]);
      setTimeout(() => {
        setReactions((prev) => prev.filter((item) => item.id !== enriched.id));
      }, 2600);
    };

    socket.on('connect', onConnect);
    socket.on('catalog:data', onCatalog);
    socket.on('room:state', onRoomState);
    socket.on('room:reaction', onReaction);

    if (socket.connected) setMyId(socket.id);

    return () => {
      socket.off('connect', onConnect);
      socket.off('catalog:data', onCatalog);
      socket.off('room:state', onRoomState);
      socket.off('room:reaction', onReaction);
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
      return next;
    });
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
          window.history.pushState({ inRoom: true, code: res.code }, '', url);
        }
      });
    },
    [lang, t]
  );

  const handleLeaveRoom = useCallback(() => {
    sound.playClick();
    socket.emit('room:leave');
    setRoom(null);
    setErrorMsg('');
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    window.history.pushState({ inRoom: false }, '', url);
  }, []);

  const handleGoHome = useCallback(() => {
    sound.playClick();
    if (room) {
      socket.emit('room:leave');
      setRoom(null);
    }
    setErrorMsg('');
    const url = new URL(window.location.href);
    if (url.searchParams.has('room')) {
      url.searchParams.delete('room');
      window.history.pushState({ inRoom: false }, '', url);
    }
  }, [room]);

  // Support browser Back button returning smoothly from a room to Home
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      if (!params.get('room') && room) {
        socket.emit('room:leave');
        setRoom(null);
        setErrorMsg('');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [room]);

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
        onToggleMute={handleToggleMute}
        onToggleTheme={handleToggleTheme}
        roomCode={room?.code || null}
        onLeaveRoom={handleLeaveRoom}
        onGoHome={handleGoHome}
      />

      {!room && (
        <HomeView
          t={t}
          lang={lang}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          errorMsg={errorMsg}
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

      {room && (
        <ReactionsOverlay
          reactions={reactions}
          onSendReaction={(emoji) => socket.emit('room:reaction', emoji)}
        />
      )}
    </div>
  );
}
