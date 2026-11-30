const path = require('path');
const fs = require('fs');
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const { Readable } = require('stream');
const { GameManager } = require('./gameManager');
const { getClipUrlByToken } = require('./services/audioPreview');

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const gameManager = new GameManager(io);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: gameManager.rooms.size });
});

app.get('/api/catalog', (_req, res) => {
  res.json(gameManager.getCatalog());
});

// Ephemeral anti-cheat proxy for official 30s song previews
app.get('/api/audio-clip/:token', async (req, res) => {
  const targetUrl = getClipUrlByToken(req.params.token);
  if (!targetUrl) {
    return res.status(404).end();
  }

  try {
    const headers = {};
    if (req.headers.range) {
      headers.Range = req.headers.range;
    }
    const upstream = await fetch(targetUrl, { headers });
    if (!upstream.ok && upstream.status !== 206) {
      return res.status(502).end();
    }

    res.status(upstream.status);
    const forwardHeaders = ['content-length', 'content-range', 'accept-ranges'];
    for (const h of forwardHeaders) {
      const val = upstream.headers.get(h);
      if (val) res.setHeader(h, val);
    }
    const rawType = (upstream.headers.get('content-type') || 'audio/mp4').toLowerCase();
    const safeType =
      rawType.includes('m4p') || rawType.includes('m4a') ? 'audio/mp4' : rawType;
    res.setHeader('Content-Type', safeType);
    res.setHeader('Cache-Control', 'private, max-age=300');

    if (upstream.body) {
      Readable.fromWeb(upstream.body).pipe(res);
    } else {
      res.end();
    }
  } catch {
    if (!res.headersSent) res.status(502).end();
  }
});

// Serve built React app in production
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

io.on('connection', (socket) => {
  socket.emit('catalog:data', gameManager.getCatalog());

  socket.on('room:create', (payload, cb) => {
    const room = gameManager.createRoom(socket, payload || {});
    if (typeof cb === 'function') cb({ ok: true, code: room.code });
  });

  socket.on('room:join', (payload, cb) => {
    const res = gameManager.joinRoom(socket, payload || {});
    if (typeof cb === 'function') {
      if (res.error) cb({ ok: false, error: res.error });
      else cb({ ok: true, code: res.room.code });
    }
  });

  socket.on('room:leave', () => {
    gameManager.leaveRoom(socket);
  });

  socket.on('player:update', (payload) => {
    gameManager.updatePlayerProfile(socket, payload || {});
  });

  socket.on('room:settings', (patch) => {
    gameManager.updateSettings(socket, patch || {});
  });

  socket.on('room:addCustomQuestion', (payload, cb) => {
    const res = gameManager.addCustomQuestion(socket, payload || {});
    if (typeof cb === 'function') cb(res);
  });

  socket.on('room:removeCustomQuestion', (questionId) => {
    gameManager.removeCustomQuestion(socket, questionId);
  });

  socket.on('room:reaction', (emoji) => {
    gameManager.sendReaction(socket, emoji);
  });

  socket.on('game:start', (cb) => {
    const res = gameManager.startGame(socket);
    if (typeof cb === 'function') cb(res);
  });

  socket.on('game:returnToLobby', () => {
    gameManager.returnToLobby(socket);
  });

  // Party mode events
  socket.on('party:answer', (optionIndex) => {
    gameManager.submitPartyAnswer(socket, optionIndex);
  });

  socket.on('party:next', () => {
    gameManager.partyNextNow(socket);
  });

  // Classic mode events
  socket.on('classic:spin', () => {
    gameManager.classicSpinWheel(socket);
  });

  socket.on('classic:chooseCrown', (categoryId) => {
    gameManager.classicChooseCrownCategory(socket, categoryId);
  });

  socket.on('classic:answer', (optionIndex) => {
    gameManager.submitClassicAnswer(socket, optionIndex);
  });

  socket.on('classic:continue', () => {
    gameManager.classicContinueNow(socket);
  });

  socket.on('disconnect', () => {
    gameManager.leaveRoom(socket);
  });
});

server.listen(PORT, () => {
  console.log(`mineceraft Trivia Online server listening on http://localhost:${PORT}`);
});
