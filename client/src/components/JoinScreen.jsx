import React, { useState } from "react";

const COLORS = [
  "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4",
  "#FFEAA7", "#DDA0DD", "#98D8C8", "#F7DC6F",
  "#BB8FCE", "#85C1E9", "#F0B27A", "#82E0AA",
];

export default function JoinScreen({ onJoin }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[Math.floor(Math.random() * COLORS.length)]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onJoin({ name: name.trim(), color });
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "var(--cosmos-bg)" }}>
      {/* Stars background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 80 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 2 + 1 + "px",
              height: Math.random() * 2 + 1 + "px",
              top: Math.random() * 100 + "%",
              left: Math.random() * 100 + "%",
              background: "white",
              opacity: Math.random() * 0.7 + 0.1,
            }}
          />
        ))}
      </div>

      <div
        className="relative z-10 animate-fade-in"
        style={{
          background: "rgba(10, 10, 30, 0.95)",
          border: "1px solid rgba(129, 140, 248, 0.3)",
          borderRadius: "16px",
          padding: "48px",
          width: "420px",
          boxShadow: "0 0 60px rgba(129, 140, 248, 0.15), 0 0 120px rgba(129, 140, 248, 0.05)",
        }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🌌</div>
          <h1
            style={{
              fontFamily: "Syne, sans-serif",
              fontWeight: 800,
              fontSize: "32px",
              background: "linear-gradient(135deg, #818cf8 0%, #c084fc 50%, #38bdf8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "-1px",
            }}
          >
            Virtual Cosmos
          </h1>
          <p style={{ color: "rgba(148, 163, 184, 0.7)", fontSize: "13px", marginTop: "6px", letterSpacing: "0.05em" }}>
            Move close to connect · Move away to disconnect
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Name Input */}
          <div className="mb-6">
            <label
              style={{
                display: "block",
                fontSize: "11px",
                letterSpacing: "0.15em",
                color: "var(--cosmos-accent)",
                marginBottom: "8px",
                textTransform: "uppercase",
              }}
            >
              Your Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name..."
              maxLength={20}
              style={{
                width: "100%",
                background: "rgba(129, 140, 248, 0.07)",
                border: "1px solid rgba(129, 140, 248, 0.2)",
                borderRadius: "8px",
                padding: "12px 16px",
                color: "#e2e8f0",
                fontSize: "14px",
                outline: "none",
                transition: "border-color 0.2s",
                fontFamily: "Space Mono, monospace",
              }}
              onFocus={(e) => (e.target.style.borderColor = "rgba(129, 140, 248, 0.6)")}
              onBlur={(e) => (e.target.style.borderColor = "rgba(129, 140, 248, 0.2)")}
              autoFocus
            />
          </div>

          {/* Color Picker */}
          <div className="mb-8">
            <label
              style={{
                display: "block",
                fontSize: "11px",
                letterSpacing: "0.15em",
                color: "var(--cosmos-accent)",
                marginBottom: "8px",
                textTransform: "uppercase",
              }}
            >
              Avatar Color
            </label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: c,
                    border: color === c ? "3px solid white" : "3px solid transparent",
                    cursor: "pointer",
                    transition: "transform 0.15s, border 0.15s",
                    transform: color === c ? "scale(1.2)" : "scale(1)",
                    boxShadow: color === c ? `0 0 10px ${c}` : "none",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div
            className="flex items-center gap-3 mb-8"
            style={{
              padding: "12px 16px",
              background: "rgba(129, 140, 248, 0.05)",
              borderRadius: "8px",
              border: "1px solid rgba(129, 140, 248, 0.1)",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: color,
                boxShadow: `0 0 12px ${color}80`,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "14px",
                fontWeight: 700,
                color: "rgba(0,0,0,0.7)",
              }}
            >
              {name ? name[0].toUpperCase() : "?"}
            </div>
            <span style={{ color: "#94a3b8", fontSize: "13px" }}>
              {name || "Your name here"}
            </span>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "8px",
              background: name.trim()
                ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                : "rgba(99, 102, 241, 0.2)",
              border: "none",
              color: name.trim() ? "white" : "rgba(255,255,255,0.3)",
              fontSize: "14px",
              fontWeight: 700,
              cursor: name.trim() ? "pointer" : "not-allowed",
              transition: "all 0.2s",
              fontFamily: "Space Mono, monospace",
              letterSpacing: "0.05em",
              boxShadow: name.trim() ? "0 4px 20px rgba(99, 102, 241, 0.4)" : "none",
            }}
          >
            Enter the Cosmos →
          </button>
        </form>

        {/* Controls hint */}
        <p style={{ textAlign: "center", color: "rgba(148, 163, 184, 0.4)", fontSize: "11px", marginTop: "20px", letterSpacing: "0.1em" }}>
          WASD or ← → ↑ ↓ to move
        </p>
      </div>
    </div>
  );
}
