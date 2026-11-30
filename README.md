# mineceraft — Trivia Online Multijugador

Juego de trivia online en tiempo real con estética **Duolingo × Preguntados**, salas privadas con código/enlace, **Modo Fiesta**, **Modo Clásico con ruleta y coronas**, mazo personalizable por **categorías y subcategorías**, preguntas propias y cambio de idioma en vivo (**Español, English, Português**).

## Cómo ejecutarlo en local

```bash
cd preguntados-online
npm install
npm --prefix client install
npm run build
npm start
```

Luego abre **http://localhost:3001** (puedes abrir varias pestañas para probar el multijugador en tu PC).

Para desarrollo con recarga en vivo:
- Terminal 1: `npm run server`
- Terminal 2: `npm run client` (abre `http://localhost:5173`)

## Cómo publicarlo gratis online para jugar con amigos

Como el backend en Node/Express sirve automáticamente la web compilada (`client/dist`) y WebSockets en el **mismo puerto**, puedes subir todo el proyecto a **Render**, **Railway** o **Fly.io**:

1. Sube la carpeta `preguntados-online` a un repositorio de GitHub.
2. En **Render.com** → *New Web Service* → conecta el repo:
   - **Build Command:** `npm install && npm --prefix client install && npm run build`
   - **Start Command:** `npm start`
3. Te dará una URL pública (`https://tu-app.onrender.com`) para crear salas y compartir el enlace con tus amigos.
