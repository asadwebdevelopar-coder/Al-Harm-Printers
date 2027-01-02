import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Headphones,
  Heart,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Lock,
  Mail,
  Package,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { AdminStatus, useSiteContent } from '../context/SiteContentContext';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminLoginModal({
  open,
  onClose,
  onSuccess,
}: AdminLoginModalProps) {
  const { content, fetchAdminStatus, login, setupAdmin } = useSiteContent();
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let active = true;
    setError('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setChecking(true);

    fetchAdminStatus()
      .then((res) => {
        if (active) setStatus(res);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not connect to admin server. Please try again.'
          );
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [open, fetchAdminStatus]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isSetupMode = status?.mode === 'unclaimed';
  const isUnconfiguredMode = status?.mode === 'unconfigured';

  const recheckStatus = async () => {
    setChecking(true);
    setError('');
    try {
      const next = await fetchAdminStatus();
      setStatus(next);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect to admin server. Please try again.'
      );
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (isUnconfiguredMode) {
      const trimmedEmail = email.trim();
      const trimmedPassword = password.trim();
      setChecking(true);
      try {
        const next = await fetchAdminStatus();
        setStatus(next);
        if (!next.configured) {
          return;
        }
        if (!trimmedEmail || !trimmedPassword) {
          setError('Please enter both email and password.');
          return;
        }
        setChecking(false);
        setSubmitting(true);
        await login(trimmedEmail, trimmedPassword);
        onSuccess();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Authentication failed.');
      } finally {
        setChecking(false);
        setSubmitting(false);
      }
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();
    if (!trimmedEmail || !trimmedPassword) {
      setError('Please enter both email and password.');
      return;
    }

    if (isSetupMode) {
      if (trimmedPassword.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (trimmedPassword !== confirmPassword.trim()) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSetupMode) {
        await setupAdmin(trimmedEmail, trimmedPassword);
      } else {
        await login(trimmedEmail, trimmedPassword);
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#faf5ff]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
    >
      {/* Decorative soft pink/magenta background ribbons */}
      <div className="relative min-h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#faf5ff] via-[#f8f3ff] to-[#fdf4fa]">
        <svg
          viewBox="0 0 1200 700"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-0 w-full h-[65vh] opacity-90"
        >
          <path
            d="M-60,260 C120,160 220,340 400,260 C580,180 760,420 1260,300 L1260,720 L-60,720 Z"
            fill="url(#softPinkWave)"
            opacity="0.22"
          />
          <path
            d="M-40,180 C160,110 240,260 360,320"
            fill="none"
            stroke="url(#ribbonGradLeft)"
            strokeWidth="54"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M860,640 C980,540 1090,460 1260,420"
            fill="none"
            stroke="url(#ribbonGradRight)"
            strokeWidth="62"
            strokeLinecap="round"
            opacity="0.72"
          />
          <defs>
            <linearGradient id="softPinkWave" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f9a8d4" />
              <stop offset="100%" stopColor="#d8b4fe" />
            </linearGradient>
            <linearGradient id="ribbonGradLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff2fc2" />
              <stop offset="100%" stopColor="#e879f9" />
            </linearGradient>
            <linearGradient id="ribbonGradRight" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff1fb8" />
              <stop offset="100%" stopColor="#c026d3" />
            </linearGradient>
          </defs>
        </svg>

        {/* Top Dark Curved Wave Header */}
        <header className="relative pt-4 pb-20 sm:pb-24 px-4 sm:px-8 text-white overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_90%_at_50%_0%,#3b0b6e_0%,#190833_52%,#07041c_100%)]" />
          {/* Magenta Ambient Glow behind crown */}
          <div className="absolute left-1/2 -top-10 -translate-x-1/2 w-[360px] sm:w-[460px] h-[280px] rounded-full bg-[#e600d8]/30 blur-3xl pointer-events-none" />

          {/* Flowing Curved Bottom Cutout */}
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-x-0 -bottom-[1px] w-full h-14 sm:h-20 pointer-events-none"
          >
            <path
              d="M0,45 C240,120 480,108 720,92 C960,76 1200,98 1440,12 L1440,120 L0,120 Z"
              fill="#faf5ff"
            />
          </svg>

          {/* Top Bar Badges + Close */}
          <div className="relative z-10 max-w-5xl mx-auto flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/8 backdrop-blur-md border border-white/15 px-3.5 py-2 shadow-lg">
              <span className="w-7 h-7 rounded-full bg-[#ff1bb8]/20 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-[#ff4fd8] fill-[#ff4fd8]" />
              </span>
              <div className="leading-tight">
                <p className="text-[12.5px] font-bold text-white">
                  Trusted Panel
                </p>
                <p className="text-[10.5px] text-purple-200/90 hidden sm:block">
                  Fast • Secure • Reliable
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-white/8 backdrop-blur-md border border-white/15 px-3.5 py-2 shadow-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] shadow-[0_0_10px_#22c55e]" />
                <div className="leading-tight">
                  <p className="text-[12.5px] font-bold text-white">Online</p>
                  <p className="text-[10.5px] text-purple-200/90 hidden sm:block">
                    Live Sync Ready
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin login"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Floating 3D-style Glass Accent Icons (left & right) */}
          <div className="pointer-events-none max-w-4xl mx-auto relative">
            <div className="hidden sm:flex absolute left-4 lg:left-10 -top-1 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff9800] via-[#ff1e8a] to-[#a81fff] shadow-[0_12px_30px_rgba(255,30,138,0.45)] -rotate-12 items-center justify-center border border-white/25">
              <ImageIcon className="w-7 h-7 text-white" />
            </div>
            <div className="hidden sm:flex absolute left-10 lg:left-16 top-24 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff3355] to-[#cc0033] shadow-[0_12px_30px_rgba(255,40,75,0.45)] -rotate-[18deg] items-center justify-center border border-white/20">
              <Layers className="w-7 h-7 text-white" />
            </div>
            <div className="hidden sm:flex absolute right-4 lg:right-10 -top-1 w-14 h-14 rounded-2xl bg-[#110a2e]/90 shadow-[0_12px_30px_rgba(34,211,238,0.3)] rotate-12 items-center justify-center border border-fuchsia-400/40">
              <Package className="w-7 h-7 text-cyan-300 drop-shadow-[0_0_8px_#ff2fd8]" />
            </div>
            <div className="hidden sm:flex absolute right-10 lg:right-16 top-24 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] shadow-[0_12px_30px_rgba(14,165,233,0.45)] rotate-[14deg] items-center justify-center border border-white/25">
              <LayoutTemplate className="w-7 h-7 text-white" />
            </div>
          </div>

          {/* Center Glowing Crown + ADMIN Title */}
          <div className="relative z-10 mt-3 sm:mt-1 flex flex-col items-center text-center">
            <svg
              viewBox="0 0 120 78"
              className="w-24 h-16 sm:w-28 sm:h-[72px] drop-shadow-[0_0_24px_rgba(255,47,216,0.9)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="crownPinkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffd1f8" />
                  <stop offset="45%" stopColor="#ff3ee1" />
                  <stop offset="100%" stopColor="#9316d6" />
                </linearGradient>
              </defs>
              {/* Crown points */}
              <path
                d="M16 56 L10 24 L36 40 L60 12 L84 40 L110 24 L104 56 Z"
                fill="url(#crownPinkGrad)"
                stroke="#ffe6fc"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Top center diamond jewel */}
              <polygon
                points="60,2 67,12 60,22 53,12"
                fill="#ffe6fc"
                stroke="#ff3ee1"
                strokeWidth="1.5"
              />
              {/* Inner jewel */}
              <polygon
                points="60,31 66,40 60,49 54,40"
                fill="#6b21a8"
                opacity="0.7"
              />
              {/* Side tips */}
              <circle cx="10" cy="23" r="3.5" fill="#ffe6fc" />
              <circle cx="110" cy="23" r="3.5" fill="#ffe6fc" />
              {/* Crown curved base band */}
              <ellipse
                cx="60"
                cy="62"
                rx="43"
                ry="8"
                fill="none"
                stroke="#ff78ea"
                strokeWidth="4"
              />
            </svg>

            <h1 className="font-display font-extrabold text-[44px] sm:text-[54px] leading-none tracking-[0.06em] bg-gradient-to-b from-[#ff5ce8] via-[#e800ff] to-[#ff45d6] bg-clip-text text-transparent drop-shadow-[0_6px_26px_rgba(232,0,255,0.55)]">
              ADMIN
            </h1>

            <p className="mt-1.5 font-display font-semibold text-[12px] sm:text-[13px] tracking-[0.26em] text-white/95 uppercase">
              {content.brand.name} Panel
            </p>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 px-4 py-1 text-[10.5px] sm:text-[11px] font-semibold tracking-[0.2em] text-purple-100 uppercase">
              <span>Fast</span>
              <span className="text-[#ff4fd8]">•</span>
              <span>Secure</span>
              <span className="text-[#ff4fd8]">•</span>
              <span>Live</span>
              <span className="text-[#ff4fd8]">•</span>
              <span>Real</span>
            </div>
          </div>
        </header>

        {/* Center Main Login Card */}
        <main className="relative z-10 flex-1 flex flex-col items-center px-4 -mt-12 sm:-mt-14 pb-8">
          <div className="w-full max-w-[430px] rounded-[28px] bg-gradient-to-b from-[#f6ebff]/95 via-white/95 to-[#fcf5ff]/95 backdrop-blur-md border border-white shadow-[0_24px_70px_rgba(147,51,234,0.16)] px-6 sm:px-8 py-7 sm:py-8">
            <div className="text-center">
              <h2
                id="admin-login-title"
                className="font-display font-extrabold text-[28px] sm:text-[31px] leading-tight tracking-tight text-[#0d0928]"
              >
                {isSetupMode ? (
                  <>
                    Admin <span className="text-[#ec00b8]">Setup</span>
                  </>
                ) : (
                  <>
                    Welcome <span className="text-[#ec00b8]">Back</span>
                  </>
                )}
              </h2>
              <p className="mt-1.5 text-[13.5px] sm:text-[14px] text-slate-600 leading-snug max-w-[300px] mx-auto">
                {isSetupMode
                  ? 'Create your private admin email and password to lock the panel'
                  : 'Login to your account and manage your website services'}
              </p>
            </div>

            {checking ? (
              <div className="py-10 text-center text-[14px] font-medium text-purple-700">
                Checking admin access...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
                {isSetupMode && (
                  <div className="rounded-2xl bg-[#faf0ff] border border-fuchsia-200/80 px-4 py-2.5 text-[12.5px] text-[#581c87] leading-snug text-center">
                    Only this exact email and password will be allowed to sign
                    in to your Admin Panel.
                  </div>
                )}

                {isUnconfiguredMode && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-[12.5px] text-amber-900 leading-snug space-y-2">
                    <p className="font-semibold text-center">
                      Vercel Environment Variables Needed
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[11.5px] font-mono">
                      <div
                        className={`rounded-lg px-2.5 py-1.5 text-center border ${
                          status?.hasEmail
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        ADMIN_EMAIL: {status?.hasEmail ? 'Found' : 'Missing'}
                      </div>
                      <div
                        className={`rounded-lg px-2.5 py-1.5 text-center border ${
                          status?.hasPassword
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        ADMIN_PASSWORD:{' '}
                        {status?.hasPassword ? 'Found' : 'Missing'}
                      </div>
                    </div>
                    <p className="text-center text-[11.5px] text-amber-800">
                      Make sure <strong>Production</strong> is selected in
                      Vercel → Settings → Environment Variables, then click{' '}
                      <strong>Deployments → Redeploy</strong>.
                    </p>
                    <div className="text-center pt-0.5">
                      <button
                        type="button"
                        onClick={() => void recheckStatus()}
                        className="text-[12px] font-semibold text-amber-900 underline hover:text-[#ec00b8] cursor-pointer"
                      >
                        Recheck Status
                      </button>
                    </div>
                  </div>
                )}

                {error && !isUnconfiguredMode && (
                  <div className="text-[13px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-2.5 text-center space-y-1">
                    <p>{error}</p>
                    {error.toLowerCase().includes('invalid') && (
                      <p className="text-[11.5px] font-normal text-rose-600 leading-snug">
                        {status?.storage === 'supabase'
                          ? 'Make sure this user is added & Auto-Confirmed in Supabase Authentication → Users, and added to public.admin_users. Password is case-sensitive.'
                          : `Make sure both match your configured ${
                              status?.storage === 'disk'
                                ? 'AI Studio Secrets (ADMIN_EMAIL / ADMIN_PASSWORD)'
                                : 'Vercel Environment Variables (Production) — then redeploy'
                            }. Password is case-sensitive.`}
                      </p>
                    )}
                  </div>
                )}

                {/* Email Input */}
                <div className="relative">
                  <Mail className="w-4.5 h-4.5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Admin Email"
                    aria-label="Admin Email"
                    required
                    className="w-full rounded-2xl bg-[#f1eff7] border border-transparent focus:border-[#e81cff] focus:bg-white pl-11 pr-4 py-3.5 text-[14.5px] text-[#0f172a] placeholder:text-slate-500 focus:outline-none focus:ring-3 focus:ring-[#e81cff]/15 transition-all"
                  />
                </div>

                {/* Password Input */}
                <div className="relative">
                  <Lock className="w-4.5 h-4.5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      isSetupMode ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isSetupMode
                        ? 'Create password (min 6 chars)'
                        : 'Password'
                    }
                    aria-label="Password"
                    required
                    className="w-full rounded-2xl bg-[#f1eff7] border border-transparent focus:border-[#e81cff] focus:bg-white pl-11 pr-11 py-3.5 text-[14.5px] text-[#0f172a] placeholder:text-slate-500 focus:outline-none focus:ring-3 focus:ring-[#e81cff]/15 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-[#ec00b8] cursor-pointer transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4.5 h-4.5" />
                    ) : (
                      <Eye className="w-4.5 h-4.5" />
                    )}
                  </button>
                </div>

                {/* Confirm Password (first-time setup only) */}
                {isSetupMode && (
                  <div className="relative">
                    <ShieldCheck className="w-4.5 h-4.5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm Password"
                      aria-label="Confirm Password"
                      required
                      className="w-full rounded-2xl bg-[#f1eff7] border border-transparent focus:border-[#e81cff] focus:bg-white pl-11 pr-4 py-3.5 text-[14.5px] text-[#0f172a] placeholder:text-slate-500 focus:outline-none focus:ring-3 focus:ring-[#e81cff]/15 transition-all"
                    />
                  </div>
                )}

                {/* Primary Gradient Pill Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-gradient-to-r from-[#ff1ab8] via-[#d81bff] to-[#9018ff] hover:from-[#f00fad] hover:via-[#c911f5] hover:to-[#7e11e8] disabled:opacity-65 text-white font-display font-bold text-[16px] py-3.5 px-6 shadow-[0_12px_28px_rgba(216,27,255,0.42)] hover:shadow-[0_14px_34px_rgba(216,27,255,0.55)] flex items-center justify-center gap-3 cursor-pointer transition-all"
                  >
                    <span className="w-8 h-8 rounded-full bg-white/25 flex items-center justify-center shrink-0">
                      <ArrowRight className="w-4.5 h-4.5 text-white" />
                    </span>
                    <span>
                      {submitting
                        ? isSetupMode
                          ? 'Creating Admin...'
                          : 'Signing In...'
                        : isSetupMode
                        ? 'Save & Login Now'
                        : 'Login Now'}
                    </span>
                  </button>
                </div>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 hover:text-[#ec00b8] cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Website
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* 4 Bottom Feature Cards */}
          <div className="mt-6 w-full max-w-[540px] grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: Zap, line1: 'Instant', line2: 'Updates' },
              { icon: ShieldCheck, line1: '100%', line2: 'Secure' },
              { icon: Layers, line1: 'Full Site', line2: 'Control' },
              { icon: Headphones, line1: 'Live', line2: 'Auto-Sync' },
            ].map(({ icon: Icon, line1, line2 }) => (
              <div
                key={line1 + line2}
                className="rounded-2xl bg-white/90 backdrop-blur-sm border border-purple-100/80 shadow-[0_8px_22px_rgba(147,51,234,0.08)] px-3 py-3.5 flex flex-col items-center text-center"
              >
                <Icon className="w-6 h-6 text-[#f008b8] shrink-0" />
                <p className="mt-1.5 text-[12px] font-bold leading-tight text-[#1e1538]">
                  {line1}
                  <br />
                  {line2}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom Decorative Divider */}
          <div className="mt-5 flex flex-col items-center gap-1.5 text-center">
            <div className="flex items-center gap-3 text-[10.5px] font-semibold tracking-[0.26em] text-slate-500 uppercase">
              <span className="w-6 h-[1px] bg-slate-300" />
              <span>More Than Just A Panel</span>
              <span className="w-6 h-[1px] bg-slate-300" />
            </div>
            <Heart className="w-4 h-4 text-[#ff1bb8] fill-[#ff1bb8]" />
          </div>
        </main>
      </div>
    </div>
  );
}
