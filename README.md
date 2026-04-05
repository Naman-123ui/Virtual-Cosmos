# 🌌 Virtual Cosmos

A 2D virtual environment where users can move around and interact with each other in real time. When users come close, a chat automatically connects. When they move away, the chat disconnects — simulating real-world proximity interaction.

---

## 📸 Demo

Move close → Chat opens  
Move away → Chat closes  
Multiple users visible in real time

---

## 🏗 Architecture

```
┌─────────────────────────────┐        ┌────────────────────────────────┐
│       FRONTEND (React)       │        │       BACKEND (Node.js)        │
│                             │        │                                │
│  JoinScreen                 │        │  Express HTTP server           │
│     ↓                       │◄──────►│  Socket.IO WebSocket server    │
│  App (state manager)        │        │                                │
│  ├── CosmosCanvas (PixiJS)  │        │  In-memory user store (Map)    │
│  ├── HUD overlay            │        │  Proximity checker             │
│  └── ChatPanel              │        │  Chat room manager             │
└─────────────────────────────┘        └────────────────────────────────┘
          ↕ WebSocket (Socket.IO)
```

### Data Flow

1. User presses arrow key → frontend calculates new position
2. Position emitted to server via `user:move`
3. Server broadcasts to all others via `user:moved`
4. Server runs `checkProximity()` — finds users within 150px
5. If new proximity found → `proximity:connect` emitted to both users
6. Chat panel opens automatically
7. Messages sent via `chat:message` → routed to room members only
8. User moves away → `proximity:disconnect` → chat panel closes

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd virtual-cosmos

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Start the Server

```bash
cd server
npm run dev     # development (with nodemon)
# or
npm start       # production
```

Server runs at: `http://localhost:3001`

### 3. Start the Client

```bash
cd client
npm run dev
```

Client runs at: `http://localhost:5173`

### 4. Test Multi-User

Open multiple browser tabs/windows at `http://localhost:5173`  
Each tab = a separate user. Move them close together to see chat activate!

---

## 📁 Project Structure

```
virtual-cosmos/
├── server/
│   ├── index.js          # Express + Socket.IO server
│   └── package.json
│
└── client/
    ├── src/
    │   ├── App.jsx               # Root component + state manager
    │   ├── main.jsx              # React entry point
    │   ├── index.css             # Global styles + CSS variables
    │   ├── components/
    │   │   ├── JoinScreen.jsx    # Name/color entry screen
    │   │   ├── CosmosCanvas.jsx  # PixiJS 2D world renderer
    │   │   ├── ChatPanel.jsx     # Proximity chat UI
    │   │   └── HUD.jsx           # Stats overlay
    │   ├── hooks/
    │   │   ├── useSocket.js      # Socket.IO event management
    │   │   └── useKeyboard.js    # WASD/arrow key movement
    │   └── utils/
    │       └── socket.js         # Socket singleton
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🎮 Controls

| Key | Action |
|-----|--------|
| `W` / `↑` | Move Up |
| `S` / `↓` | Move Down |
| `A` / `←` | Move Left |
| `D` / `→` | Move Right |

---

## ⚙️ Socket Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `user:join` | Client→Server | `{name, color}` | Join the cosmos |
| `user:init` | Server→Client | `{self, users, worldSize}` | Initial state |
| `user:joined` | Server→All | `user` | New user entered |
| `user:move` | Client→Server | `{x, y}` | Position update |
| `user:moved` | Server→Others | `{id, position}` | Broadcast movement |
| `user:left` | Server→All | `{id}` | User disconnected |
| `proximity:connect` | Server→Client | `{userId, user, roomId}` | Entered proximity |
| `proximity:disconnect` | Server→Client | `{userId, roomId}` | Left proximity |
| `chat:message` | Client→Server | `{roomId, message}` | Send message |
| `chat:message` | Server→Room | full msg object | Receive message |

---

## 🛠 Tech Stack & Justifications

| Tech | Reason |
|------|--------|
| **React + Vite** | Fast HMR, modern component architecture |
| **PixiJS** | Hardware-accelerated WebGL canvas, perfect for 2D avatars |
| **Socket.IO** | Reliable WebSocket with polling fallback, room support |
| **Tailwind CSS** | Utility-first styling for HUD/UI elements |
| **Node.js + Express** | Minimal, fast HTTP + socket server |
| **In-memory Map** | Sufficient for real-time sessions; swap with MongoDB for persistence |

---

## 🔮 Bonus Features Implemented

- [x] Starfield + nebula background in PixiJS
- [x] Proximity radius ring visible around your avatar
- [x] Connection line drawn between nearby users
- [x] Multi-room chat (chat with multiple users simultaneously)
- [x] Smooth viewport camera follows your avatar
- [x] Avatar initials shown in circles
- [x] Real-time coordinates in HUD
- [x] Animated chat message bubbles
- [x] Color-coded avatars with glow effects

---

## 🌐 Environment Variables

Create `client/.env` to customize:

```env
VITE_SOCKET_URL=http://localhost:3001
```

---

## 📦 Production Build

```bash
cd client && npm run build
# Serve dist/ folder with any static host
```

For server, set `NODE_ENV=production` and use PM2 or similar.
