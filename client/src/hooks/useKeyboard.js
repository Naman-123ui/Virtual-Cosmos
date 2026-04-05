import { useEffect, useRef } from "react";

const SPEED = 4;

export function useKeyboard(onMove, selfPosition, worldSize) {
  const keys = useRef({});
  const posRef = useRef(selfPosition);
  const rafRef = useRef(null);

  // Keep posRef in sync
  useEffect(() => {
    posRef.current = selfPosition;
  }, [selfPosition]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      keys.current[e.key] = true;
      // Prevent page scrolling
      if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)) {
        e.preventDefault();
      }
    };
    const handleKeyUp = (e) => {
      keys.current[e.key] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!worldSize) return;

    const loop = () => {
      const k = keys.current;
      let { x, y } = posRef.current || { x: 0, y: 0 };
      let moved = false;

      if (k["ArrowUp"] || k["w"] || k["W"]) { y -= SPEED; moved = true; }
      if (k["ArrowDown"] || k["s"] || k["S"]) { y += SPEED; moved = true; }
      if (k["ArrowLeft"] || k["a"] || k["A"]) { x -= SPEED; moved = true; }
      if (k["ArrowRight"] || k["d"] || k["D"]) { x += SPEED; moved = true; }

      if (moved) {
        // Clamp to world bounds
        x = Math.max(20, Math.min(worldSize.width - 20, x));
        y = Math.max(20, Math.min(worldSize.height - 20, y));
        posRef.current = { x, y };
        onMove({ x, y });
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [onMove, worldSize]);
}
