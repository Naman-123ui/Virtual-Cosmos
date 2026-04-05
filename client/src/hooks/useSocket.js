import { useEffect, useRef, useCallback } from "react";
import { connectSocket, disconnectSocket, getSocket } from "../utils/socket";

export function useSocket(userName, userColor, onInit, onUserJoined, onUserMoved, onUserLeft, onProximityConnect, onProximityDisconnect, onChatMessage) {
  const joined = useRef(false);

  useEffect(() => {
    if (!userName) return;

    const socket = connectSocket();

    socket.on("connect", () => {
      if (!joined.current) {
        joined.current = true;
        socket.emit("user:join", {
          name: userName,
          color: userColor,
        });
      }
    });

    socket.on("user:init", onInit);
    socket.on("user:joined", onUserJoined);
    socket.on("user:moved", onUserMoved);
    socket.on("user:left", onUserLeft);
    socket.on("proximity:connect", onProximityConnect);
    socket.on("proximity:disconnect", onProximityDisconnect);
    socket.on("chat:message", onChatMessage);

    return () => {
      socket.off("connect");
      socket.off("user:init");
      socket.off("user:joined");
      socket.off("user:moved");
      socket.off("user:left");
      socket.off("proximity:connect");
      socket.off("proximity:disconnect");
      socket.off("chat:message");
      disconnectSocket();
      joined.current = false;
    };
  }, [userName, userColor, onInit, onUserJoined, onUserMoved, onUserLeft, onProximityConnect, onProximityDisconnect, onChatMessage]);

  const emitMove = useCallback((position) => {
    getSocket()?.emit("user:move", position);
  }, []);

  const emitMessage = useCallback((roomId, message) => {
    getSocket()?.emit("chat:message", { roomId, message });
  }, []);

  return { emitMove, emitMessage };
}
