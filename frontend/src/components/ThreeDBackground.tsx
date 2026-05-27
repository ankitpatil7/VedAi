'use client';

import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  px: number;
  py: number;
  color: string;
}

interface LightBeam {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  opacity: number;
  width: number;
}

export function ThreeDBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle settings
    const numParticles = 90; // Increased density
    const particles: Particle[] = [];
    const perspective = 300;
    
    // Rotation angles
    let angleX = 0.001;
    let angleY = 0.0015;

    // Generate random 3D particles with velocity vectors and neon colors
    for (let i = 0; i < numParticles; i++) {
      const radius = 260;
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = radius * (0.2 + 0.8 * Math.random());

      // Alternate colors between cyan and purple
      const color = Math.random() > 0.5 
        ? 'rgba(0, 240, 255, ' // Cyan base
        : 'rgba(168, 85, 247, '; // Purple base

      particles.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        vx: (Math.random() - 0.5) * 0.8, // Dynamic floating speed X
        vy: (Math.random() - 0.5) * 0.8, // Dynamic floating speed Y
        vz: (Math.random() - 0.5) * 0.8, // Dynamic floating speed Z
        px: 0,
        py: 0,
        color,
      });
    }

    // Cyberpunk zipping light beams (shooting energy lines)
    const numBeams = 5;
    const beams: LightBeam[] = [];
    for (let i = 0; i < numBeams; i++) {
      beams.push({
        x: Math.random() * width,
        y: -Math.random() * height,
        length: 80 + Math.random() * 120,
        speed: 6 + Math.random() * 8,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.1, // around 45 degrees
        opacity: 0.15 + Math.random() * 0.25,
        width: 1 + Math.random() * 2,
      });
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      mouseRef.current.targetY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    // Render loop
    const render = () => {
      // Clear with high opacity to leave trailing paths for cyber energy zips
      ctx.fillStyle = 'rgba(8, 8, 12, 0.25)';
      ctx.fillRect(0, 0, width, height);

      // Smooth mouse rotation
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      const radX = angleX + mouseRef.current.y * 0.008;
      const radY = angleY + mouseRef.current.x * 0.008;

      const cosX = Math.cos(radX);
      const sinX = Math.sin(radX);
      const cosY = Math.cos(radY);
      const sinY = Math.sin(radY);

      // Update and Draw Light Beams (Shooting stars)
      beams.forEach((b) => {
        // Move beam
        b.x += b.speed * Math.cos(b.angle);
        b.y += b.speed * Math.sin(b.angle);

        // Reset if offscreen
        if (b.y > height + 200 || b.x > width + 200) {
          b.x = Math.random() * width * 0.8;
          b.y = -150;
          b.speed = 6 + Math.random() * 8;
        }

        // Render laser beam line
        const targetX = b.x + b.length * Math.cos(b.angle);
        const targetY = b.y + b.length * Math.sin(b.angle);

        const beamGrad = ctx.createLinearGradient(b.x, b.y, targetX, targetY);
        // Cyan glow fading out
        beamGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
        beamGrad.addColorStop(0.8, `rgba(0, 240, 255, ${b.opacity})`);
        beamGrad.addColorStop(1, '#ffffff');

        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(targetX, targetY);
        ctx.lineWidth = b.width;
        ctx.strokeStyle = beamGrad;
        ctx.shadowColor = 'rgba(0, 240, 255, 0.8)';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      });

      // Update, rotate, project particles
      particles.forEach((p) => {
        // Update position using its independent velocity vectors (makes it float dynamically)
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        // Bounce back if drifting too far from coordinates system center
        const boundary = 250;
        if (Math.abs(p.x) > boundary) p.vx *= -1;
        if (Math.abs(p.y) > boundary) p.vy *= -1;
        if (Math.abs(p.z) > boundary) p.vz *= -1;

        // Apply rotation matrices
        let x1 = p.x * cosY - p.z * sinY;
        let z1 = p.z * cosY + p.x * sinY;

        let y2 = p.y * cosX - z1 * sinX;
        let z2 = z1 * cosX + p.y * sinX;

        // Store back
        p.x = x1;
        p.y = y2;
        p.z = z2;

        const distanceZ = z2 + 350;

        if (distanceZ > 0) {
          const scale = perspective / distanceZ;
          p.px = x1 * scale + width / 2;
          p.py = y2 * scale + height / 2;

          const depthAlpha = Math.max(0.1, Math.min(1, 1 - distanceZ / 700));
          const size = Math.max(0.6, scale * 1.6);

          // Glowing nodes
          ctx.beginPath();
          ctx.arc(p.px, p.py, size, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${depthAlpha * 0.85})`;
          ctx.fill();

          if (depthAlpha > 0.45) {
            ctx.beginPath();
            ctx.arc(p.px, p.py, size * 0.45, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${depthAlpha * 0.95})`;
            ctx.fill();
          }
        }
      });

      // Draw connection lines between nearby particles
      ctx.lineWidth = 0.55;
      for (let i = 0; i < numParticles; i++) {
        const p1 = particles[i];
        if (p1.z + 350 <= 0) continue;

        for (let j = i + 1; j < numParticles; j++) {
          const p2 = particles[j];
          if (p2.z + 350 <= 0) continue;

          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dz = p1.z - p2.z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < 90) {
            const avgZ = (p1.z + p2.z) / 2 + 350;
            const alpha = Math.max(0, Math.min(0.25, (1 - dist / 90) * (1 - avgZ / 700)));

            if (alpha > 0) {
              ctx.beginPath();
              ctx.moveTo(p1.px, p1.py);
              ctx.lineTo(p2.px, p2.py);
              
              // Draw cyan/purple link lines
              const grad = ctx.createLinearGradient(p1.px, p1.py, p2.px, p2.py);
              const col1 = p1.color.replace('rgba(', '').split(',')[0]; // get red value or check color
              
              if (p1.color.includes('0, 240, 255')) {
                grad.addColorStop(0, `rgba(0, 240, 255, ${alpha})`); // Cyan
                grad.addColorStop(1, `rgba(168, 85, 247, ${alpha})`); // Purple
              } else {
                grad.addColorStop(0, `rgba(168, 85, 247, ${alpha})`); // Purple
                grad.addColorStop(1, `rgba(0, 240, 255, ${alpha})`); // Cyan
              }
              
              ctx.strokeStyle = grad;
              ctx.stroke();
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-50 bg-slate-950"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
