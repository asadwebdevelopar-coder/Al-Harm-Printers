import { useEffect, useRef, useState } from 'react';

interface LogoIntroProps {
  onFinish: () => void;
}

export function LogoIntro({ onFinish }: LogoIntroProps) {
  const [fading, setFading] = useState(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const skipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 3600);
    const endTimer = window.setTimeout(() => onFinishRef.current(), 4200);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(endTimer);
      if (skipTimerRef.current !== null) {
        window.clearTimeout(skipTimerRef.current);
      }
    };
  }, []);

  const handleSkip = () => {
    setFading(true);
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
    }
    skipTimerRef.current = window.setTimeout(() => onFinishRef.current(), 320);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #ffffff 0%, #e8ecf1 42%, #c9cfd8 100%)',
      }}
      aria-label="Al Harm Printers intro animation"
    >
      {/* Center 3D swirl stage */}
      <div className="relative flex flex-col items-center justify-center">
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center intro-perspective">
          {/* Colorful 3D swirling sphere ribbons */}
          <svg
            viewBox="0 0 260 260"
            className="absolute inset-0 w-full h-full intro-swirl-outer pointer-events-none"
            aria-hidden="true"
          >
            <g fill="none" strokeLinecap="round">
              <path
                d="M42,158 C24,95 68,36 132,34 C190,32 232,78 228,136"
                stroke="#0ea5e9"
                strokeWidth="7"
              />
              <path
                d="M52,186 C86,226 160,236 204,196 C238,166 238,108 206,70"
                stroke="#2563eb"
                strokeWidth="6.5"
              />
              <path
                d="M28,118 C48,60 112,38 172,62 C214,78 232,126 218,170"
                stroke="#f59e0b"
                strokeWidth="5.5"
              />
              <path
                d="M44,132 C62,194 128,224 188,200"
                stroke="#ec4899"
                strokeWidth="6"
              />
            </g>
          </svg>

          <svg
            viewBox="0 0 260 260"
            className="absolute inset-0 w-full h-full intro-swirl-inner pointer-events-none"
            aria-hidden="true"
          >
            <g fill="none" strokeLinecap="round">
              <path
                d="M66,76 C108,34 176,42 204,92 C226,134 210,188 164,208"
                stroke="#38bdf8"
                strokeWidth="6"
              />
              <path
                d="M54,148 C46,192 88,222 140,218 C184,214 216,184 220,142"
                stroke="#f97316"
                strokeWidth="5"
              />
              <path
                d="M72,190 C36,150 40,90 86,58 C126,30 182,42 208,82"
                stroke="#1d4ed8"
                strokeWidth="5"
              />
              <path
                d="M84,96 C126,56 196,74 206,134"
                stroke="#facc15"
                strokeWidth="4.5"
              />
            </g>
          </svg>

          {/* Horizontal cyan floor glow burst during wrap */}
          <div className="absolute bottom-6 w-48 h-2 rounded-full bg-cyan-400/70 blur-sm intro-horizon-glow" />

          {/* Center pink/white optical lens flare flash */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none intro-flare">
            <div className="w-[140vw] max-w-[900px] h-[3px] bg-gradient-to-r from-transparent via-pink-300 to-transparent blur-[1.5px]" />
            <div className="absolute w-36 h-36 rounded-full bg-radial from-white via-pink-200/70 to-transparent blur-md" />
          </div>

          {/* Crisp expanding concentric shockwave rings */}
          <div className="absolute w-40 h-40 rounded-full border border-pink-400/40 pointer-events-none intro-ring" />

          {/* Main Al Harm Printers Logo Mark Reveal */}
          <div className="relative z-10 flex items-center justify-center intro-logo-pop">
            <div className="relative">
              {/* Outer subtle circular swirl halo around settled logo */}
              <svg
                viewBox="0 0 180 180"
                className="w-40 h-40 sm:w-48 sm:h-48 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none intro-swoosh-settle"
                aria-hidden="true"
              >
                <g fill="none" strokeLinecap="round">
                  <path
                    d="M36,118 C48,154 96,170 132,148 C158,132 164,96 146,66"
                    stroke="#0ea5e9"
                    strokeWidth="6"
                  />
                  <path
                    d="M44,126 C64,154 106,160 134,136"
                    stroke="#ec4899"
                    strokeWidth="5"
                  />
                  <path
                    d="M148,74 C156,104 142,138 112,150"
                    stroke="#f97316"
                    strokeWidth="4.5"
                  />
                  <path
                    d="M28,104 C26,64 60,30 102,30"
                    stroke="#2563eb"
                    strokeWidth="3.5"
                    opacity="0.7"
                  />
                </g>
              </svg>

              <svg
                viewBox="0 0 80 80"
                className="relative w-28 h-28 sm:w-32 sm:h-32 drop-shadow-[0_12px_24px_rgba(14,91,216,0.28)]"
                aria-hidden="true"
              >
                <g transform="translate(40,40) rotate(45)">
                  <polygon points="0,0 -26,-26 0,-26" fill="#2563eb" />
                  <polygon points="0,0 0,-26 26,-26" fill="#1e3a8a" />
                  <polygon points="0,0 26,-26 26,0" fill="#ec4899" />
                  <polygon points="0,0 26,0 26,26" fill="#f97316" />
                  <polygon points="0,0 26,26 0,26" fill="#facc15" />
                  <polygon points="0,0 0,26 -26,26" fill="#0284c7" />
                  <polygon points="0,0 -26,26 -26,0" fill="#0ea5e9" />
                  <polygon points="0,0 -26,0 -26,-26" fill="#60a5fa" />
                  <polygon points="0,-26 6,0 0,26 -6,0" fill="#ffffff" opacity="0.22" />
                  <polygon points="-26,0 0,-6 26,0 0,6" fill="#ffffff" opacity="0.22" />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Brand Name + Tagline reveal */}
        <div className="mt-2 text-center intro-text-reveal">
          <h1 className="font-display font-extrabold text-[30px] sm:text-[38px] tracking-tight text-[#0a2351] leading-none">
            Al Harm <span className="text-[#0e5bd8]">Printers</span>
          </h1>
          <p className="mt-2 text-[12px] sm:text-[13.5px] font-semibold uppercase tracking-[0.22em] text-slate-600">
            Your Trusted Printing Partner
          </p>
        </div>

        {/* Soft floating floor shadow */}
        <div className="mt-5 w-40 sm:w-48 h-3 rounded-full bg-slate-900/20 blur-md intro-shadow-pulse" />
      </div>

      {/* Subtle Skip button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-6 right-6 text-[13px] font-semibold text-slate-600 hover:text-[#0a2351] bg-white/75 hover:bg-white border border-slate-300/80 px-4 py-1.5 rounded-full cursor-pointer transition-colors shadow-xs"
      >
        Skip Intro
      </button>
    </div>
  );
}
