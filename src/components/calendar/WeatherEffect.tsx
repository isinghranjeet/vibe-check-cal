import React, { useRef, useEffect, useMemo } from "react";

type WeatherType = "snow" | "rain" | "sunny" | "leaves" | "none";
type Intensity = "light" | "medium" | "heavy";

interface WeatherEffectProps {
  forceType?: WeatherType;
  intensity?: Intensity;
  zIndex?: number;
  month?: number;
}

function getWeatherForMonth(month: number): WeatherType {
  if ([11, 0, 1].includes(month)) return "snow";
  if ([2, 3, 4].includes(month)) return "sunny";
  if ([5, 6, 7, 8].includes(month)) return "rain";
  return "leaves";
}

const INTENSITY_MULTIPLIER: Record<Intensity, number> = { light: 0.5, medium: 1, heavy: 1.8 };

interface SnowParticle { x: number; y: number; r: number; speed: number; wind: number; opacity: number; }
interface RainParticle { x: number; y: number; speed: number; length: number; opacity: number; }
interface LeafParticle { x: number; y: number; speed: number; rotation: number; rotSpeed: number; size: number; color: string; wobble: number; wobbleSpeed: number; }

function createSnow(w: number, h: number): SnowParticle {
  return { x: Math.random() * w, y: Math.random() * h - h, r: Math.random() * 3 + 1, speed: Math.random() * 1 + 0.5, wind: Math.random() * 0.5 - 0.25, opacity: Math.random() * 0.6 + 0.4 };
}
function createRain(w: number, h: number): RainParticle {
  return { x: Math.random() * w, y: Math.random() * h - h, speed: Math.random() * 6 + 8, length: Math.random() * 15 + 10, opacity: Math.random() * 0.3 + 0.2 };
}
const LEAF_COLORS = ["#c0392b", "#e67e22", "#f39c12", "#d35400", "#e74c3c", "#27ae60"];
function createLeaf(w: number, h: number): LeafParticle {
  return { x: Math.random() * w, y: Math.random() * h - h, speed: Math.random() * 1.5 + 0.5, rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.04, size: Math.random() * 8 + 6, color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)], wobble: 0, wobbleSpeed: Math.random() * 0.03 + 0.01 };
}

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
  ctx.beginPath();
  ctx.moveTo(0, -p.size * 0.8);
  ctx.lineTo(0, p.size * 0.8);
  ctx.strokeStyle = "rgba(0,0,0,0.15)";
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = 1;
}

const WeatherEffect = React.memo<WeatherEffectProps>(({ forceType, intensity = "medium", zIndex = 5, month }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const particlesRef = useRef<any[]>([]);

  const currentMonth = month ?? new Date().getMonth();
  const weatherType = forceType ?? getWeatherForMonth(currentMonth);
  const mult = INTENSITY_MULTIPLIER[intensity];

  const particleCount = useMemo(() => {
    if (weatherType === "snow") return Math.floor(80 * mult);
    if (weatherType === "rain") return Math.floor(150 * mult);
    if (weatherType === "leaves") return Math.floor(30 * mult);
    return 0;
  }, [weatherType, mult]);

  useEffect(() => {
    if (weatherType === "none" || weatherType === "sunny") return;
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

    const w = () => canvas.clientWidth;
    const h = () => canvas.clientHeight;

    if (weatherType === "snow") {
      particlesRef.current = Array.from({ length: particleCount as number }, () => createSnow(w(), h()));
    } else if (weatherType === "rain") {
      particlesRef.current = Array.from({ length: particleCount as number }, () => createRain(w(), h()));
    } else if (weatherType === "leaves") {
      particlesRef.current = Array.from({ length: particleCount as number }, () => createLeaf(w(), h()));
    }

    let frame = 0;
    const animate = () => {
      const cw = w();
      const ch = h();
      ctx.clearRect(0, 0, cw, ch);
      frame++;

      if (weatherType === "snow") {
        for (const p of particlesRef.current as SnowParticle[]) {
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
        for (const p of particlesRef.current as RainParticle[]) {
          p.y += p.speed;
          p.x += 1.5;
          if (p.y > ch + 5) { p.y = -20; p.x = Math.random() * cw; }
          if (p.x > cw) p.x = 0;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 1, p.y + p.length);
          ctx.strokeStyle = `rgba(174,194,224,${p.opacity})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      } else if (weatherType === "leaves") {
        for (const p of particlesRef.current as LeafParticle[]) {
          p.y += p.speed;
          p.wobble += p.wobbleSpeed;
          p.x += Math.sin(p.wobble) * 1.5 + 0.3;
          p.rotation += p.rotSpeed;
          if (p.y > ch + 10) { p.y = -15; p.x = Math.random() * cw; }
          if (p.x > cw + 10) p.x = -10;
          drawLeaf(ctx, p);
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

  if (weatherType === "none" || weatherType === "sunny") return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex }}
      aria-hidden="true"
    />
  );
});

WeatherEffect.displayName = "WeatherEffect";
export default WeatherEffect;
