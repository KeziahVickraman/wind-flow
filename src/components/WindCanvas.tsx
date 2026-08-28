import React, { useEffect, useRef } from 'react';
import { getWindIntensityInfo } from '../utils/wind';

interface WindCanvasProps {
  windSpeed: number; // in km/h
  windDirection: number; // 0-360 deg (0 = from North)
  gustSpeed?: number;
  className?: string;
  interactive?: boolean;
}

interface Particle {
  x: number;
  y: number;
  speedMult: number;
  lengthMult: number;
  width: number;
  alpha: number;
  maxAlpha: number;
  life: number;
  maxLife: number;
  fadeSpeed: number;
}

export const WindCanvas: React.FC<WindCanvasProps> = ({
  windSpeed,
  windDirection,
  gustSpeed,
  className = '',
  interactive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mousePosRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  // Keep latest props in refs for smooth continuous animation without thrashing
  const windSpeedRef = useRef(windSpeed);
  const windDirectionRef = useRef(windDirection);
  const gustSpeedRef = useRef(gustSpeed);

  useEffect(() => {
    windSpeedRef.current = windSpeed;
    windDirectionRef.current = windDirection;
    gustSpeedRef.current = gustSpeed;
  }, [windSpeed, windDirection, gustSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = (canvas.width = container.clientWidth);
    let height = (canvas.height = container.clientHeight);

    const updateCanvasSize = () => {
      if (!container || !canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;

      if (newWidth === 0 || newHeight === 0) return;

      width = newWidth;
      height = newHeight;
      canvas.width = newWidth * dpr;
      canvas.height = newHeight * dpr;
      canvas.style.width = `${newWidth}px`;
      canvas.style.height = `${newHeight}px`;

      ctx.scale(dpr, dpr);
    };

    updateCanvasSize();

    const resizeObserver = new ResizeObserver(() => {
      updateCanvasSize();
    });
    resizeObserver.observe(container);

    // Helper to spawn a new particle
    const createParticle = (spawnRandom = false): Particle => {
      const maxLife = Math.floor(60 + Math.random() * 120);
      const maxAlpha = 0.25 + Math.random() * 0.55;
      return {
        x: spawnRandom ? Math.random() * width : Math.random() * width,
        y: spawnRandom ? Math.random() * height : Math.random() * height,
        speedMult: 0.7 + Math.random() * 0.6,
        lengthMult: 0.6 + Math.random() * 0.8,
        width: 1 + Math.random() * 1.5,
        alpha: spawnRandom ? Math.random() * maxAlpha : 0.01,
        maxAlpha,
        life: spawnRandom ? Math.floor(Math.random() * maxLife) : 0,
        maxLife,
        fadeSpeed: 0.015 + Math.random() * 0.02,
      };
    };

    // Calculate target particle count based on speed and canvas area
    const getTargetCount = (spd: number, w: number, h: number) => {
      const area = w * h;
      const densityFactor = Math.min(area / (1200 * 800), 2.2);
      const base = 120;
      const scaled = base + Math.min(spd, 100) * 8.5;
      return Math.floor(Math.max(100, Math.min(scaled * densityFactor, 1400)));
    };

    // Initialize particles
    const initialTarget = getTargetCount(windSpeedRef.current, width, height);
    particlesRef.current = Array.from({ length: initialTarget }, () => createParticle(true));

    let lastTime = performance.now();

    const render = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const currentSpeed = windSpeedRef.current;
      const currentDir = windDirectionRef.current;
      const intensity = getWindIntensityInfo(currentSpeed);

      // Desired particle count adjustment
      const targetCount = getTargetCount(currentSpeed, width, height);
      const particles = particlesRef.current;

      if (particles.length < targetCount) {
        const diff = Math.min(10, targetCount - particles.length);
        for (let i = 0; i < diff; i++) {
          particles.push(createParticle(true));
        }
      } else if (particles.length > targetCount) {
        particles.splice(targetCount);
      }

      // Wind angle: meteorological wind direction is direction FROM which wind blows
      // Particles travel TO the opposite direction: (direction + 180)
      const toAngleRad = ((currentDir + 180) % 360) * (Math.PI / 180);
      const baseSpeedMagnitude = Math.max(0.6, (currentSpeed / 8) * 1.8 + 0.4);

      // Base vector
      const vxBase = Math.sin(toAngleRad) * baseSpeedMagnitude;
      const vyBase = -Math.cos(toAngleRad) * baseSpeedMagnitude;

      // Clear frame with deep geometric background fade for flowing streak trails
      ctx.fillStyle = 'rgba(2, 6, 23, 0.22)';
      ctx.fillRect(0, 0, width, height);

      const mouse = mousePosRef.current;

      ctx.lineCap = 'round';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Velocity for this particle
        let vx = vxBase * p.speedMult;
        let vy = vyBase * p.speedMult;

        // Interactive mouse disturbance
        if (interactive && mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          const maxDist = 140;
          if (distSq < maxDist * maxDist && distSq > 4) {
            const dist = Math.sqrt(distSq);
            const force = ((maxDist - dist) / maxDist) * 3.5;
            vx += (dx / dist) * force;
            vy += (dy / dist) * force;
          }
        }

        // Streak length scaled with velocity
        const speedNorm = Math.sqrt(vx * vx + vy * vy);
        const streakLength = Math.max(6, speedNorm * 5 * p.lengthMult);

        // Previous position for dash line
        const tailX = p.x - (vx / (speedNorm || 1)) * streakLength;
        const tailY = p.y - (vy / (speedNorm || 1)) * streakLength;

        // Particle lifecycle & alpha curve (fade in, peak, fade out)
        p.life++;
        const lifeRatio = p.life / p.maxLife;
        if (lifeRatio < 0.25) {
          p.alpha = Math.min(p.maxAlpha, (lifeRatio / 0.25) * p.maxAlpha);
        } else if (lifeRatio > 0.75) {
          p.alpha = Math.max(0, ((1 - lifeRatio) / 0.25) * p.maxAlpha);
        }

        // Draw streamline
        ctx.beginPath();
        ctx.lineWidth = p.width;

        // Stroke gradient for smooth fading head and glowing tail
        const grad = ctx.createLinearGradient(tailX, tailY, p.x, p.y);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.6, `${intensity.hexColor}${Math.floor(p.alpha * 180).toString(16).padStart(2, '0')}`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${Math.min(1, p.alpha * 1.3)})`);

        ctx.strokeStyle = grad;
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Optional tiny glowing head on faster particles
        if (currentSpeed > 25 && p.alpha > 0.3) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.width * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.8})`;
          ctx.fill();
        }

        // Move particle
        p.x += vx * (dt * 60);
        p.y += vy * (dt * 60);

        // Boundary wrap with safety padding
        const margin = 40;
        let reset = false;

        if (p.x < -margin) {
          p.x = width + margin;
          reset = true;
        } else if (p.x > width + margin) {
          p.x = -margin;
          reset = true;
        }

        if (p.y < -margin) {
          p.y = height + margin;
          reset = true;
        } else if (p.y > height + margin) {
          p.y = -margin;
          reset = true;
        }

        if (p.life >= p.maxLife || reset) {
          // Re-seed particle
          const fresh = createParticle(false);
          particles[i] = {
            ...fresh,
            x: reset ? p.x : Math.random() * width,
            y: reset ? p.y : Math.random() * height,
          };
        }
      }

      animationFrameIdRef.current = requestAnimationFrame(render);
    };

    // First background fill
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    animationFrameIdRef.current = requestAnimationFrame(render);

    // Mouse events
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mousePosRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const handleMouseLeave = () => {
      mousePosRef.current.active = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        mousePosRef.current = {
          x: e.touches[0].clientX - rect.left,
          y: e.touches[0].clientY - rect.top,
          active: true,
        };
      }
    };

    const handleTouchEnd = () => {
      mousePosRef.current.active = false;
    };

    if (interactive) {
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('mouseleave', handleMouseLeave);
      canvas.addEventListener('touchmove', handleTouchMove, { passive: true });
      canvas.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      resizeObserver.disconnect();
      if (interactive) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('touchend', handleTouchEnd);
      }
    };
  }, [interactive]);

  return (
    <div ref={containerRef} className={`relative w-full h-full overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        id="wind-particle-canvas"
        className="absolute inset-0 w-full h-full block cursor-crosshair"
      />
    </div>
  );
};
