import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface HeroVideoBackdropProps {
  posterSrc: string;
}

/**
 * Renders an atmospheric HTML5 <video> layer backed by a procedurally generated
 * ember-flare and studio rim-light MediaStream, paired with our generated editorial
 * hero photography so visual fidelity is guaranteed with zero broken external streams.
 */
export function HeroVideoBackdrop({ posterSrc }: HeroVideoBackdropProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    if (mq.matches) {
      setIsPlaying(false);
    }

    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface EmberParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      alpha: number;
      phase: number;
    }

    const particles: EmberParticle[] = Array.from({ length: 34 }, (_, idx) => ({
      x: ((idx * 137) % 960),
      y: ((idx * 89) % 540),
      vx: 0.14 + (idx % 5) * 0.05,
      vy: -0.22 - (idx % 4) * 0.08,
      radius: 1.2 + (idx % 3) * 0.9,
      alpha: 0.25 + (idx % 5) * 0.1,
      phase: idx * 0.7,
    }));

    let rafId = 0;
    let time = 0;

    const drawFrame = () => {
      time += 0.016;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Warm sweeping studio light shaft
      const sweepX = canvas.width * (0.35 + Math.sin(time * 0.28) * 0.12);
      const beam = ctx.createRadialGradient(
        sweepX,
        canvas.height * 0.42,
        24,
        sweepX,
        canvas.height * 0.42,
        420,
      );
      beam.addColorStop(0, 'rgba(214, 128, 48, 0.26)');
      beam.addColorStop(0.55, 'rgba(184, 93, 25, 0.09)');
      beam.addColorStop(1, 'rgba(20, 20, 19, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle rising forge flare motes
      for (const p of particles) {
        p.x += p.vx + Math.sin(time + p.phase) * 0.18;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = canvas.height + 12;
          p.x = (p.x + 190) % canvas.width;
        }
        if (p.x > canvas.width + 12) p.x = -12;

        const pulse = 0.65 + 0.35 * Math.sin(time * 2.1 + p.phase);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4);
        grad.addColorStop(0, `rgba(255, 214, 153, ${p.alpha * pulse})`);
        grad.addColorStop(1, 'rgba(184, 93, 25, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    drawFrame();

    const videoEl = videoRef.current;
    const captureFn = (canvas as HTMLCanvasElement & {
      captureStream?: (fps?: number) => MediaStream;
    }).captureStream;

    if (videoEl && typeof captureFn === 'function') {
      try {
        const stream = captureFn.call(canvas, 24);
        videoEl.srcObject = stream;
        if (!mq.matches) {
          videoEl.play().catch(() => {
            // Autoplay blocked fallback silently retains poster
          });
        }
      } catch {
        // Fallback safely to poster image
      }
    }

    let timer = 0;
    const loop = () => {
      if (isPlaying && !mq.matches) {
        drawFrame();
        timer = window.setTimeout(() => {
          rafId = requestAnimationFrame(loop);
        }, 42);
      }
    };

    if (isPlaying && !mq.matches) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
      if (videoEl && videoEl.srcObject instanceof MediaStream) {
        videoEl.srcObject.getTracks().forEach((t) => t.stop());
        videoEl.srcObject = null;
      }
    };
  }, [isPlaying]);

  const togglePlayback = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (videoRef.current) {
      if (next) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#141413]">
      <img
        src={posterSrc}
        alt="Flint To Flare studio collection featuring gold signet ring, fluted brass vessel, and carbon pickleball paddle"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center scale-[1.01]"
      />
      <video
        ref={videoRef}
        muted
        playsInline
        loop
        autoPlay={!prefersReducedMotion}
        poster={posterSrc}
        aria-label="Ambient studio forge light film"
        className="absolute inset-0 w-full h-full object-cover mix-blend-screen opacity-80 pointer-events-none"
      />
      {/* Measured contrast scrim for 4.5:1+ text legibility */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#141413]/88 via-[#141413]/58 to-[#141413]/25"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#141413]/75 via-transparent to-[#141413]/30"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? 'Pause ambient hero video' : 'Play ambient hero video'}
        className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white/90 bg-black/55 hover:bg-black/80 border border-white/15 transition-colors cursor-pointer"
      >
        {isPlaying ? (
          <>
            <Pause className="w-3.5 h-3.5" />
            <span>Pause Film</span>
          </>
        ) : (
          <>
            <Play className="w-3.5 h-3.5" />
            <span>Play Film</span>
          </>
        )}
      </button>
    </div>
  );
}
