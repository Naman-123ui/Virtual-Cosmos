import React, { useState, useCallback, useRef } from "react";
import JoinScreen from "./components/JoinScreen";
import CosmosCanvas from "./components/CosmosCanvas";
import ChatPanel from "./components/ChatPanel";
import HUD from "./components/HUD";
import { useSocket } from "./hooks/useSocket";
import { useKeyboard } from "./hooks/useKeyboard";

export default function App() {
  const [hasJoined, setHasJoined] = useState(false);
  const [joinData, setJoinData] = useState(null);

  // Game state
  const [selfUser, setSelfUser] = useState(null);
  const [otherUsers, setOtherUsers] = useState([]);
  const [connections, setConnections] = useState([]); // [{userId, user, roomId}]
  const [worldSize, setWorldSize] = useState(null);

  const selfUserRef = useRef(null);

  // Socket event handlers
  const handleInit = useCallback((data) => {
    setSelfUser(data.self);
    selfUserRef.current = data.self;
    setOtherUsers(data.users);
    setWorldSize(data.worldSize);
  }, []);

  const handleUserJoined = useCallback((user) => {
    setOtherUsers((prev) => {
      if (prev.find((u) => u.id === user.id)) return prev;
      return [...prev, user];
    });
  }, []);

  const handleUserMoved = useCallback(({ id, position }) => {
    setOtherUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, position } : u))
    );
    // Update position in connections too
    setConnections((prev) =>
      prev.map((c) =>
        c.userId === id ? { ...c, user: { ...c.user, position } } : c
      )
    );
  }, []);

  const handleUserLeft = useCallback(({ id }) => {
    setOtherUsers((prev) => prev.filter((u) => u.id !== id));
    setConnections((prev) => prev.filter((c) => c.userId !== id));
  }, []);

  const handleProximityConnect = useCallback(({ userId, user, roomId }) => {
    setConnections((prev) => {
      if (prev.find((c) => c.roomId === roomId)) return prev;
      return [...prev, { userId, user, roomId }];
    });
  }, []);

  const handleProximityDisconnect = useCallback(({ userId, roomId }) => {
    setConnections((prev) => prev.filter((c) => c.roomId !== roomId));
  }, []);

  const handleChatMessage = useCallback((msgData) => {
    const isSelf = msgData.senderId === selfUserRef.current?.id;
    const enriched = { ...msgData, isSelf };
    // Dispatch to ChatPanel via custom event
    window.dispatchEvent(
      new CustomEvent("cosmos:chat", { detail: { roomId: msgData.roomId, message: enriched } })
    );
  }, []);

  const { emitMove, emitMessage } = useSocket(
    joinData?.name,
    joinData?.color,
    handleInit,
    handleUserJoined,
    handleUserMoved,
    handleUserLeft,
    handleProximityConnect,
    handleProximityDisconnect,
    handleChatMessage
  );

  // Movement
  const handlePositionChange = useCallback(
    (newPos) => {
      setSelfUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, position: newPos };
        selfUserRef.current = updated;
        return updated;
      });
      emitMove(newPos);
    },
    [emitMove]
  );

  useKeyboard(handlePositionChange, selfUser?.position, worldSize);

  const handleJoin = useCallback((data) => {
    setJoinData(data);
    setHasJoined(true);
  }, []);

  const handleSendMessage = useCallback(
    (roomId, message) => {
      emitMessage(roomId, message);
    },
    [emitMessage]
  );

  if (!hasJoined) {
    return <JoinScreen onJoin={handleJoin} />;
  }

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative", overflow: "hidden" }}>
      {/* 2D Canvas World */}
      <CosmosCanvas
        selfUser={selfUser}
        otherUsers={otherUsers}
        connections={connections}
        worldSize={worldSize}
        onPositionChange={handlePositionChange}
      />

      {/* HUD Overlay */}
      <HUD
        selfUser={selfUser}
        otherUsers={otherUsers}
        connections={connections}
      />

      {/* Chat Panel */}
      <ChatPanel
        connections={connections}
        onSendMessage={handleSendMessage}
      />
    </div>
  );
}
