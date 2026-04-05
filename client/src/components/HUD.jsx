import React from "react";

export default function HUD({ selfUser, otherUsers, connections }) {
  return (
    <>
      {/* Top-left: User info */}
      <div
        style={{
          position: "fixed",
          top: "20px",
          left: "20px",
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        {/* Logo */}
        <div
          style={{
            fontSize: "11px",
            letterSpacing: "0.2em",
            color: "rgba(129, 140, 248, 0.6)",
            textTransform: "uppercase",
            fontFamily: "Syne, sans-serif",
            marginBottom: "4px",
          }}
        >
          🌌 Virtual Cosmos
        </div>

        {/* Self card */}
        {selfUser && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "8px 12px",
              background: "rgba(10,10,30,0.8)",
              border: "1px solid rgba(129,140,248,0.2)",
              borderRadius: "10px",
              backdropFilter: "blur(12px)",
            }}
          >
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                background: selfUser.color,
                boxShadow: `0 0 10px ${selfUser.color}60`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "11px",
                fontWeight: 700,
                color: "rgba(0,0,0,0.7)",
                flexShrink: 0,
              }}
            >
              {selfUser.name[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: "13px", color: "#e2e8f0", fontWeight: 600 }}>
                {selfUser.name}
              </div>
              <div style={{ fontSize: "10px", color: "rgba(148,163,184,0.5)" }}>
                {Math.round(selfUser.position?.x || 0)}, {Math.round(selfUser.position?.y || 0)}
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div
          style={{
            display: "flex",
            gap: "8px",
          }}
        >
          <StatChip icon="👥" value={otherUsers.length} label="Online" />
          <StatChip
            icon="🔗"
            value={connections.length}
            label="Connected"
            highlight={connections.length > 0}
          />
        </div>
      </div>

      {/* Top-right: Controls */}
      <div
        style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          zIndex: 50,
          padding: "10px 14px",
          background: "rgba(10,10,30,0.7)",
          border: "1px solid rgba(129,140,248,0.15)",
          borderRadius: "10px",
          backdropFilter: "blur(12px)",
          fontSize: "11px",
          color: "rgba(148,163,184,0.5)",
          letterSpacing: "0.05em",
        }}
      >
        <div style={{ marginBottom: "4px", color: "rgba(129,140,248,0.6)", fontSize: "10px", letterSpacing: "0.15em" }}>CONTROLS</div>
        <div>WASD / ↑↓←→ — Move</div>
      </div>

      {/* Bottom: Connection notifications */}
      {connections.length > 0 && (
        <div
          style={{
            position: "fixed",
            bottom: "20px",
            left: "20px",
            zIndex: 50,
            display: "flex",
            flexDirection: "column",
            gap: "6px",
          }}
        >
          {connections.map((conn) => (
            <div
              key={conn.roomId}
              className="animate-fade-in"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 12px",
                background: "rgba(10,10,30,0.85)",
                border: `1px solid ${conn.user?.color || "rgba(129,140,248,0.2)"}40`,
                borderRadius: "8px",
                backdropFilter: "blur(12px)",
                fontSize: "12px",
                color: "#94a3b8",
              }}
            >
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "#22d3ee",
                  boxShadow: "0 0 6px #22d3ee",
                  animation: "pulse 2s infinite",
                }}
              />
              <div
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "50%",
                  background: conn.user?.color || "#818cf8",
                }}
              />
              <span>
                In range of{" "}
                <strong style={{ color: conn.user?.color || "#818cf8" }}>
                  {conn.user?.name || "someone"}
                </strong>
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function StatChip({ icon, value, label, highlight }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "5px",
        padding: "5px 10px",
        background: highlight
          ? "rgba(99, 102, 241, 0.15)"
          : "rgba(10,10,30,0.7)",
        border: `1px solid ${highlight ? "rgba(99,102,241,0.4)" : "rgba(129,140,248,0.15)"}`,
        borderRadius: "8px",
        backdropFilter: "blur(12px)",
        fontSize: "12px",
        color: highlight ? "#a5b4fc" : "rgba(148,163,184,0.6)",
      }}
    >
      <span>{icon}</span>
      <span style={{ fontWeight: 700 }}>{value}</span>
      <span style={{ fontSize: "10px", opacity: 0.6 }}>{label}</span>
    </div>
  );
}
