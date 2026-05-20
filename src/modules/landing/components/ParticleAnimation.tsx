import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
  age: number;
  gold: boolean;
  twinkle: boolean;
  twinkleSpeed: number;
  twinklePhase: number;
}

interface ParticleAnimationProps {
  count?: number;
}

/**
 * Animated particle background for HeroSection using Canvas API
 * Matches the original HTML implementation with connection lines and mouse interaction
 */
export default function ParticleAnimation({ count = 100 }: ParticleAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = width;
    let H = height;

    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };

    const createParticle = (x?: number, y?: number): Particle => {
      const gold = Math.random() > 0.5;
      const big = Math.random() > 0.88;
      return {
        x: x ?? Math.random() * W,
        y: y ?? Math.random() * H,
        r: big ? (Math.random() * 2.5 + 1.4) : (Math.random() * 1.2 + 0.3),
        vx: (Math.random() - 0.5) * 0.3,
        vy: -(Math.random() * 0.45 + 0.06),
        alpha: gold ? (Math.random() * 0.65 + 0.15) : (Math.random() * 0.3 + 0.05),
        life: Math.random() * 260 + 100,
        age: 0,
        gold,
        twinkle: Math.random() > 0.7,
        twinkleSpeed: Math.random() * 0.04 + 0.02,
        twinklePhase: Math.random() * Math.PI * 2,
      };
    };

    const init = () => {
      resize();
      particlesRef.current = Array.from({ length: count }, () => {
        const p = createParticle();
        p.age = Math.floor(Math.random() * p.life);
        return p;
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      // Connection lines
      for (let i = 0; i < particlesRef.current.length; i++) {
        for (let j = i + 1; j < particlesRef.current.length; j++) {
          const a = particlesRef.current[i];
          const b = particlesRef.current[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 110) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(201,162,39,${0.08 * (1 - d / 110)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Draw particles
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.age++;

        // Mouse interaction
        const mdx = p.x - mouseRef.current.x;
        const mdy = p.y - mouseRef.current.y;
        const md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 120) {
          p.x += mdx * 0.01;
          p.y += mdy * 0.01;
        }

        // Fade based on life
        const lifeRatio = 1 - p.age / p.life;
        const alpha = p.alpha * lifeRatio;

        // Twinkle effect
        let finalAlpha = alpha;
        if (p.twinkle) {
          p.twinklePhase += p.twinkleSpeed;
          finalAlpha = alpha * (0.5 + 0.5 * Math.sin(p.twinklePhase));
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(201,162,39,${finalAlpha})`
          : `rgba(180,200,255,${finalAlpha * 0.55})`;
        ctx.fill();

        // Reset particle if expired
        if (p.age >= p.life || p.y < -20 || p.x < -20 || p.x > W + 20) {
          Object.assign(p, createParticle());
        }
      });

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    const handleResize = () => resize();
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };
    const handleMouseLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };

    init();
    draw();

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [count]);

  if (Platform.OS !== 'web') {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      style={styles.canvas}
    />
  );
}

const styles = StyleSheet.create({
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    zIndex: 0,
  },
});
