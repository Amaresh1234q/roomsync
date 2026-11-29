import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { Play, ArrowRight } from 'lucide-react';

interface JatayuIntroProps {
  onComplete: () => void;
  onTransitionStart?: () => void;
  forceShow?: boolean;
}

export const JatayuIntro: React.FC<JatayuIntroProps> = ({
  onComplete,
  onTransitionStart,
  forceShow = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleCharsRef = useRef<HTMLSpanElement[]>([]);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);

  const [, setIsPlaying] = useState(false);
  const [hasStartedTransition, setHasStartedTransition] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const handleFinish = useCallback(() => {
    sessionStorage.setItem('roomsync_intro_seen', 'true');
    onComplete();
  }, [onComplete]);

  // Optical depth push-through & cream light veil cross-dissolve into Auth screen
  const startCinematicTransition = useCallback(() => {
    if (hasStartedTransition) return;
    setHasStartedTransition(true);
    onTransitionStart?.();

    const container = containerRef.current;
    const video = videoRef.current;
    const titleChars = titleCharsRef.current;
    const tagline = taglineRef.current;
    const cta = ctaRef.current;
    const header = headerRef.current;
    const bloom = bloomRef.current;

    if (!container) {
      handleFinish();
      return;
    }

    const tl = gsap.timeline({
      onComplete: handleFinish,
    });

    // 1. Fade out header & controls subtly
    if (header) {
      tl.to(header, { opacity: 0, y: -8, duration: 0.45, ease: 'power2.out' }, 0);
    }

    if (cta) {
      tl.to(cta, { opacity: 0, scale: 0.85, duration: 0.4, ease: 'power2.in' }, 0);
    }

    // 2. Smooth depth camera push-through on the final frame of the video
    if (video) {
      tl.to(
        video,
        {
          scale: 1.1,
          filter: 'blur(10px) brightness(1.12)',
          opacity: 0,
          duration: 1.15,
          ease: 'power3.inOut',
        },
        0
      );
    }

    // 3. Tagline lifts softly
    if (tagline) {
      tl.to(
        tagline,
        {
          opacity: 0,
          y: -14,
          duration: 0.55,
          ease: 'power2.inOut',
        },
        0.05
      );
    }

    // 4. Condensed Antonio letters bloom softly in cream and dissolve upward cleanly
    if (titleChars && titleChars.length > 0) {
      tl.to(
        titleChars,
        {
          color: '#faf6ed',
          y: -18,
          scale: 1.04,
          opacity: 0,
          filter: 'blur(8px)',
          stagger: {
            each: 0.025,
            from: 'center',
          },
          duration: 0.85,
          ease: 'power3.inOut',
        },
        0.1
      );
    }

    // 5. Soft radial moonlight veil expands and dissolves directly revealing Auth below
    if (bloom) {
      tl.fromTo(
        bloom,
        { scale: 0.5, opacity: 0 },
        { scale: 2.4, opacity: 0.24, duration: 0.55, ease: 'power2.out' },
        0.15
      ).to(
        bloom,
        { opacity: 0, duration: 0.65, ease: 'power2.inOut' },
        0.65
      );
    }

    // 6. Cross-dissolve entire intro veil synchronously so Auth rises seamlessly with zero black gap
    tl.to(
      container,
      {
        opacity: 0,
        duration: 0.8,
        ease: 'power2.inOut',
      },
      0.5
    );
  }, [hasStartedTransition, handleFinish, onTransitionStart]);

  // Setup video and drifting cream dust motes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const seen = sessionStorage.getItem('roomsync_intro_seen');
    if (seen === 'true' && !forceShow) {
      onComplete();
      return;
    }

    let isMounted = true;
    const canvas = canvasRef.current;
    let animId: number;
    let resizeHandler: (() => void) | null = null;

    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const resizeCanvas = () => {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        };
        resizeHandler = resizeCanvas;
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        interface Particle {
          x: number;
          y: number;
          size: number;
          speedX: number;
          speedY: number;
          alpha: number;
          maxAlpha: number;
          fadeSpeed: number;
        }

        const particles: Particle[] = [];
        for (let i = 0; i < 42; i++) {
          particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 1.8 + 0.6,
            speedX: (Math.random() - 0.5) * 0.45,
            speedY: -(Math.random() * 0.55 + 0.15),
            alpha: Math.random() * 0.45,
            maxAlpha: Math.random() * 0.45 + 0.2,
            fadeSpeed: Math.random() * 0.006 + 0.002,
          });
        }

        const renderParticles = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.speedX;
            p.y += p.speedY;
            p.alpha += p.fadeSpeed;

            if (p.alpha > p.maxAlpha || p.alpha < 0.04) {
              p.fadeSpeed = -p.fadeSpeed;
            }

            if (p.y < -10) {
              p.y = canvas.height + 10;
              p.x = Math.random() * canvas.width;
            }
            if (p.x < -10) p.x = canvas.width + 10;
            if (p.x > canvas.width + 10) p.x = -10;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(245, 239, 226, ${Math.max(0, p.alpha)})`;
            ctx.shadowBlur = 6;
            ctx.shadowColor = 'rgba(245, 239, 226, 0.55)';
            ctx.fill();
          }
          animId = requestAnimationFrame(renderParticles);
        };
        renderParticles();
      }
    }

    video.muted = true;
    video.playsInline = true;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (isMounted) {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          }
        })
        .catch(() => {
          if (isMounted) {
            setAutoplayBlocked(true);
          }
        });
    }

    // Editorial entrance animation
    const titleChars = titleCharsRef.current;
    const tagline = taglineRef.current;
    const cta = ctaRef.current;

    if (titleChars && titleChars.length > 0) {
      gsap.fromTo(
        titleChars,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          stagger: 0.04,
          ease: 'power3.out',
          delay: 0.25,
        }
      );
    }

    if (tagline) {
      gsap.fromTo(
        tagline,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out', delay: 0.65 }
      );
    }

    if (cta) {
      gsap.fromTo(
        cta,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out', delay: 0.95 }
      );
    }

    return () => {
      isMounted = false;
      if (animId) cancelAnimationFrame(animId);
      if (resizeHandler) window.removeEventListener('resize', resizeHandler);
    };
  }, [forceShow, onComplete]);

  // Preserve full video playback through to the very final frame
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    const remaining = video.duration - video.currentTime;
    if (remaining <= 0.05 && !hasStartedTransition) {
      startCinematicTransition();
    }
  };

  const handleManualStart = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video
        .play()
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => {
          startCinematicTransition();
        });
    }
  };

  const titleText = 'ROOMSYNC.';

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black select-none"
    >
      {/* Background Video (Full native ending preserved) */}
      <video
        ref={videoRef}
        src="/videos/jatayu-intro.mp4"
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none will-change-transform"
        autoPlay
        muted
        playsInline
        onTimeUpdate={handleTimeUpdate}
        onEnded={startCinematicTransition}
        onError={handleFinish}
      />

      {/* Nocturnal Vignette */}
      <div
        className="absolute inset-0 z-1 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.84) 100%)',
        }}
      />

      {/* Subtle Cream Dust Particles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-2 pointer-events-none"
      />

      {/* Top Editorial Header (Fernhollow Layout) */}
      <header
        ref={headerRef}
        className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-5 pt-5 sm:px-11 sm:pt-7 pointer-events-auto"
      >
        <span className="text-[20px] sm:text-[24px] font-medium tracking-[-0.02em] text-[#f5efe2]">
          RoomSync
        </span>

        <button
          type="button"
          onClick={startCinematicTransition}
          disabled={hasStartedTransition}
          className="inline-flex items-center h-9 sm:h-10 px-5 rounded-full bg-[#f5efe2] text-[#151510] text-xs font-medium uppercase tracking-[0.14em] hover:bg-white hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
        >
          Skip Intro
        </button>
      </header>

      {/* Center Fernhollow-Inspired Typography Content */}
      <div className="relative z-10 text-center px-5 max-w-5xl mx-auto flex flex-col items-center -translate-y-[4%]">
        <h1
          className="font-display font-normal text-[64px] sm:text-[108px] md:text-[138px] leading-[0.92] tracking-[-0.012em] text-[#f5efe2] uppercase"
        >
          {titleText.split('').map((char, index) => (
            <span
              key={index}
              ref={(el) => {
                if (el) titleCharsRef.current[index] = el;
              }}
              className="inline-block will-change-transform"
            >
              {char}
            </span>
          ))}
        </h1>

        <p
          ref={taglineRef}
          className="mt-7 sm:mt-10 text-[16px] sm:text-[19px] text-[#f5efe2]/85 font-sans font-normal leading-[1.35] max-w-md text-center"
        >
          Find your people.
          <br />
          Share your space. Live better.
        </p>

        {/* Fernhollow Circular Enter CTA or Play Fallback */}
        {autoplayBlocked ? (
          <button
            type="button"
            onClick={handleManualStart}
            className="mt-8 h-12 px-7 rounded-full bg-[#f5efe2] text-[#151510] text-sm font-medium inline-flex items-center gap-2 hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Enter RoomSync</span>
          </button>
        ) : (
          <button
            ref={ctaRef}
            type="button"
            onClick={startCinematicTransition}
            disabled={hasStartedTransition}
            aria-label="Enter RoomSync"
            className="mt-8 w-14 h-14 rounded-full border-[1.5px] border-[#f5efe2] text-[#f5efe2] grid place-items-center hover:bg-[#f5efe2] hover:text-[#151510] transition-colors duration-300 cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Subtle Optical Bloom Veil (Used during end-of-video cross-dissolve) */}
      <div
        ref={bloomRef}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full pointer-events-none z-30 opacity-0"
        style={{
          background:
            'radial-gradient(circle, rgba(245, 239, 226, 0.5) 0%, rgba(245, 239, 226, 0.12) 45%, transparent 72%)',
          filter: 'blur(40px)',
        }}
      />
    </div>
  );
};
