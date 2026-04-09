import React, { useRef, useEffect, useCallback } from "react";
import { X } from "lucide-react";

interface FestivalAnimationProps {
  festivalName: string;
  onClose: () => void;
}

type DrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number, frame: number, particles: any[]) => void;

// ── Holi: color splashes ──
function initHoli(w: number, h: number) {
  return Array.from({ length: 60 }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: Math.random() * 20 + 8, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4 - 2,
    color: ["#FF1744", "#FF9100", "#FFEA00", "#00E676", "#2979FF", "#D500F9", "#F50057", "#00BCD4"][Math.floor(Math.random() * 8)],
    life: Math.random() * 100 + 60, maxLife: 160,
  }));
}
const drawHoli: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.life--;
    const a = Math.max(0, p.life / p.maxLife);
    if (p.life <= 0 || p.y > h + 20) { p.x = Math.random() * w; p.y = Math.random() * h * 0.3; p.vy = (Math.random() - 0.5) * 4 - 2; p.vx = (Math.random() - 0.5) * 4; p.life = p.maxLife; }
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.globalAlpha = a * 0.7; ctx.fill();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(p.x + (Math.random() - 0.5) * p.r * 3, p.y + (Math.random() - 0.5) * p.r * 3, p.r * 0.3, 0, Math.PI * 2); ctx.globalAlpha = a * 0.3; ctx.fill(); }
  }
  ctx.globalAlpha = 1;
};

// ── Diwali: fireworks ──
function initDiwali(w: number, h: number) {
  return Array.from({ length: 40 }, () => ({
    x: Math.random() * w, y: Math.random() * h, r: Math.random() * 4 + 2,
    vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3,
    color: ["#FFD700", "#FF6B00", "#FF1744", "#FFAB00", "#FFF176", "#FF8F00"][Math.floor(Math.random() * 6)],
    life: Math.random() * 80 + 40, maxLife: 120, type: Math.random() > 0.3 ? "spark" : "glow",
  }));
}
const drawDiwali: DrawFn = (ctx, w, h, frame, ps) => {
  for (const p of ps) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.life--;
    const a = Math.max(0, p.life / p.maxLife);
    if (p.life <= 0) { p.x = Math.random() * w; p.y = Math.random() * h * 0.4; p.vy = (Math.random() - 0.5) * 3; p.vx = (Math.random() - 0.5) * 3; p.life = p.maxLife; }
    if (p.type === "spark") {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.globalAlpha = a * 0.9; ctx.fill();
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); ctx.strokeStyle = p.color; ctx.globalAlpha = a * 0.4; ctx.lineWidth = 1.5; ctx.stroke();
    } else {
      const glowR = 15 + Math.sin(frame * 0.1 + p.x) * 5;
      const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
      grd.addColorStop(0, `rgba(255,200,50,${a * 0.8})`); grd.addColorStop(1, `rgba(255,100,0,0)`);
      ctx.fillStyle = grd; ctx.globalAlpha = 1; ctx.fillRect(p.x - glowR, p.y - glowR, glowR * 2, glowR * 2);
    }
  }
  ctx.globalAlpha = 1;
};

// ── Tricolor confetti ──
function initTricolor(w: number, h: number) {
  return Array.from({ length: 50 }, () => ({
    x: Math.random() * w, y: Math.random() * h - h, w: Math.random() * 10 + 5, h: Math.random() * 6 + 3,
    speed: Math.random() * 2 + 1, rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.08,
    color: ["#FF9933", "#FFFFFF", "#138808"][Math.floor(Math.random() * 3)], wobble: Math.random() * Math.PI * 2,
  }));
}
const drawTricolor: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.y += p.speed; p.wobble += 0.03; p.x += Math.sin(p.wobble); p.rotation += p.rotSpeed;
    if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation); ctx.fillStyle = p.color; ctx.globalAlpha = 0.85;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── Kites ──
function initKites(w: number, h: number) {
  return Array.from({ length: 15 }, () => ({
    x: Math.random() * w, y: Math.random() * h, size: Math.random() * 25 + 15,
    color: ["#E91E63", "#FF5722", "#FFC107", "#4CAF50", "#2196F3", "#9C27B0"][Math.floor(Math.random() * 6)],
    wobbleX: Math.random() * Math.PI * 2, wobbleY: Math.random() * Math.PI * 2,
    speedX: Math.random() * 0.02 + 0.01, speedY: Math.random() * 0.015 + 0.008,
  }));
}
const drawKites: DrawFn = (ctx, w, _h, frame, ps) => {
  for (const p of ps) {
    p.wobbleX += p.speedX; p.wobbleY += p.speedY;
    const px = p.x + Math.sin(p.wobbleX) * 40; const py = p.y + Math.cos(p.wobbleY) * 25;
    ctx.save(); ctx.translate(px, py); ctx.rotate(Math.sin(p.wobbleX) * 0.2);
    ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.6, 0); ctx.lineTo(0, p.size * 0.6); ctx.lineTo(-p.size * 0.6, 0); ctx.closePath();
    ctx.fillStyle = p.color; ctx.globalAlpha = 0.85; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, p.size * 0.6);
    for (let i = 1; i <= 5; i++) ctx.lineTo(Math.sin(frame * 0.05 + i) * 8, p.size * 0.6 + i * 10);
    ctx.strokeStyle = p.color; ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── Flowers ──
function initFlowers(w: number, h: number) {
  return Array.from({ length: 35 }, () => ({
    x: Math.random() * w, y: Math.random() * h - h * 0.5, r: Math.random() * 10 + 5,
    speed: Math.random() * 1.5 + 0.5, rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.03,
    color: ["#FF6F00", "#E65100", "#FFD54F", "#FF8F00", "#FFF9C4"][Math.floor(Math.random() * 5)],
    petals: Math.floor(Math.random() * 3) + 5, wobble: Math.random() * Math.PI * 2,
  }));
}
const drawFlowers: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.y += p.speed; p.wobble += 0.02; p.x += Math.sin(p.wobble) * 0.8; p.rotation += p.rotSpeed;
    if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation); ctx.globalAlpha = 0.8;
    for (let i = 0; i < p.petals; i++) { const angle = (Math.PI * 2 / p.petals) * i; ctx.beginPath(); ctx.ellipse(Math.cos(angle) * p.r * 0.5, Math.sin(angle) * p.r * 0.5, p.r * 0.4, p.r * 0.2, angle, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, p.r * 0.2, 0, Math.PI * 2); ctx.fillStyle = "#FFD54F"; ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── Fire ──
function initFire(w: number, h: number) {
  return Array.from({ length: 45 }, () => ({
    x: Math.random() * w, y: h + Math.random() * 20, r: Math.random() * 8 + 3,
    speed: Math.random() * 3 + 2, color: Math.random() > 0.5 ? "#FF6D00" : "#DD2C00",
    life: Math.random() * 60 + 30, maxLife: 90, wobble: Math.random() * Math.PI * 2,
  }));
}
const drawFire: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.y -= p.speed; p.wobble += 0.05; p.x += Math.sin(p.wobble) * 1.5; p.life--;
    const a = Math.max(0, p.life / p.maxLife);
    if (p.life <= 0) { p.x = Math.random() * w; p.y = h + Math.random() * 20; p.life = p.maxLife; }
    const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    grd.addColorStop(0, p.color); grd.addColorStop(1, "rgba(255,69,0,0)");
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = grd; ctx.globalAlpha = a * 0.8; ctx.fill();
  }
  ctx.globalAlpha = 1;
};

// ── Wheat (Baisakhi) ──
function initWheat(w: number, h: number) {
  return Array.from({ length: 25 }, () => ({
    x: Math.random() * w, y: Math.random() * h, size: Math.random() * 15 + 8,
    wobble: Math.random() * Math.PI * 2, speed: Math.random() * 0.02 + 0.01,
    color: ["#FFB300", "#FFC107", "#FFD54F", "#8D6E63", "#A1887F"][Math.floor(Math.random() * 5)],
    rotation: Math.random() * Math.PI * 2,
  }));
}
const drawWheat: DrawFn = (ctx, _w, _h, frame, ps) => {
  for (const p of ps) {
    p.wobble += p.speed; const sway = Math.sin(p.wobble) * 10;
    ctx.save(); ctx.translate(p.x + sway, p.y); ctx.rotate(p.rotation + Math.sin(frame * 0.02) * 0.1); ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.moveTo(0, p.size); ctx.lineTo(0, -p.size); ctx.strokeStyle = "#8D6E63"; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 4; i++) { const gy = -p.size + i * (p.size * 0.4); ctx.beginPath(); ctx.ellipse(3, gy, 4, 2, 0.3, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill(); ctx.beginPath(); ctx.ellipse(-3, gy + 3, 4, 2, -0.3, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── Peacock (Janmashtami) ──
function initPeacock(w: number, h: number) {
  return Array.from({ length: 30 }, () => ({
    x: Math.random() * w, y: Math.random() * h, r: Math.random() * 6 + 3,
    speed: Math.random() * 1 + 0.3, color: ["#00695C", "#00897B", "#1565C0", "#4527A0", "#FFD600"][Math.floor(Math.random() * 5)],
    wobble: Math.random() * Math.PI * 2, type: Math.random() > 0.5 ? "feather" : "star",
  }));
}
const drawPeacock: DrawFn = (ctx, w, h, frame, ps) => {
  for (const p of ps) {
    p.wobble += 0.02; p.y += p.speed * 0.5; p.x += Math.sin(p.wobble) * 0.8;
    if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
    ctx.globalAlpha = 0.7;
    if (p.type === "star") {
      ctx.globalAlpha = (0.5 + Math.sin(frame * 0.08 + p.x) * 0.5) * 0.8;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.5, 0, Math.PI * 2); ctx.fillStyle = "#FFD600"; ctx.fill();
    } else {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.wobble) * 0.3);
      ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.5, p.r * 0.8, 0, 0, Math.PI * 2); ctx.fillStyle = "#00695C"; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, p.r * 0.8, p.r * 0.4, 0, 0, Math.PI * 2); ctx.fillStyle = "#1565C0"; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, p.r * 0.3, 0, Math.PI * 2); ctx.fillStyle = "#000"; ctx.fill(); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
};

// ── Golden light (Guru Nanak) ──
function initGoldenLight(w: number, h: number) {
  return Array.from({ length: 35 }, () => ({
    x: Math.random() * w, y: Math.random() * h, r: Math.random() * 12 + 4,
    speed: Math.random() * 0.5 + 0.2, wobble: Math.random() * Math.PI * 2, alpha: Math.random() * 0.5 + 0.3,
  }));
}
const drawGoldenLight: DrawFn = (ctx, w, h, frame, ps) => {
  for (const p of ps) {
    p.wobble += 0.015; p.y -= p.speed; p.x += Math.sin(p.wobble) * 0.5;
    if (p.y < -15) { p.y = h + 15; p.x = Math.random() * w; }
    const pulse = 0.6 + Math.sin(frame * 0.05 + p.x * 0.01) * 0.4;
    const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    grd.addColorStop(0, `rgba(255,215,0,${p.alpha * pulse})`); grd.addColorStop(0.5, `rgba(255,183,77,${p.alpha * pulse * 0.5})`); grd.addColorStop(1, `rgba(255,152,0,0)`);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = grd; ctx.globalAlpha = 1; ctx.fill();
  }
  ctx.globalAlpha = 1;
};

// ── Peace petals (Gandhi) ──
function initPeace(w: number, h: number) {
  return Array.from({ length: 20 }, () => ({
    x: Math.random() * w, y: Math.random() * h, r: Math.random() * 8 + 4,
    speed: Math.random() * 1 + 0.5, wobble: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.02,
  }));
}
const drawPeace: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.wobble += 0.02; p.y -= p.speed * 0.5; p.x += Math.sin(p.wobble); p.rotation += p.rotSpeed;
    if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation); ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.4, 0, 0, Math.PI * 2); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, p.r * 0.4, p.r, Math.PI / 4, 0, 0); ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── Patriot sparks ──
function initPatriot(w: number, h: number) {
  return Array.from({ length: 40 }, () => ({
    x: Math.random() * w, y: Math.random() * h, speed: Math.random() * 3 + 1,
    size: Math.random() * 4 + 2, color: ["#FF9933", "#FFFFFF", "#138808"][Math.floor(Math.random() * 3)],
    angle: Math.random() * Math.PI * 2, life: Math.random() * 60 + 30, maxLife: 90,
  }));
}
const drawPatriot: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.x += Math.cos(p.angle) * p.speed; p.y += Math.sin(p.angle) * p.speed; p.life--;
    const a = Math.max(0, p.life / p.maxLife);
    if (p.life <= 0 || p.x < -10 || p.x > w + 10 || p.y < -10 || p.y > h + 10) { p.x = Math.random() * w; p.y = Math.random() * h; p.angle = Math.random() * Math.PI * 2; p.life = p.maxLife; }
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.globalAlpha = a * 0.8; ctx.fill();
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - Math.cos(p.angle) * p.speed * 4, p.y - Math.sin(p.angle) * p.speed * 4);
    ctx.strokeStyle = p.color; ctx.globalAlpha = a * 0.3; ctx.lineWidth = p.size * 0.8; ctx.stroke();
  }
  ctx.globalAlpha = 1;
};

// ── New Year: firework bursts ──
function initNewYear(w: number, h: number) {
  return Array.from({ length: 50 }, () => ({
    x: Math.random() * w, y: Math.random() * h, r: Math.random() * 3 + 1,
    vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5 - 2,
    color: ["#FFD700", "#FF4081", "#00E5FF", "#76FF03", "#FF6D00", "#E040FB"][Math.floor(Math.random() * 6)],
    life: Math.random() * 60 + 30, maxLife: 90,
  }));
}
const drawNewYear: DrawFn = (ctx, w, h, frame, ps) => {
  for (const p of ps) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.life--;
    const a = Math.max(0, p.life / p.maxLife);
    if (p.life <= 0) { p.x = Math.random() * w; p.y = Math.random() * h * 0.3; p.vx = (Math.random() - 0.5) * 5; p.vy = (Math.random() - 0.5) * 5 - 2; p.life = p.maxLife; }
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + Math.sin(frame * 0.1) * 0.3), 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.globalAlpha = a * 0.9; ctx.fill();
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2);
    ctx.strokeStyle = p.color; ctx.globalAlpha = a * 0.4; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.globalAlpha = 1;
};

// ── Valentine: hearts ──
function initHearts(w: number, h: number) {
  return Array.from({ length: 25 }, () => ({
    x: Math.random() * w, y: h + Math.random() * 30, size: Math.random() * 15 + 8,
    speed: Math.random() * 1.5 + 0.5, wobble: Math.random() * Math.PI * 2,
    color: ["#E91E63", "#F44336", "#FF4081", "#FF80AB", "#C2185B"][Math.floor(Math.random() * 5)],
    rotation: (Math.random() - 0.5) * 0.3,
  }));
}
function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.3);
  ctx.bezierCurveTo(x, y, x - size, y, x - size, y + size * 0.3);
  ctx.bezierCurveTo(x - size, y + size * 0.7, x, y + size, x, y + size * 1.2);
  ctx.bezierCurveTo(x, y + size, x + size, y + size * 0.7, x + size, y + size * 0.3);
  ctx.bezierCurveTo(x + size, y, x, y, x, y + size * 0.3);
  ctx.fill();
}
const drawHearts: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.y -= p.speed; p.wobble += 0.02; p.x += Math.sin(p.wobble) * 1;
    if (p.y < -30) { p.y = h + 20; p.x = Math.random() * w; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
    ctx.fillStyle = p.color; ctx.globalAlpha = 0.7;
    drawHeart(ctx, 0, 0, p.size * 0.5);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── Halloween: ghosts + bats ──
function initHalloween(w: number, h: number) {
  return Array.from({ length: 30 }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    size: Math.random() * 15 + 8, speed: Math.random() * 1 + 0.3,
    wobble: Math.random() * Math.PI * 2, type: Math.random() > 0.4 ? "ghost" : "bat",
    color: Math.random() > 0.5 ? "#FF6F00" : "#4A148C",
  }));
}
const drawHalloween: DrawFn = (ctx, w, h, frame, ps) => {
  for (const p of ps) {
    p.wobble += 0.025; p.y -= p.speed * 0.3; p.x += Math.sin(p.wobble) * 1.5;
    if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = 0.75;
    if (p.type === "ghost") {
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.beginPath(); ctx.arc(0, -p.size * 0.3, p.size * 0.5, Math.PI, 0); ctx.lineTo(p.size * 0.5, p.size * 0.3);
      for (let i = 0; i < 4; i++) { const sx = p.size * 0.5 - i * (p.size * 0.25); ctx.quadraticCurveTo(sx - p.size * 0.12, p.size * 0.3 + Math.sin(frame * 0.1 + i) * 4, sx - p.size * 0.25, p.size * 0.3); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(-p.size * 0.15, -p.size * 0.3, 2, 0, Math.PI * 2); ctx.arc(p.size * 0.15, -p.size * 0.3, 2, 0, Math.PI * 2); ctx.fill();
    } else {
      const wingFlap = Math.sin(frame * 0.15 + p.x) * 0.5;
      ctx.fillStyle = "#1A1A2E";
      ctx.beginPath(); ctx.ellipse(0, 0, p.size * 0.3, p.size * 0.15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-p.size * 0.5, -p.size * 0.1, p.size * 0.4, p.size * 0.1, wingFlap, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(p.size * 0.5, -p.size * 0.1, p.size * 0.4, p.size * 0.1, -wingFlap, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── Christmas: snowflakes + ornaments ──
function initChristmas(w: number, h: number) {
  return Array.from({ length: 40 }, () => ({
    x: Math.random() * w, y: Math.random() * h - h,
    r: Math.random() * 5 + 2, speed: Math.random() * 1.5 + 0.5,
    wobble: Math.random() * Math.PI * 2, type: Math.random() > 0.3 ? "snow" : "ornament",
    color: ["#F44336", "#4CAF50", "#FFD700", "#FF9800"][Math.floor(Math.random() * 4)],
    rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.03,
  }));
}
const drawChristmas: DrawFn = (ctx, w, h, frame, ps) => {
  for (const p of ps) {
    p.y += p.speed; p.wobble += 0.02; p.x += Math.sin(p.wobble) * 0.8; p.rotation += p.rotSpeed;
    if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
    ctx.globalAlpha = 0.8;
    if (p.type === "snow") {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 0); const angle = (Math.PI * 2 / 6) * i; ctx.lineTo(Math.cos(angle) * p.r * 2, Math.sin(angle) * p.r * 2); ctx.stroke(); }
      ctx.restore();
    } else {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill();
      const shine = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 0, p.x, p.y, p.r);
      shine.addColorStop(0, "rgba(255,255,255,0.4)"); shine.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = shine; ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
};

// ── Easter: eggs + bunnies ──
function initEaster(w: number, h: number) {
  return Array.from({ length: 25 }, () => ({
    x: Math.random() * w, y: Math.random() * h - h * 0.3,
    size: Math.random() * 12 + 6, speed: Math.random() * 1 + 0.5,
    wobble: Math.random() * Math.PI * 2,
    color: ["#E91E63", "#4CAF50", "#FFC107", "#2196F3", "#9C27B0", "#FF9800"][Math.floor(Math.random() * 6)],
    pattern: Math.floor(Math.random() * 3),
  }));
}
const drawEaster: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.y += p.speed; p.wobble += 0.02; p.x += Math.sin(p.wobble) * 0.6;
    if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = 0.8;
    // egg shape
    ctx.beginPath(); ctx.ellipse(0, 0, p.size * 0.6, p.size, 0, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill();
    // decorations
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 1.5;
    if (p.pattern === 0) { ctx.beginPath(); ctx.moveTo(-p.size * 0.6, 0); ctx.lineTo(p.size * 0.6, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-p.size * 0.5, -p.size * 0.4); ctx.lineTo(p.size * 0.5, -p.size * 0.4); ctx.stroke(); }
    else if (p.pattern === 1) { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc((i - 1) * p.size * 0.3, 0, 2, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fill(); } }
    else { ctx.beginPath(); ctx.setLineDash([3, 3]); ctx.moveTo(-p.size * 0.5, p.size * 0.3); ctx.lineTo(p.size * 0.5, p.size * 0.3); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── St Patrick: shamrocks ──
function initShamrock(w: number, h: number) {
  return Array.from({ length: 25 }, () => ({
    x: Math.random() * w, y: Math.random() * h - h * 0.3,
    size: Math.random() * 12 + 6, speed: Math.random() * 1.2 + 0.4,
    wobble: Math.random() * Math.PI * 2, rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.03,
    color: ["#1B5E20", "#2E7D32", "#388E3C", "#43A047", "#66BB6A"][Math.floor(Math.random() * 5)],
  }));
}
const drawShamrock: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.y += p.speed; p.wobble += 0.02; p.x += Math.sin(p.wobble) * 1; p.rotation += p.rotSpeed;
    if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation); ctx.globalAlpha = 0.75;
    ctx.fillStyle = p.color;
    for (let i = 0; i < 3; i++) { const angle = (Math.PI * 2 / 3) * i - Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(angle) * p.size * 0.35, Math.sin(angle) * p.size * 0.35, p.size * 0.35, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(0, p.size * 0.2); ctx.lineTo(0, p.size * 0.8); ctx.strokeStyle = "#33691E"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── Thanksgiving: autumn leaves ──
const AUTUMN_COLORS = ["#FF6F00", "#E65100", "#BF360C", "#D84315", "#F9A825", "#FF8F00"];
function initAutumnLeaves(w: number, h: number) {
  return Array.from({ length: 30 }, () => ({
    x: Math.random() * w, y: Math.random() * h - h,
    size: Math.random() * 10 + 6, speed: Math.random() * 1.5 + 0.5,
    rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.04,
    wobble: Math.random() * Math.PI * 2, wobbleSpeed: Math.random() * 0.03 + 0.01,
    color: AUTUMN_COLORS[Math.floor(Math.random() * AUTUMN_COLORS.length)],
  }));
}
const drawAutumnLeaves: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.y += p.speed; p.wobble += p.wobbleSpeed; p.x += Math.sin(p.wobble) * 1.5 + 0.3; p.rotation += p.rotSpeed;
    if (p.y > h + 10) { p.y = -15; p.x = Math.random() * w; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
    ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.bezierCurveTo(p.size * 0.8, -p.size * 0.3, p.size * 0.6, p.size * 0.5, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.6, p.size * 0.5, -p.size * 0.8, -p.size * 0.3, 0, -p.size);
    ctx.fillStyle = p.color; ctx.globalAlpha = 0.75; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -p.size * 0.8); ctx.lineTo(0, p.size * 0.8);
    ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.lineWidth = 0.5; ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── US Independence: red white blue fireworks ──
function initUSA(w: number, h: number) {
  return Array.from({ length: 50 }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: Math.random() * 3 + 1, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5 - 2,
    color: ["#B71C1C", "#FFFFFF", "#0D47A1", "#F44336", "#E3F2FD", "#1565C0"][Math.floor(Math.random() * 6)],
    life: Math.random() * 60 + 30, maxLife: 90,
  }));
}
const drawUSA: DrawFn = (ctx, w, h, frame, ps) => {
  for (const p of ps) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.life--;
    const a = Math.max(0, p.life / p.maxLife);
    if (p.life <= 0) { p.x = Math.random() * w; p.y = Math.random() * h * 0.3; p.vx = (Math.random() - 0.5) * 5; p.vy = (Math.random() - 0.5) * 5 - 2; p.life = p.maxLife; }
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + Math.sin(frame * 0.1) * 0.2), 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.globalAlpha = a * 0.9; ctx.fill();
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2);
    ctx.strokeStyle = p.color; ctx.globalAlpha = a * 0.3; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.globalAlpha = 1;
};

// ── Generic celebration (flowers + bouquet for Mother's/Father's Day etc.) ──
function initCelebration(w: number, h: number) {
  return Array.from({ length: 30 }, () => ({
    x: Math.random() * w, y: Math.random() * h - h * 0.3,
    r: Math.random() * 8 + 4, speed: Math.random() * 1 + 0.5,
    wobble: Math.random() * Math.PI * 2, rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.02,
    color: ["#E91E63", "#FF4081", "#F48FB1", "#CE93D8", "#FFB74D", "#81C784"][Math.floor(Math.random() * 6)],
    petals: Math.floor(Math.random() * 3) + 4,
  }));
}
const drawCelebration: DrawFn = (ctx, w, h, _f, ps) => {
  for (const p of ps) {
    p.y += p.speed; p.wobble += 0.02; p.x += Math.sin(p.wobble) * 0.8; p.rotation += p.rotSpeed;
    if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation); ctx.globalAlpha = 0.75;
    for (let i = 0; i < p.petals; i++) { const angle = (Math.PI * 2 / p.petals) * i; ctx.beginPath(); ctx.ellipse(Math.cos(angle) * p.r * 0.4, Math.sin(angle) * p.r * 0.4, p.r * 0.35, p.r * 0.18, angle, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, p.r * 0.18, 0, Math.PI * 2); ctx.fillStyle = "#FFD54F"; ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
};

// ── Yoga: zen circles ──
function initZen(w: number, h: number) {
  return Array.from({ length: 20 }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: Math.random() * 20 + 10, speed: Math.random() * 0.3 + 0.1,
    wobble: Math.random() * Math.PI * 2, alpha: Math.random() * 0.3 + 0.2,
  }));
}
const drawZen: DrawFn = (ctx, w, h, frame, ps) => {
  for (const p of ps) {
    p.wobble += 0.01; p.y -= p.speed; p.x += Math.sin(p.wobble) * 0.3;
    if (p.y < -25) { p.y = h + 25; p.x = Math.random() * w; }
    const pulse = 0.7 + Math.sin(frame * 0.03 + p.x * 0.005) * 0.3;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(129, 199, 132, ${p.alpha * pulse})`; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * pulse * 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(165, 214, 167, ${p.alpha * pulse * 0.6})`; ctx.lineWidth = 1; ctx.stroke();
  }
};

// Festival config map — ALL holidays
const FESTIVAL_CONFIGS: Record<string, {
  init: (w: number, h: number) => any[];
  draw: DrawFn;
  bgGradient: [string, string];
  title: string;
  emoji: string;
}> = {
  "New Year's Day": { init: initNewYear, draw: drawNewYear, bgGradient: ["#1A237E", "#311B92"], title: "Happy New Year! 🥳", emoji: "🎆" },
  "Makar Sankranti": { init: initKites, draw: drawKites, bgGradient: ["#0277BD", "#4FC3F7"], title: "Happy Makar Sankranti!", emoji: "🪁" },
  "Republic Day": { init: initTricolor, draw: drawTricolor, bgGradient: ["#1B5E20", "#0D47A1"], title: "Happy Republic Day!", emoji: "🇮🇳" },
  "Valentine's Day": { init: initHearts, draw: drawHearts, bgGradient: ["#880E4F", "#E91E63"], title: "Happy Valentine's Day!", emoji: "💕" },
  "Int'l Women's Day": { init: initCelebration, draw: drawCelebration, bgGradient: ["#6A1B9A", "#E040FB"], title: "Happy Women's Day!", emoji: "👩" },
  "St. Patrick's Day": { init: initShamrock, draw: drawShamrock, bgGradient: ["#1B5E20", "#4CAF50"], title: "Happy St. Patrick's Day!", emoji: "☘️" },
  "Holi": { init: initHoli, draw: drawHoli, bgGradient: ["#AD1457", "#F06292"], title: "Happy Holi!", emoji: "🎨" },
  "Good Friday": { init: initPeace, draw: drawPeace, bgGradient: ["#37474F", "#607D8B"], title: "Good Friday", emoji: "✝️" },
  "Easter": { init: initEaster, draw: drawEaster, bgGradient: ["#4CAF50", "#FFEB3B"], title: "Happy Easter!", emoji: "🐣" },
  "Baisakhi": { init: initWheat, draw: drawWheat, bgGradient: ["#33691E", "#9E9D24"], title: "Happy Baisakhi!", emoji: "🌾" },
  "May Day": { init: initCelebration, draw: drawCelebration, bgGradient: ["#B71C1C", "#F44336"], title: "Happy May Day!", emoji: "✊" },
  "Mother's Day": { init: initCelebration, draw: drawCelebration, bgGradient: ["#AD1457", "#F48FB1"], title: "Happy Mother's Day!", emoji: "💐" },
  "Father's Day": { init: initCelebration, draw: drawCelebration, bgGradient: ["#1565C0", "#64B5F6"], title: "Happy Father's Day!", emoji: "👔" },
  "Yoga Day": { init: initZen, draw: drawZen, bgGradient: ["#1B5E20", "#81C784"], title: "International Yoga Day", emoji: "🧘" },
  "Independence Day (US)": { init: initUSA, draw: drawUSA, bgGradient: ["#0D47A1", "#B71C1C"], title: "Happy 4th of July!", emoji: "🇺🇸" },
  "Independence Day (IN)": { init: initTricolor, draw: drawTricolor, bgGradient: ["#E65100", "#1B5E20"], title: "Happy Independence Day!", emoji: "🇮🇳" },
  "Janmashtami": { init: initPeacock, draw: drawPeacock, bgGradient: ["#1A237E", "#00695C"], title: "Happy Janmashtami!", emoji: "🦚" },
  "Ganesh Chaturthi": { init: initFlowers, draw: drawFlowers, bgGradient: ["#E65100", "#FFB74D"], title: "Ganpati Bappa Morya!", emoji: "🐘" },
  "Gandhi Jayanti": { init: initPeace, draw: drawPeace, bgGradient: ["#37474F", "#78909C"], title: "Gandhi Jayanti", emoji: "🕊️" },
  "Dussehra": { init: initFire, draw: drawFire, bgGradient: ["#BF360C", "#FF6D00"], title: "Happy Dussehra!", emoji: "🏹" },
  "Halloween": { init: initHalloween, draw: drawHalloween, bgGradient: ["#1A1A2E", "#4A148C"], title: "Happy Halloween! 👻", emoji: "🎃" },
  "Diwali": { init: initDiwali, draw: drawDiwali, bgGradient: ["#1A0A2E", "#2E1065"], title: "Happy Diwali!", emoji: "🪔" },
  "Veterans Day": { init: initPatriot, draw: drawPatriot, bgGradient: ["#1B5E20", "#37474F"], title: "Veterans Day", emoji: "🎖️" },
  "Guru Nanak Jayanti": { init: initGoldenLight, draw: drawGoldenLight, bgGradient: ["#E65100", "#FF8F00"], title: "Guru Nanak Dev Ji's Gurpurab!", emoji: "🙏" },
  "Thanksgiving": { init: initAutumnLeaves, draw: drawAutumnLeaves, bgGradient: ["#BF360C", "#FF8F00"], title: "Happy Thanksgiving!", emoji: "🦃" },
  "Christmas": { init: initChristmas, draw: drawChristmas, bgGradient: ["#1B5E20", "#B71C1C"], title: "Merry Christmas!", emoji: "🎄" },
  "New Year's Eve": { init: initNewYear, draw: drawNewYear, bgGradient: ["#311B92", "#1A237E"], title: "Happy New Year's Eve!", emoji: "🎉" },
};

const FestivalAnimation = React.memo(({ festivalName, onClose }: FestivalAnimationProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const particlesRef = useRef<any[]>([]);

  const config = FESTIVAL_CONFIGS[festivalName];

  const handleClose = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    if (!config) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      const cw = parent.clientWidth;
      const ch = parent.clientHeight;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    const gw = () => canvas.clientWidth;
    const gh = () => canvas.clientHeight;

    particlesRef.current = config.init(gw(), gh());

    let frame = 0;
    const animate = () => {
      const cw = gw(); const ch = gh();
      ctx.clearRect(0, 0, cw, ch);
      frame++;
      config.draw(ctx, cw, ch, frame, particlesRef.current);
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [config]);

  if (!config) return null;

  return (
    <div className="absolute inset-0 z-20 animate-festival-overlay-in overflow-hidden">
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${config.bgGradient[0]}, ${config.bgGradient[1]})` }} />
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-5xl lg:text-7xl mb-3 drop-shadow-lg animate-float-up">{config.emoji}</span>
        <h2 className="font-display text-2xl lg:text-4xl xl:text-5xl font-bold tracking-tight drop-shadow-lg text-center px-4 animate-fade-in-up" style={{ color: "rgba(255,255,255,0.95)" }}>
          {config.title}
        </h2>
      </div>
      <button onClick={handleClose} className="absolute top-3 right-3 z-30 rounded-full p-2 transition-all duration-200 hover:scale-110 active:scale-95"
        style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.9)" }} aria-label="Close animation">
        <X className="h-5 w-5" />
      </button>
    </div>
  );
});

FestivalAnimation.displayName = "FestivalAnimation";
export default FestivalAnimation;
