const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// In-memory user store (replace with MongoDB for production)
const users = new Map();
// Map of roomId -> Set of userIds
const chatRooms = new Map();

const PROXIMITY_RADIUS = 150;
const WORLD_WIDTH = 2000;
const WORLD_HEIGHT = 1500;

// Avatar colors palette
const AVATAR_COLORS = [
  "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4",
  "#FFEAA7", "#DDA0DD", "#98D8C8", "#F7DC6F",
  "#BB8FCE", "#85C1E9", "#F0B27A", "#82E0AA",
];

const AVATAR_NAMES = [
  "Nebula", "Quasar", "Pulsar", "Vega", "Lyra",
  "Orion", "Cygnus", "Draco", "Phoenix", "Hydra",
  "Sirius", "Rigel", "Altair", "Deneb", "Castor",
];

function getRandomName() {
  return AVATAR_NAMES[Math.floor(Math.random() * AVATAR_NAMES.length)] +
    Math.floor(Math.random() * 100);
}

function getRandomColor() {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

function getDistance(pos1, pos2) {
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function getRoomId(id1, id2) {
  return [id1, id2].sort().join(":");
}

function checkProximity(movedUserId) {
  const movedUser = users.get(movedUserId);
  if (!movedUser) return;

  users.forEach((otherUser, otherId) => {
    if (otherId === movedUserId) return;

    const distance = getDistance(movedUser.position, otherUser.position);
    const roomId = getRoomId(movedUserId, otherId);
    const wasConnected = chatRooms.has(roomId);
    const isNowClose = distance < PROXIMITY_RADIUS;

    if (isNowClose && !wasConnected) {
      // New proximity connection
      chatRooms.set(roomId, new Set([movedUserId, otherId]));

      // Notify both users
      io.to(movedUserId).emit("proximity:connect", {
        userId: otherId,
        user: {
          id: otherId,
          name: otherUser.name,
          color: otherUser.color,
          position: otherUser.position,
        },
        roomId,
      });

      io.to(otherId).emit("proximity:connect", {
        userId: movedUserId,
        user: {
          id: movedUserId,
          name: movedUser.name,
          color: movedUser.color,
          position: movedUser.position,
        },
        roomId,
      });

      console.log(`[CONNECT] ${movedUser.name} <-> ${otherUser.name} (room: ${roomId})`);
    } else if (!isNowClose && wasConnected) {
      // Proximity broken
      chatRooms.delete(roomId);

      io.to(movedUserId).emit("proximity:disconnect", {
        userId: otherId,
        roomId,
      });

      io.to(otherId).emit("proximity:disconnect", {
        userId: movedUserId,
        roomId,
      });

      console.log(`[DISCONNECT] ${movedUser.name} <-> ${otherUser.name}`);
    }
  });
}

io.on("connection", (socket) => {
  console.log(`[SOCKET] New connection: ${socket.id}`);

  // User joins the cosmos
  socket.on("user:join", (data) => {
    const user = {
      id: socket.id,
      name: data.name || getRandomName(),
      color: data.color || getRandomColor(),
      position: {
        x: data.x || Math.random() * (WORLD_WIDTH - 200) + 100,
        y: data.y || Math.random() * (WORLD_HEIGHT - 200) + 100,
      },
      connectedTo: [],
    };

    users.set(socket.id, user);

    // Send user their own info + all current users
    socket.emit("user:init", {
      self: user,
      users: Array.from(users.values()).filter((u) => u.id !== socket.id),
      worldSize: { width: WORLD_WIDTH, height: WORLD_HEIGHT },
      proximityRadius: PROXIMITY_RADIUS,
    });

    // Notify everyone else
    socket.broadcast.emit("user:joined", user);

    console.log(`[JOIN] ${user.name} (${socket.id})`);
  });

  // User moves
  socket.on("user:move", (position) => {
    const user = users.get(socket.id);
    if (!user) return;

    user.position = position;

    // Broadcast movement to all others
    socket.broadcast.emit("user:moved", {
      id: socket.id,
      position,
    });

    // Check proximity changes
    checkProximity(socket.id);
  });

  // Chat message
  socket.on("chat:message", ({ roomId, message }) => {
    const user = users.get(socket.id);
    if (!user) return;

    // Verify user is actually in this room
    const room = chatRooms.get(roomId);
    if (!room || !room.has(socket.id)) return;

    const msgData = {
      id: uuidv4(),
      roomId,
      senderId: socket.id,
      senderName: user.name,
      senderColor: user.color,
      message,
      timestamp: Date.now(),
    };

    // Send to all users in the room
    room.forEach((userId) => {
      io.to(userId).emit("chat:message", msgData);
    });

    console.log(`[CHAT] ${user.name} in ${roomId}: ${message}`);
  });

  // User disconnects
  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (!user) return;

    // Clean up all rooms this user was in
    chatRooms.forEach((members, roomId) => {
      if (members.has(socket.id)) {
        members.forEach((otherId) => {
          if (otherId !== socket.id) {
            io.to(otherId).emit("proximity:disconnect", {
              userId: socket.id,
              roomId,
            });
          }
        });
        chatRooms.delete(roomId);
      }
    });

    users.delete(socket.id);

    io.emit("user:left", { id: socket.id });

    console.log(`[LEAVE] ${user.name} (${socket.id})`);
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    users: users.size,
    rooms: chatRooms.size,
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`\n🌌 Virtual Cosmos Server running on port ${PORT}\n`);
});
