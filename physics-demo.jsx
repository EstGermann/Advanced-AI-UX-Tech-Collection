import { useEffect, useRef, useState, useCallback } from "react";

// ─── Progressive Blur ─────────────────────────────────────────────────────────

const DEFAULT_BLUR_LEVELS = [0.5, 1, 2, 4, 8, 16, 32, 64];

function buildMaskImage(direction, index, total) {
  const sliceSize = 100 / total;
  const start = index * sliceSize;
  const end = (index + 1) * sliceSize;
  return `linear-gradient(${direction}, transparent ${start}%, black ${start}%, black ${end}%, transparent ${end}%)`;
}

function BlurOverlay({ edge, height, blurLevels }) {
  const isBottom = edge === "bottom";
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: 0, right: 0,
        height,
        ...(isBottom ? { bottom: 0 } : { top: 0 }),
        pointerEvents: "none",
        zIndex: 10,
      }}
    >
      {blurLevels.map((blur, i) => {
        const dir = isBottom ? "to top" : "to bottom";
        const mask = buildMaskImage(dir, i, blurLevels.length);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              backdropFilter: `blur(${blur}px)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
    </div>
  );
}

function ProgressiveBlur({
  height = "30%",
  position = "bottom",
  blurLevels = DEFAULT_BLUR_LEVELS,
  children,
  style,
}) {
  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10, ...style }}
    >
      {(position === "top" || position === "both") && (
        <BlurOverlay edge="top" height={height} blurLevels={blurLevels} />
      )}
      {(position === "bottom" || position === "both") && (
        <BlurOverlay edge="bottom" height={height} blurLevels={blurLevels} />
      )}
      {children}
    </div>
  );
}

// ─── Lesbian Button ───────────────────────────────────────────────────────────

const STYLE_ID = "lesbian-btn-keyframes";

function injectLesbianStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    @property --lesbian-angle {
      syntax: '<angle>';
      initial-value: 0deg;
      inherits: false;
    }
    @keyframes lesbian-spin {
      to { --lesbian-angle: 360deg; }
    }
    .lesbian-btn-root { animation: lesbian-spin 3s linear infinite; }
    .lesbian-btn-root::before { animation: lesbian-spin 3s linear infinite; }
    .lesbian-btn-outline-text { animation: lesbian-spin 3s linear infinite; }
  `;
  document.head.appendChild(style);
}

const LESBIAN_GRADIENT = `conic-gradient(
  from calc(var(--lesbian-angle) - 90deg),
  #D52D00, #EF7627, #FF9A56, #FFFFFF, #D162A4, #B55690, #A50062, #D52D00
)`;

const SIZE_STYLES = {
  sm:   { padding: "6px 16px",  fontSize: 12 },
  md:   { padding: "10px 22px", fontSize: 14 },
  lg:   { padding: "14px 30px", fontSize: 16 },
  icon: { padding: 10, fontSize: 14, aspectRatio: "1/1" },
};

function LesbianButton({ variant = "default", size = "md", children, onClick, style }) {
  useEffect(() => { injectLesbianStyles(); }, []);
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);
  const scale = active ? 0.97 : hovered ? 1.04 : 1;

  const wrapStyle = {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    outline: "none",
    cursor: "pointer",
    borderRadius: 9999,
    padding: 2,
    background: LESBIAN_GRADIENT,
    transform: `scale(${scale})`,
    transition: "transform 0.18s ease",
    ...style,
  };

  const glowStyle = {
    position: "absolute",
    inset: 0,
    borderRadius: 9999,
    background: LESBIAN_GRADIENT,
    filter: "blur(8px)",
    opacity: 0.55,
    zIndex: -1,
    pointerEvents: "none",
  };

  const innerStyle = {
    position: "relative",
    zIndex: 1,
    borderRadius: 9999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    fontWeight: 600,
    letterSpacing: "0.02em",
    fontFamily: "inherit",
    ...SIZE_STYLES[size],
    ...(variant === "outline"
      ? { background: "#fff", color: "#000" }
      : { background: "#150810", color: "#fff" }),
  };

  return (
    <button
      className="lesbian-btn-root"
      style={wrapStyle}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setActive(false); }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
    >
      <div className="lesbian-btn-root" style={glowStyle} aria-hidden="true" />
      <span style={innerStyle}>{children}</span>
    </button>
  );
}

// ─── Physics Demo ─────────────────────────────────────────────────────────────

const LESBIAN_COLORS = [0xD52D00, 0xEF7627, 0xFF9A56, 0xffffff, 0xD162A4, 0xB55690, 0xA50062];
const SHAPES = ["box", "sphere", "cone", "torus"];
const W = 640, H = 500, SCALE = 60;

export default function PhysicsDemo() {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const [stats, setStats] = useState({ count: 0, fps: 60, cols: 0 });
  const [gravityDir, setGravityDir] = useState(1);

  const updateStats = useCallback((count, fps, cols) => {
    setStats(s => ({
      count: count ?? s.count,
      fps:   fps   ?? s.fps,
      cols:  cols  ?? s.cols,
    }));
  }, []);

  useEffect(() => {
    let THREE, Matter;

    async function loadLibs() {
      await Promise.all([
        loadScript("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "THREE"),
        loadScript("https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js", "Matter"),
      ]);
      THREE  = window.THREE;
      Matter = window.Matter;
      init(THREE, Matter);
    }

    function loadScript(src, globalName) {
      return new Promise((resolve) => {
        if (window[globalName]) return resolve();
        const s = document.createElement("script");
        s.src = src;
        s.onload = resolve;
        document.head.appendChild(s);
      });
    }

    function init(THREE, Matter) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      // ── Three.js setup ──────────────────────────────────────────────────────
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
      renderer.setSize(W, H);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor(0x0d0d12);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 200);
      camera.position.set(0, 1, 14);
      camera.lookAt(0, 0, 0);

      scene.add(new THREE.AmbientLight(0xffffff, 0.35));
      const dirLight = new THREE.DirectionalLight(0xffd0ff, 1.2);
      dirLight.position.set(4, 10, 6);
      dirLight.castShadow = true;
      scene.add(dirLight);

      const ptLight = new THREE.PointLight(0xEF7627, 1.8, 30);
      ptLight.position.set(-5, 5, 3);
      scene.add(ptLight);

      // Floor mesh
      const floorGeo = new THREE.BoxGeometry((W / SCALE) * 2, 0.08, 2);
      const floorMat = new THREE.MeshStandardMaterial({ color: 0x222230, roughness: 0.9 });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.receiveShadow = true;
      floorMesh.position.set(0, -(H / SCALE / 2) + 0.04, 0);
      scene.add(floorMesh);

      // ── Matter.js setup ─────────────────────────────────────────────────────
      const engine = Matter.Engine.create();
      engine.gravity.y = 1;
      const { world } = engine;
      const phyW = W / SCALE, phyH = H / SCALE;

      const mkStatic = (x, y, w, h) => {
        const b = Matter.Bodies.rectangle(x, y, w, h, { isStatic: true, restitution: 0.6 });
        Matter.World.add(world, b);
        return b;
      };
      mkStatic(phyW / 2, phyH + 0.3, phyW * 2, 0.6);
      mkStatic(phyW / 2, -0.3, phyW * 2, 0.6);
      mkStatic(-0.3, phyH / 2, 0.6, phyH * 2);
      mkStatic(phyW + 0.3, phyH / 2, 0.6, phyH * 2);

      const objects = [];
      let colCount = 0;

      Matter.Events.on(engine, "collisionStart", (e) => {
        colCount += e.pairs.length;
        updateStats(undefined, undefined, colCount);
      });

      // ── Helpers ─────────────────────────────────────────────────────────────
      function physToThree(px, py) {
        return { x: px - phyW / 2, y: -(py - phyH / 2) };
      }

      function spawnObject(px, py) {
        const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        const color = LESBIAN_COLORS[Math.floor(Math.random() * LESBIAN_COLORS.length)];
        const r = 0.3 + Math.random() * 0.35;
        let geo, body;

        if (shape === "box") {
          geo  = new THREE.BoxGeometry(r * 2, r * 2, r * 2);
          body = Matter.Bodies.rectangle(px, py, r * 2, r * 2, {
            restitution: 0.55, friction: 0.3, frictionAir: 0.01,
            angle: Math.random() * Math.PI,
          });
        } else if (shape === "sphere") {
          geo  = new THREE.SphereGeometry(r, 20, 20);
          body = Matter.Bodies.circle(px, py, r, { restitution: 0.75, friction: 0.1, frictionAir: 0.008 });
        } else if (shape === "cone") {
          geo  = new THREE.ConeGeometry(r, r * 2.2, 12);
          body = Matter.Bodies.circle(px, py, r, {
            restitution: 0.5, friction: 0.4, frictionAir: 0.01,
            angle: Math.random() * Math.PI,
          });
        } else {
          geo  = new THREE.TorusGeometry(r, r * 0.35, 10, 20);
          body = Matter.Bodies.circle(px, py, r, { restitution: 0.65, friction: 0.2, frictionAir: 0.012 });
        }

        const mat = new THREE.MeshStandardMaterial({
          color,
          roughness: 0.25,
          metalness: color === 0xffffff ? 0.05 : 0.55,
          emissive: color,
          emissiveIntensity: 0.08,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const t3 = physToThree(px, py);
        mesh.position.set(t3.x, t3.y, (Math.random() - 0.5) * 1.5);
        scene.add(mesh);

        Matter.Body.setVelocity(body, { x: (Math.random() - 0.5) * 4, y: (Math.random() - 0.5) * 4 });
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.3);
        Matter.World.add(world, body);
        objects.push({ mesh, body });
        updateStats(objects.length, undefined, undefined);
      }

      // Store refs so buttons can call these
      stateRef.current = {
        spawnRandom() {
          const px = 0.5 + Math.random() * (phyW - 1);
          const py = 0.5 + Math.random() * (phyH * 0.4);
          spawnObject(px, py);
        },
        explode() {
          const cx = phyW / 2, cy = phyH / 2;
          objects.forEach(({ body }) => {
            const dx = body.position.x - cx;
            const dy = body.position.y - cy;
            const dist = Math.max(0.5, Math.sqrt(dx * dx + dy * dy));
            const f = 0.08 / dist;
            Matter.Body.applyForce(body, body.position, { x: dx * f, y: dy * f });
          });
        },
        clearAll() {
          objects.forEach(({ mesh, body }) => {
            scene.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
            Matter.World.remove(world, body);
          });
          objects.length = 0;
          updateStats(0, undefined, undefined);
        },
        toggleGravity(dir) {
          engine.gravity.y = dir;
        },
        spawnAt(px, py) { spawnObject(px, py); },
        phyW, phyH,
      };

      // Spawn initial objects
      for (let i = 0; i < 6; i++) stateRef.current.spawnRandom();

      // ── Render loop ──────────────────────────────────────────────────────────
      const clock = new THREE.Clock();
      let fpsFrame = 0, fpsLast = performance.now();
      let animId;

      function animate() {
        animId = requestAnimationFrame(animate);
        fpsFrame++;
        const now = performance.now();
        if (now - fpsLast >= 600) {
          const f = Math.round(fpsFrame / ((now - fpsLast) / 1000));
          updateStats(undefined, f, undefined);
          fpsFrame = 0;
          fpsLast = now;
        }
        Matter.Engine.update(engine, 1000 / 60);
        objects.forEach(({ mesh, body }) => {
          const t3 = physToThree(body.position.x, body.position.y);
          mesh.position.x = t3.x;
          mesh.position.y = t3.y;
          mesh.rotation.z = -body.angle;
          mesh.rotation.x += 0.008;
        });
        const t = clock.getElapsedTime();
        ptLight.position.x = Math.sin(t * 0.4) * 6;
        ptLight.position.y = Math.cos(t * 0.3) * 3 + 2;
        renderer.render(scene, camera);
      }

      animate();

      return () => {
        cancelAnimationFrame(animId);
        renderer.dispose();
      };
    }

    const cleanup = { fn: null };
    loadLibs().then((fn) => { if (fn) cleanup.fn = fn; });
    return () => { if (cleanup.fn) cleanup.fn(); };
  }, [updateStats]);

  // Sync gravity toggle to engine
  useEffect(() => {
    if (stateRef.current) stateRef.current.toggleGravity(gravityDir);
  }, [gravityDir]);

  function handleCanvasClick(e) {
    if (!stateRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const px = ((e.clientX - rect.left) * scaleX) / SCALE;
    const py = ((e.clientY - rect.top)  * scaleY) / SCALE;
    stateRef.current.spawnAt(px, py);
  }

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "0 0 16px" }}>
      {/* Scene */}
      <div style={{
        position: "relative",
        width: "100%",
        aspectRatio: `${W}/${H}`,
        borderRadius: 12,
        overflow: "hidden",
        background: "#0d0d12",
        cursor: "crosshair",
      }}>
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onClick={handleCanvasClick}
          style={{ display: "block", width: "100%", height: "100%" }}
        />
        <ProgressiveBlur position="both" height="22%" />
      </div>

      {/* Controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 0 4px", flexWrap: "wrap" }}>
        <LesbianButton size="sm" onClick={() => { for (let i = 0; i < 3; i++) stateRef.current?.spawnRandom(); }}>
          + Objekt spawnen
        </LesbianButton>
        <LesbianButton size="sm" onClick={() => stateRef.current?.explode()}>
          Explosion
        </LesbianButton>
        <button
          onClick={() => setGravityDir(d => d * -1)}
          style={{
            fontSize: 13, padding: "6px 14px", borderRadius: 8, cursor: "pointer",
            border: "0.5px solid #ccc", background: "transparent",
          }}
        >
          Schwerkraft umkehren
        </button>
        <button
          onClick={() => stateRef.current?.clearAll()}
          style={{
            fontSize: 13, padding: "6px 14px", borderRadius: 8, cursor: "pointer",
            border: "0.5px solid #ccc", background: "transparent",
          }}
        >
          Leeren
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#888" }}>
        <span>Objekte: <strong style={{ color: "#333" }}>{stats.count}</strong></span>
        <span>FPS: <strong style={{ color: "#333" }}>{stats.fps}</strong></span>
        <span>Kollisionen: <strong style={{ color: "#333" }}>{stats.cols}</strong></span>
      </div>
    </div>
  );
}
