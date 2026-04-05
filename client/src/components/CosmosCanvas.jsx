import React, { useEffect, useRef, useCallback } from "react";
import * as PIXI from "pixi.js";

const PROXIMITY_RADIUS = 150;

function hexToNumber(hex) {
  return parseInt(hex.replace("#", ""), 16);
}

export default function CosmosCanvas({
  selfUser,
  otherUsers,
  connections,
  worldSize,
  onPositionChange,
}) {
  const containerRef = useRef(null);
  const appRef = useRef(null);
  const spritesRef = useRef({}); // userId -> { container, circle, label, ring }
  const selfSpriteRef = useRef(null);
  const viewportRef = useRef({ x: 0, y: 0 });
  const worldContainerRef = useRef(null);
  const linesGraphicRef = useRef(null);
  const stateRef = useRef({ connections, selfUser });

  useEffect(() => {
    stateRef.current = { connections, selfUser };
  }, [connections, selfUser]);

  const getSelfPos = useCallback(() => selfUser?.position || { x: 0, y: 0 }, [selfUser]);

  // Initialize PixiJS app
  useEffect(() => {
    if (!containerRef.current || appRef.current) return;

    const app = new PIXI.Application({
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: 0x050510,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    containerRef.current.appendChild(app.view);
    appRef.current = app;

    // World container (scrollable)
    const worldContainer = new PIXI.Container();
    app.stage.addChild(worldContainer);
    worldContainerRef.current = worldContainer;

    const linesGraphic = new PIXI.Graphics();
    worldContainer.addChild(linesGraphic);
    linesGraphicRef.current = linesGraphic;

    // Draw grid / starfield background
    drawBackground(app, worldContainer, worldSize);

    // Resize handler
    const onResize = () => {
      app.renderer.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    // Smooth movement ticker
    const ticker = (delta) => {
      const lerp = 0.15 * delta;
      const allSprites = [selfSpriteRef.current, ...Object.values(spritesRef.current)].filter(Boolean);

      allSprites.forEach((sprite) => {
        let dx = 0;
        let dy = 0;
        let isMoving = false;

        // Lerp positional targets for all sprites (including self for smooth updates)
        if (sprite.targetPosition) {
          dx = sprite.targetPosition.x - sprite.container.x;
          dy = sprite.targetPosition.y - sprite.container.y;
          
          if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
            sprite.container.x += dx * lerp;
            sprite.container.y += dy * lerp;
            isMoving = true;
          } else {
            sprite.container.x = sprite.targetPosition.x;
            sprite.container.y = sprite.targetPosition.y;
          }
        } else {
          // For immediate positioning if targetPosition isn't tracked yet
          if (sprite.lastX !== undefined) {
             dx = sprite.container.x - sprite.lastX;
             dy = sprite.container.y - sprite.lastY;
             if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
                isMoving = true;
             }
          }
        }
        
        sprite.lastX = sprite.container.x;
        sprite.lastY = sprite.container.y;

        // Update Arrow Direction
        if (sprite.arrow) {
           if (isMoving && (dx !== 0 || dy !== 0)) {
               const angle = Math.atan2(dy, dx);
               sprite.arrow.rotation = angle;
               sprite.arrow.visible = true;
           } else {
               sprite.arrow.visible = false;
           }
        }
      });

      // Update Viewport for self
      if (selfSpriteRef.current) {
         updateViewport({ x: selfSpriteRef.current.container.x, y: selfSpriteRef.current.container.y });
      }

      // Efficiently redraw lines
      const g = linesGraphicRef.current;
      const { connections } = stateRef.current;
      const selfSprite = selfSpriteRef.current;
      
      if (g && selfSprite) {
        g.clear();
        connections.forEach(conn => {
          const otherSprite = spritesRef.current[conn.userId];
          if (otherSprite) {
             g.lineStyle(1, 0x818cf8, 0.3);
             g.moveTo(selfSprite.container.x, selfSprite.container.y);
             g.lineTo(otherSprite.container.x, otherSprite.container.y);
          }
        });
      }
    };
    app.ticker.add(ticker);

    return () => {
      window.removeEventListener("resize", onResize);
      app.ticker.remove(ticker);
      app.destroy(true, { children: true });
      appRef.current = null;
      worldContainerRef.current = null;
      spritesRef.current = {};
      selfSpriteRef.current = null;
    };
  }, [worldSize]);

  // Draw self avatar
  useEffect(() => {
    if (!appRef.current || !worldContainerRef.current || !selfUser) return;

    const existing = selfSpriteRef.current;
    if (existing) {
      worldContainerRef.current.removeChild(existing.container);
    }

    const sprite = createAvatar(selfUser, true);
    worldContainerRef.current.addChild(sprite.container);
    selfSpriteRef.current = sprite;

    updateViewport(selfUser.position);
  }, [selfUser?.id]);

  // Update self position target (lerped in ticker)
  useEffect(() => {
    if (!selfUser || !selfSpriteRef.current) return;
    const { x, y } = selfUser.position;
    // Don't set immediate position to preserve extreme smoothness
    selfSpriteRef.current.targetPosition = { x, y };
  }, [selfUser?.position?.x, selfUser?.position?.y]);

  // Sync other users
  useEffect(() => {
    if (!appRef.current || !worldContainerRef.current) return;

    const currentIds = new Set(otherUsers.map((u) => u.id));

    // Remove sprites for users who left
    Object.keys(spritesRef.current).forEach((id) => {
      if (!currentIds.has(id)) {
        worldContainerRef.current.removeChild(spritesRef.current[id].container);
        delete spritesRef.current[id];
      }
    });

    // Add/update sprites
    otherUsers.forEach((user) => {
      if (!spritesRef.current[user.id]) {
        const sprite = createAvatar(user, false);
        sprite.container.position.set(user.position.x, user.position.y);
        sprite.targetPosition = { x: user.position.x, y: user.position.y };
        worldContainerRef.current.addChild(sprite.container);
        spritesRef.current[user.id] = sprite;
      } else {
        spritesRef.current[user.id].targetPosition = {
          x: user.position.x,
          y: user.position.y
        };
      }

      // Update connection ring visibility
      const isConnected = connections.some(
        (c) => c.userId === user.id
      );
      if (spritesRef.current[user.id]?.ring) {
        spritesRef.current[user.id].ring.visible = isConnected;
      }
    });

    // We no longer call updateConnectionLines here, as it's smoothly driven by the ticker.
  }, [otherUsers, connections]);

  function updateViewport(pos) {
    if (!worldContainerRef.current || !appRef.current) return;
    const { width, height } = appRef.current.renderer;
    const vx = width / 2 - pos.x;
    const vy = height / 2 - pos.y;
    worldContainerRef.current.position.set(vx, vy);
  }

  function updateConnectionLines() {
    // Deprecated. Lines are now exclusively drawn efficiently in the main PIXI ticker loop
    // using the graphics layer to ensure perfect visual sync with lerped sprite coordinations.
  }

  function drawBackground(app, container, worldSize) {
    if (!worldSize) return;
    const { width, height } = worldSize;

    // Grid
    const grid = new PIXI.Graphics();
    const CELL = 80;
    grid.lineStyle(1, 0x1e1e3f, 0.5);
    for (let x = 0; x <= width; x += CELL) {
      grid.moveTo(x, 0);
      grid.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += CELL) {
      grid.moveTo(0, y);
      grid.lineTo(width, y);
    }
    container.addChildAt(grid, 0);

    // Stars
    for (let i = 0; i < 300; i++) {
      const star = new PIXI.Graphics();
      const size = Math.random() * 1.5 + 0.3;
      star.beginFill(0xffffff, Math.random() * 0.6 + 0.1);
      star.drawCircle(0, 0, size);
      star.endFill();
      star.position.set(Math.random() * width, Math.random() * height);
      container.addChildAt(star, 1);
    }

    // World boundary
    const border = new PIXI.Graphics();
    border.lineStyle(2, 0x6366f1, 0.3);
    border.drawRect(0, 0, width, height);
    container.addChild(border);

    // Nebula spots
    for (let i = 0; i < 5; i++) {
      const nebula = new PIXI.Graphics();
      const colors = [0x6366f1, 0x8b5cf6, 0x38bdf8, 0xf472b6, 0x34d399];
      nebula.beginFill(colors[i % colors.length], 0.04);
      nebula.drawCircle(0, 0, Math.random() * 300 + 150);
      nebula.endFill();
      nebula.position.set(
        Math.random() * width,
        Math.random() * height
      );
      container.addChildAt(nebula, 2);
    }
  }

  function createAvatar(user, isSelf) {
    const container = new PIXI.Container();
    const color = hexToNumber(user.color || "#818cf8");

    // Proximity radius ring (dashed)
    if (isSelf) {
      const radiusRing = new PIXI.Graphics();
      radiusRing.lineStyle(1, color, 0.15);
      radiusRing.drawCircle(0, 0, PROXIMITY_RADIUS);
      container.addChild(radiusRing);
    }

    // Connection ring (shown when connected)
    const ring = new PIXI.Graphics();
    ring.lineStyle(2, color, 0.7);
    ring.drawCircle(0, 0, 22);
    ring.visible = false;
    container.addChild(ring);

    // Avatar circle
    const circle = new PIXI.Graphics();
    circle.beginFill(color, 1);
    circle.drawCircle(0, 0, isSelf ? 18 : 16);
    circle.endFill();

    // Inner glow
    circle.lineStyle(2, 0xffffff, 0.2);
    circle.drawCircle(0, 0, isSelf ? 18 : 16);

    container.addChild(circle);

    // "Self" indicator
    if (isSelf) {
      const dot = new PIXI.Graphics();
      dot.beginFill(0xffffff, 0.9);
      dot.drawCircle(0, 0, 4);
      dot.endFill();
      container.addChild(dot);
    }

    // Directional Arrow Indicator
    const arrow = new PIXI.Graphics();
    arrow.beginFill(0xffffff, 0.95);
    arrow.lineStyle(1, color, 0.5);
    // Draw small pointed arrow right
    arrow.moveTo(6, -6);
    arrow.lineTo(24, 0);
    arrow.lineTo(6, 6);
    arrow.lineTo(8, 0); // curved indent
    arrow.endFill();
    arrow.visible = false;
    container.addChild(arrow);

    // Name label
    const style = new PIXI.TextStyle({
      fontSize: 11,
      fill: isSelf ? "#ffffff" : "#cbd5e1",
      fontFamily: "Space Mono, monospace",
      stroke: "#050510",
      strokeThickness: 3,
    });
    const label = new PIXI.Text(user.name, style);
    label.anchor.set(0.5, 0);
    label.position.set(0, 22);
    container.addChild(label);

    container.position.set(user.position.x, user.position.y);

    return { container, circle, label, ring };
  }

  return (
    <div
      ref={containerRef}
      className="cosmos-canvas"
      style={{ width: "100vw", height: "100vh" }}
    />
  );
}
