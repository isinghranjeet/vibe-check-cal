import React, { useRef, useEffect, useMemo } from "react";

type WeatherType = "snow" | "rain" | "sunny" | "leaves" | "none";
type Intensity = "light" | "medium" | "heavy";

interface WeatherEffectProps {
  /** Override automatic month-based weather */
  forceType?: WeatherType;
  /** Particle density / speed */
  intensity?: Intensity;
  /** CSS z-index for the canvas layer */
  zIndex?: number;
  /** Current month (0-11). Defaults to current system month */
  month?: number;
}

// ─── Month → weather mapping ─────────────────────────────────────────
function getWeatherForMonth(month: number): WeatherType {
  if ([11, 0, 1].includes(month)) return "snow";
  if ([2, 3, 4].includes(month)) return "sunny";
  if ([5, 6, 7, 8].includes(month)) return "rain";
  return "leaves"; // Oct, Nov
}

const INTENSITY_MULTIPLIER: Record<Intensity, number> = {
  light: 0.5,
  medium: 1,
  heavy: 1.8,
};

// ─── Particle interfaces ─────────────────────────────────────────────
interface SnowParticle {
  x: number; y: number; r: number; speed: number; wind: number; opacity: number;
}
interface RainParticle {
  x: number; y: number; speed: number; length: number; opacity: number;
}
interface LeafParticle {
  x: number; y: number; speed: number; rotation: number; rotSpeed: number;
  size: number; color: string; wobble: number; wobbleSpeed: number;
}
interface SunRay {
  angle: number; length: number; speed: number; opacity: number; width: number;
}
interface Sparkle {
  x: number; y: number; size: number; opacity: number; speed: number; phase: number;
}

// ─── Particle creation helpers ───────────────────────────────────────
function createSnow(w: number, h: number): SnowParticle {
  return {
    x: Math.random() * w, y: Math.random() * h - h,
    r: Math.random() * 3 + 1, speed: Math.random() * 1 + 0.5,
    wind: Math.random() * 0.5 - 0.25, opacity: Math.random() * 0.6 + 0.4,
  };
}
function createRain(w: number, h: number): RainParticle {
  return {
    x: Math.random() * w, y: Math.random() * h - h,
    speed: Math.random() * 6 + 8, length: Math.random() * 15 + 10,
    opacity: Math.random() * 0.3 + 0.2,
  };
}

const LEAF_COLORS = ["#c0392b", "#e67e22", "#f39c12", "#d35400", "#e74c3c", "#27ae60"];

function createLeaf(w: number, h: number): LeafParticle {
  return {
    x: Math.random() * w, y: Math.random() * h - h,
    speed: Math.random() * 1.5 + 0.5, rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.04, size: Math.random() * 8 + 6,
    color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
    wobble: 0, wobbleSpeed: Math.random() * 0.03 + 0.01,
  };
}
function createRay(): SunRay {
  return {
    angle: Math.random() * Math.PI * 2, length: Math.random() * 80 + 60,
    speed: Math.random() * 0.003 + 0.001, opacity: Math.random() * 0.12 + 0.03,
    width: Math.random() * 30 + 10,
  };
}
function createSparkle(w: number, h: number): Sparkle {
  return {
    x: Math.random() * w, y: Math.random() * h,
    size: Math.random() * 2 + 1, opacity: 0,
    speed: Math.random() * 0.02 + 0.01, phase: Math.random() * Math.PI * 2,
  };
}

// ─── Draw helpers ────────────────────────────────────────────────────
function drawLeaf(ctx: CanvasRenderingContext2D, p: LeafParticle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.beginPath();
  ctx.moveTo(0, -p.size);
  ctx.bezierCurveTo(p.size * 0.8, -p.size * 0.3, p.size * 0.6, p.size * 0.5, 0, p.size);
  ctx.bezierCurveTo(-p.size * 0.6, p.size * 0.5, -p.size * 0.8, -p.size * 0.3, 0, -p.size);
  ctx.fillStyle = p.color;
  ctx.globalAlpha = 0.75;
  ctx.fill();
  // vein
  ctx.beginPath();
  ctx.moveTo(0, -p.size * 0.8);
  ctx.lineTo(0, p.size * 0.8);
  ctx.strokeStyle = "rgba(0,0,0,0.15)";
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = 1;
}

// ─── Component ───────────────────────────────────────────────────────
const WeatherEffect = React.memo<WeatherEffectProps>(({
  forceType,
  intensity = "medium",
  zIndex = 5,
  month,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const particlesRef = useRef<any[]>([]);
  const raysRef = useRef<SunRay[]>([]);
  const sparklesRef = useRef<Sparkle[]>([]);

  const currentMonth = month ?? new Date().getMonth();
  const weatherType = forceType ?? getWeatherForMonth(currentMonth);
  const mult = INTENSITY_MULTIPLIER[intensity];

  const particleCount = useMemo(() => {
    if (weatherType === "snow") return Math.floor(80 * mult);
    if (weatherType === "rain") return Math.floor(150 * mult);
    if (weatherType === "leaves") return Math.floor(30 * mult);
    if (weatherType === "sunny") return { rays: Math.floor(12 * mult), sparkles: Math.floor(25 * mult) };
    return 0;
  }, [weatherType, mult]);

  useEffect(() => {
    if (weatherType === "none") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    // Init particles
    const w = () => canvas.clientWidth;
    const h = () => canvas.clientHeight;

    const initParticles = () => {
      if (weatherType === "snow") {
        particlesRef.current = Array.from({ length: particleCount as number }, () => createSnow(w(), h()));
      } else if (weatherType === "rain") {
        particlesRef.current = Array.from({ length: particleCount as number }, () => createRain(w(), h()));
      } else if (weatherType === "leaves") {
        particlesRef.current = Array.from({ length: particleCount as number }, () => createLeaf(w(), h()));
      } else if (weatherType === "sunny") {
        const c = particleCount as { rays: number; sparkles: number };
        raysRef.current = Array.from({ length: c.rays }, createRay);
        sparklesRef.current = Array.from({ length: c.sparkles }, () => createSparkle(w(), h()));
      }
    };
    initParticles();

    let frame = 0;
    const animate = () => {
      const cw = w();
      const ch = h();
      ctx.clearRect(0, 0, cw, ch);
      frame++;

      if (weatherType === "snow") {
        const particles = particlesRef.current as SnowParticle[];
        for (const p of particles) {
          p.y += p.speed;
          p.x += p.wind + Math.sin(frame * 0.01 + p.x * 0.01) * 0.3;
          if (p.y > ch + 5) { p.y = -5; p.x = Math.random() * cw; }
          if (p.x > cw) p.x = 0;
          if (p.x < 0) p.x = cw;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
          ctx.fill();
        }
      } else if (weatherType === "rain") {
        const particles = particlesRef.current as RainParticle[];
        for (const p of particles) {
          p.y += p.speed;
          p.x += 1.5; // wind
          if (p.y > ch + 5) { p.y = -20; p.x = Math.random() * cw; }
          if (p.x > cw) p.x = 0;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 1, p.y + p.length);
          ctx.strokeStyle = `rgba(174,194,224,${p.opacity})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        // splash at bottom
        if (frame % 3 === 0) {
          for (let i = 0; i < 3; i++) {
            const sx = Math.random() * cw;
            const sy = ch - Math.random() * 20;
            ctx.beginPath();
            ctx.arc(sx, sy, 1.5, 0, Math.PI, true);
            ctx.strokeStyle = "rgba(174,194,224,0.15)";
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      } else if (weatherType === "leaves") {
        const particles = particlesRef.current as LeafParticle[];
        for (const p of particles) {
          p.y += p.speed;
          p.wobble += p.wobbleSpeed;
          p.x += Math.sin(p.wobble) * 1.5 + 0.3;
          p.rotation += p.rotSpeed;
          if (p.y > ch + 10) { p.y = -15; p.x = Math.random() * cw; }
          if (p.x > cw + 10) p.x = -10;
          drawLeaf(ctx, p);
        }
      } else if (weatherType === "sunny") {
        // Rays from top-right
        const cx = cw * 0.85;
        const cy = -10;
        const rays = raysRef.current;
        for (const r of rays) {
          r.angle += r.speed;
          r.opacity = 0.04 + Math.sin(frame * r.speed * 5) * 0.04;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(r.angle);
          const grad = ctx.createLinearGradient(0, 0, 0, r.length);
          grad.addColorStop(0, `rgba(255, 223, 80, ${r.opacity})`);
          grad.addColorStop(1, "rgba(255, 223, 80, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(-r.width / 2, 0, r.width, r.length);
          ctx.restore();
        }
        // Sparkles
        const sparkles = sparklesRef.current;
        for (const s of sparkles) {
          s.phase += s.speed;
          s.opacity = Math.max(0, Math.sin(s.phase) * 0.6);
          if (s.opacity > 0.01) {
            ctx.save();
            ctx.globalAlpha = s.opacity;
            ctx.fillStyle = "#fffbe6";
            ctx.beginPath();
            // star shape
            const spikes = 4;
            for (let i = 0; i < spikes * 2; i++) {
              const radius = i % 2 === 0 ? s.size : s.size * 0.3;
              const angle = (Math.PI / spikes) * i - Math.PI / 2;
              const px = s.x + Math.cos(angle) * radius;
              const py = s.y + Math.sin(angle) * radius;
              i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [weatherType, particleCount]);

  if (weatherType === "none") return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex }}
      />
      {/* CSS overlay for rain mist */}
      {weatherType === "rain" && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: zIndex - 1,
            background: "linear-gradient(180deg, rgba(174,194,224,0.06) 0%, transparent 60%)",
          }}
          aria-hidden="true"
        />
      )}
      {/* CSS overlay for sunny glow */}
      {weatherType === "sunny" && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: zIndex - 1,
            background: "radial-gradient(ellipse at 85% 0%, rgba(255,223,80,0.08) 0%, transparent 60%)",
          }}
          aria-hidden="true"
        />
      )}
    </>
  );
});

WeatherEffect.displayName = "WeatherEffect";

export default WeatherEffect;
