import { useEffect, useRef, useState } from 'react';

interface AdminAccessIntroProps {
  onFinish: () => void;
}

type Stage = 'lock' | 'flip' | 'shield' | 'exit';

export function AdminAccessIntro({ onFinish }: AdminAccessIntroProps) {
  const [stage, setStage] = useState<Stage>('lock');
  const stageRef = useRef<Stage>('lock');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  const finishOnce = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish();
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishOnce();
      return;
    }

    const t1 = window.setTimeout(() => setStage('flip'), 1550);
    const t2 = window.setTimeout(() => setStage('shield'), 2250);
    const t3 = window.setTimeout(() => setStage('exit'), 3950);
    const t4 = window.setTimeout(() => finishOnce(), 4350);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finishOnce();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Continuous canvas: shattered glass shards, electric sparks & digital shield matrix particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      life: number;
      maxLife: number;
      rot: number;
      vrot: number;
      color: string;
      kind: 'shard' | 'spark' | 'bit';
      char: string;
    }

    const particles: Particle[] = [];
    let burstDone = false;

    const spawnBurst = (count: number) => {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 - 14;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 6.4;
        const isSpark = i % 3 === 0;
        particles.push({
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 50,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          size: isSpark ? 2 + Math.random() * 2.5 : 5 + Math.random() * 10,
          life: 0,
          maxLife: 45 + Math.random() * 45,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          color: Math.random() > 0.22 ? '#38e8ff' : '#fb7185',
          kind: isSpark ? 'spark' : 'shard',
          char: '',
        });
      }
    };

    const spawnAmbientBit = () => {
      const cx = canvas.width / 2;
      const spread = Math.min(280, canvas.width * 0.42);
      particles.push({
        x: cx + (Math.random() - 0.5) * spread * 2,
        y: canvas.height / 2 + 120,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -(1.2 + Math.random() * 2.2),
        size: 10 + Math.random() * 4,
        life: 0,
        maxLife: 55 + Math.random() * 35,
        rot: 0,
        vrot: 0,
        color: '#38e8ff',
        kind: 'bit',
        char: Math.random() > 0.5 ? '1' : '0',
      });
    };

    let rafId = 0;
    const draw = () => {
      rafId = window.requestAnimationFrame(draw);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const s = stageRef.current;
      if (s === 'flip' && !burstDone) {
        burstDone = true;
        spawnBurst(56);
      }

      if (s === 'shield' && Math.random() > 0.42) {
        spawnAmbientBit();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        p.life += 1;
        const ratio = p.life / p.maxLife;
        if (ratio >= 1) {
          particles.splice(i, 1);
          continue;
        }
        const alpha = (1 - ratio) * (p.kind === 'bit' ? 0.55 : 0.9);
        ctx.save();
        ctx.globalAlpha = alpha;
        if (p.kind === 'shard') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.65, p.size * 0.55);
          ctx.lineTo(-p.size * 0.55, p.size * 0.25);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'spark') {
          ctx.fillStyle = '#e0f2fe';
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#67e8f9';
          ctx.font = `700 ${p.size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.fillText(p.char, p.x, p.y);
        }
        ctx.restore();
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[70] overflow-hidden bg-[#020612] select-none transition-opacity duration-400 ${
        stage === 'exit' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Security Lock Verification Animation"
    >
      {/* Deep cyber obsidian backdrop with red & cyan ambient blooms */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_68%_55%_at_50%_42%,#052b54_0%,#030e24_48%,#020612_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[46%] bg-[radial-gradient(ellipse_85%_75%_at_50%_100%,rgba(225,29,72,0.28)_0%,rgba(14,165,233,0.12)_42%,transparent_75%)] pointer-events-none" />

      {/* Perspective Glowing Red PCB Circuit Board Floor */}
      <div className="absolute inset-x-0 bottom-[-18%] h-[64%] flex items-center justify-center pointer-events-none overflow-hidden">
        <div className="lock-floor-plane relative w-[640px] h-[640px] sm:w-[920px] sm:h-[920px] flex items-center justify-center">
          <svg
            viewBox="0 0 600 600"
            className="w-full h-full lock-circuit-pulse drop-shadow-[0_0_16px_rgba(244,63,94,0.8)]"
            aria-hidden="true"
          >
            {/* Red PCB circuit traces */}
            <g stroke="#f43f5e" strokeWidth="2.4" fill="none" strokeLinecap="round">
              <path d="M0,120 H160 L200,160 H260" />
              <path d="M0,220 H110 L145,255 H215" />
              <path d="M0,380 H130 L170,340 H225" />
              <path d="M0,480 H180 L230,430 H275" />
              <path d="M600,120 H440 L400,160 H340" />
              <path d="M600,220 H490 L455,255 H385" />
              <path d="M600,380 H470 L430,340 H375" />
              <path d="M600,480 H420 L370,430 H325" />
              <path d="M120,0 V110 L165,155" />
              <path d="M220,0 V85 L250,115 V175" />
              <path d="M380,0 V85 L350,115 V175" />
              <path d="M480,0 V110 L435,155" />
              <path d="M160,600 V490 L215,435" />
              <path d="M260,600 V520 L290,490 V420" />
              <path d="M340,600 V520 L310,490 V420" />
              <path d="M440,600 V490 L385,435" />
            </g>
            {/* Cyan accent micro traces */}
            <g stroke="#22d3ee" strokeWidth="1.6" fill="none" opacity="0.7">
              <path d="M40,295 H195" />
              <path d="M405,295 H560" />
              <path d="M300,30 V165" />
              <path d="M300,435 V570" />
            </g>
            {/* Glowing circuit nodes */}
            <g fill="#fda4af">
              <circle cx="160" cy="120" r="4" />
              <circle cx="200" cy="160" r="3.5" />
              <circle cx="110" cy="220" r="4" />
              <circle cx="170" cy="340" r="3.5" />
              <circle cx="440" cy="120" r="4" />
              <circle cx="400" cy="160" r="3.5" />
              <circle cx="490" cy="220" r="4" />
              <circle cx="430" cy="340" r="3.5" />
              <circle cx="215" cy="435" r="4" />
              <circle cx="385" cy="435" r="4" />
            </g>
            {/* Central glowing emitter ring */}
            <circle
              cx="300"
              cy="300"
              r="112"
              fill="none"
              stroke="#fb7185"
              strokeWidth="4"
              opacity="0.85"
            />
            <circle
              cx="300"
              cy="300"
              r="88"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="5"
              strokeDasharray="36 14 18 14"
              className="lock-spin-slow"
              style={{ transformOrigin: '300px 300px' }}
            />
            <circle
              cx="300"
              cy="300"
              r="62"
              fill="rgba(34,211,238,0.16)"
              stroke="#67e8f9"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </div>

      {/* Particles & shattered crystal shards canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-20" />

      {/* Center 3D Stage */}
      <div className="lock-stage-perspective relative z-10 w-full h-full flex flex-col items-center justify-center p-4">
        <div className="relative w-[290px] h-[330px] sm:w-[340px] sm:h-[380px] flex items-center justify-center">
          {/* STAGE 1 & 2: Crystal Shattering Blue Padlock */}
          {(stage === 'lock' || stage === 'flip') && (
            <div
              className={`relative w-[240px] h-[285px] sm:w-[270px] sm:h-[320px] flex items-center justify-center ${
                stage === 'flip' ? 'lock-flip-out' : 'lock-enter lock-shake'
              }`}
            >
              {/* Shatter flash burst behind padlock */}
              <div className="lock-keyhole-flash absolute w-52 h-52 rounded-full bg-cyan-300/45 blur-2xl pointer-events-none" />
              {stage === 'flip' && (
                <div className="lock-shard-burst absolute w-64 h-64 rounded-full border-2 border-cyan-300/90 shadow-[0_0_55px_rgba(34,211,238,0.9)] pointer-events-none" />
              )}

              <svg
                viewBox="0 0 240 280"
                className="w-full h-full drop-shadow-[0_0_28px_rgba(34,211,238,0.85)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="shackleGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#e0f2fe" />
                    <stop offset="40%" stopColor="#38bdf8" />
                    <stop offset="75%" stopColor="#0f172a" />
                    <stop offset="100%" stopColor="#67e8f9" />
                  </linearGradient>
                  <linearGradient id="glassBodyGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="rgba(165,243,252,0.58)" />
                    <stop offset="38%" stopColor="rgba(6,182,212,0.28)" />
                    <stop offset="72%" stopColor="rgba(2,132,199,0.22)" />
                    <stop offset="100%" stopColor="rgba(103,232,249,0.5)" />
                  </linearGradient>
                  <linearGradient id="keyholeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#010714" />
                    <stop offset="100%" stopColor="#04192e" />
                  </linearGradient>
                </defs>

                {/* Metallic Glowing Shackle */}
                <g className={stage === 'lock' ? 'lock-shackle-open' : ''}>
                  <path
                    d="M68 122 V78 C68 42 91 20 120 20 C149 20 172 42 172 78 V122"
                    fill="none"
                    stroke="url(#shackleGrad)"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <path
                    d="M68 122 V78 C68 42 91 20 120 20 C149 20 172 42 172 78 V122"
                    fill="none"
                    stroke="#a5f3fc"
                    strokeWidth="2.5"
                    opacity="0.85"
                    strokeLinecap="round"
                  />
                </g>

                {/* Translucent Crystal Glass Padlock Body */}
                <rect
                  x="32"
                  y="112"
                  width="176"
                  height="146"
                  rx="18"
                  fill="url(#glassBodyGrad)"
                  stroke="#67e8f9"
                  strokeWidth="3.5"
                />
                {/* Inner beveled glass frame */}
                <rect
                  x="44"
                  y="124"
                  width="152"
                  height="122"
                  rx="12"
                  fill="none"
                  stroke="rgba(224,242,254,0.45)"
                  strokeWidth="1.5"
                />
                {/* Subtle diagonal glass reflection */}
                <path
                  d="M44 134 L128 124 L62 246 L44 234 Z"
                  fill="rgba(255,255,255,0.16)"
                />

                {/* Keyhole */}
                <circle cx="120" cy="172" r="22" fill="url(#keyholeGrad)" stroke="#22d3ee" strokeWidth="2.2" />
                <path
                  d="M108 186 L132 186 L140 232 L100 232 Z"
                  fill="url(#keyholeGrad)"
                  stroke="#22d3ee"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />

                {/* Glowing Electric Fracture Cracks radiating from keyhole */}
                <g
                  className="lock-crack-draw"
                  stroke="#e0f2fe"
                  strokeWidth="2.4"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M120 150 L102 132 L78 118 L52 114" />
                  <path d="M120 150 L138 129 L168 116 L198 126" />
                  <path d="M140 166 L166 154 L188 164 L206 148" />
                  <path d="M142 178 L172 192 L196 186 L208 214" />
                  <path d="M100 166 L74 152 L54 166 L34 152" />
                  <path d="M98 182 L68 198 L48 188 L36 226" />
                  <path d="M106 218 L84 234 L68 256" />
                  <path d="M134 218 L158 232 L178 256" />
                </g>

                {/* Bright Center Keyhole Energy Spark */}
                <circle
                  cx="120"
                  cy="172"
                  r="8"
                  fill="#ffffff"
                  className="lock-keyhole-flash"
                />
              </svg>
            </div>
          )}

          {/* STAGE 3: Glowing Binary Matrix Digital Security Shield */}
          {(stage === 'shield' || stage === 'exit') && (
            <div className="lock-shield-flip-in relative flex flex-col items-center justify-center">
              <div className="lock-ring-pulse absolute w-64 h-64 rounded-full border border-cyan-300/75 pointer-events-none" />
              <div className="absolute w-64 h-64 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />

              <svg
                viewBox="0 0 240 270"
                className="w-[215px] h-[242px] sm:w-[250px] sm:h-[280px] drop-shadow-[0_0_32px_rgba(34,211,238,0.92)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="shieldBorderGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#cffafe" />
                    <stop offset="50%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#0284c7" />
                  </linearGradient>
                  <linearGradient id="shieldFillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(14,165,233,0.45)" />
                    <stop offset="50%" stopColor="rgba(6,182,212,0.28)" />
                    <stop offset="100%" stopColor="rgba(3,105,161,0.45)" />
                  </linearGradient>
                  <clipPath id="shieldClip">
                    <path d="M120 16 L210 52 C210 132 192 204 120 254 C48 204 30 132 30 52 Z" />
                  </clipPath>
                </defs>

                {/* Outer glowing shield frame */}
                <path
                  d="M120 16 L210 52 C210 132 192 204 120 254 C48 204 30 132 30 52 Z"
                  fill="url(#shieldFillGrad)"
                  stroke="url(#shieldBorderGrad)"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
                {/* Inner beveled shield contour */}
                <path
                  d="M120 30 L196 60 C196 130 180 194 120 238 C60 194 44 130 44 60 Z"
                  fill="none"
                  stroke="rgba(165,243,252,0.65)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Digital binary pattern inside shield */}
                <g
                  clipPath="url(#shieldClip)"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontSize="10"
                  fontWeight="700"
                  fill="#67e8f9"
                  opacity="0.48"
                >
                  {[48, 66, 84, 102, 120, 138, 156, 174, 192, 210, 228].map(
                    (y, idx) => (
                      <text key={y} x={idx % 2 === 0 ? 34 : 26} y={y}>
                        {idx % 2 === 0
                          ? '01001101 10110010 0101'
                          : '10110010 01101001 1010'}
                      </text>
                    )
                  )}
                </g>

                {/* Center Padlock Emblem inside shield */}
                <path
                  d="M96 122 V102 C96 86 106 76 120 76 C134 76 144 86 144 102 V122"
                  fill="none"
                  stroke="#e0f2fe"
                  strokeWidth="9"
                  strokeLinecap="round"
                />
                <rect
                  x="84"
                  y="118"
                  width="72"
                  height="60"
                  rx="11"
                  fill="rgba(3,105,161,0.55)"
                  stroke="#e0f2fe"
                  strokeWidth="4.5"
                />
                <circle cx="120" cy="144" r="7" fill="#e0f2fe" />
                <path d="M116.5 148 H123.5 L125.5 162 H114.5 Z" fill="#e0f2fe" />
              </svg>

              {/* Glowing portal mini badge rising below the shield */}
              <div className="lock-rise-icon -mt-2 flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl border border-cyan-300/80 bg-cyan-400/20 shadow-[0_0_24px_rgba(34,211,238,0.85)] flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                    <path
                      d="M3 10.5 L12 3 L21 10.5 V20 H14.5 V14.5 H9.5 V20 H3 Z"
                      fill="none"
                      stroke="#e0f2fe"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom glowing status readout */}
        <p className="mt-4 font-mono text-[12px] sm:text-[13px] tracking-[0.26em] text-cyan-200 uppercase lock-glow-cyan">
          {stage === 'lock'
            ? 'Unlocking Admin Access...'
            : stage === 'flip'
            ? 'Security Shatter Verified...'
            : 'Opening Admin Login...'}
        </p>
      </div>
    </div>
  );
}
