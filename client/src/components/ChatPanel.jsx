import React, { useState, useRef, useEffect } from "react";

export default function ChatPanel({ connections, onSendMessage }) {
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [messagesByRoom, setMessagesByRoom] = useState({});
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-select first room when connections change
  useEffect(() => {
    if (connections.length > 0) {
      if (!activeRoomId || !connections.find((c) => c.roomId === activeRoomId)) {
        setActiveRoomId(connections[0].roomId);
      }
    } else {
      setActiveRoomId(null);
    }
  }, [connections]);

  // Listen for incoming messages (passed down from parent)
  // Using a ref pattern with event emitter from parent
  useEffect(() => {
    const handler = (e) => {
      const { roomId, message } = e.detail;
      setMessagesByRoom((prev) => ({
        ...prev,
        [roomId]: [...(prev[roomId] || []), message],
      }));
    };
    window.addEventListener("cosmos:chat", handler);
    return () => window.removeEventListener("cosmos:chat", handler);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesByRoom, activeRoomId]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !activeRoomId) return;
    onSendMessage(activeRoomId, input.trim());
    setInput("");
    inputRef.current?.focus();
  };

  if (connections.length === 0) return null;

  const activeConn = connections.find((c) => c.roomId === activeRoomId);
  const messages = messagesByRoom[activeRoomId] || [];

  return (
    <div
      className="animate-slide-in"
      style={{
        position: "fixed",
        right: "20px",
        bottom: "20px",
        width: "340px",
        maxHeight: "460px",
        display: "flex",
        flexDirection: "column",
        background: "var(--chat-bg)",
        border: "1px solid var(--chat-border)",
        borderRadius: "14px",
        overflow: "hidden",
        zIndex: 100,
        boxShadow: "0 8px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(129,140,248,0.1)",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Header with tabs */}
      <div
        style={{
          padding: "12px 16px 0",
          borderBottom: "1px solid var(--chat-border)",
          background: "rgba(129, 140, 248, 0.05)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            marginBottom: "10px",
          }}
        >
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#22d3ee",
              boxShadow: "0 0 6px #22d3ee",
            }}
          />
          <span
            style={{
              fontSize: "11px",
              color: "var(--cosmos-accent)",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Proximity Chat
          </span>
        </div>

        {/* Room tabs */}
        <div style={{ display: "flex", gap: "4px", overflowX: "auto", paddingBottom: "1px" }}>
          {connections.map((conn) => (
            <button
              key={conn.roomId}
              onClick={() => setActiveRoomId(conn.roomId)}
              style={{
                padding: "6px 12px",
                borderRadius: "8px 8px 0 0",
                border: "none",
                background:
                  activeRoomId === conn.roomId
                    ? "rgba(129, 140, 248, 0.15)"
                    : "transparent",
                color:
                  activeRoomId === conn.roomId ? "#c7d2fe" : "rgba(148,163,184,0.5)",
                fontSize: "12px",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.15s",
                fontFamily: "Space Mono, monospace",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: conn.user?.color || "#818cf8",
                  flexShrink: 0,
                }}
              />
              {conn.user?.name || "User"}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "12px 14px",
          minHeight: "200px",
          maxHeight: "280px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        {messages.length === 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              gap: "8px",
              color: "rgba(148,163,184,0.35)",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "28px" }}>💬</div>
            <p style={{ fontSize: "12px", lineHeight: 1.5 }}>
              You're connected to{" "}
              <span style={{ color: activeConn?.user?.color || "var(--cosmos-accent)" }}>
                {activeConn?.user?.name || "someone"}
              </span>
              <br />
              Say something!
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        style={{
          padding: "10px 12px",
          borderTop: "1px solid var(--chat-border)",
          display: "flex",
          gap: "8px",
          background: "rgba(5,5,20,0.5)",
        }}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          placeholder="Type a message..."
          maxLength={200}
          style={{
            flex: 1,
            background: "rgba(129, 140, 248, 0.07)",
            border: "1px solid rgba(129, 140, 248, 0.2)",
            borderRadius: "8px",
            padding: "8px 12px",
            color: "#e2e8f0",
            fontSize: "13px",
            outline: "none",
            fontFamily: "Space Mono, monospace",
          }}
          onFocus={(e) => (e.target.style.borderColor = "rgba(129, 140, 248, 0.5)")}
          onBlur={(e) => (e.target.style.borderColor = "rgba(129, 140, 248, 0.2)")}
        />
        <button
          type="submit"
          disabled={!input.trim()}
          style={{
            padding: "8px 14px",
            borderRadius: "8px",
            border: "none",
            background: input.trim() ? "#6366f1" : "rgba(99, 102, 241, 0.2)",
            color: input.trim() ? "white" : "rgba(255,255,255,0.3)",
            cursor: input.trim() ? "pointer" : "default",
            fontSize: "13px",
            fontFamily: "Space Mono, monospace",
            transition: "all 0.15s",
          }}
        >
          →
        </button>
      </form>
    </div>
  );
}

function MessageBubble({ msg }) {
  const isSelf = msg.isSelf;
  return (
    <div
      className="animate-fade-in"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isSelf ? "flex-end" : "flex-start",
        gap: "3px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "5px",
          flexDirection: isSelf ? "row-reverse" : "row",
        }}
      >
        <div
          style={{
            width: "14px",
            height: "14px",
            borderRadius: "50%",
            background: msg.senderColor || "#818cf8",
            flexShrink: 0,
          }}
        />
        <span style={{ fontSize: "10px", color: "rgba(148,163,184,0.5)" }}>
          {msg.senderName}
        </span>
      </div>
      <div
        style={{
          maxWidth: "230px",
          padding: "7px 11px",
          borderRadius: isSelf ? "10px 2px 10px 10px" : "2px 10px 10px 10px",
          background: isSelf
            ? "rgba(99, 102, 241, 0.3)"
            : "rgba(129, 140, 248, 0.08)",
          border: `1px solid ${isSelf ? "rgba(99,102,241,0.4)" : "rgba(129,140,248,0.12)"}`,
          color: "#e2e8f0",
          fontSize: "13px",
          lineHeight: 1.4,
          wordBreak: "break-word",
        }}
      >
        {msg.message}
      </div>
      <span style={{ fontSize: "9px", color: "rgba(148,163,184,0.3)" }}>
        {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </span>
    </div>
  );
}
