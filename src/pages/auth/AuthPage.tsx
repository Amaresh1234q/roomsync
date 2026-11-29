import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Input, Button } from '@/components/ui';
import { JatayuIntro } from '@/components/intro';
import { PasswordStrengthMeter } from '@/components/auth';
import { isPasswordValid } from '@/lib/passwordSecurity';
import { rateLimiter } from '@/lib/rateLimiter';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Clock,
  CheckCircle2,
  ArrowRight,
  XCircle,
} from 'lucide-react';
import gsap from 'gsap';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, signInWithPassword, signUpWithPassword } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showIntro, setShowIntro] = useState(() => {
    return sessionStorage.getItem('roomsync_intro_seen') !== 'true';
  });
  const [introTransitioning, setIntroTransitioning] = useState(false);

  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState<string | null>(null);

  // Security & Rate Limiting states
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);
  const [attemptsRemaining, setAttemptsRemaining] = useState(5);

  const authContainerRef = useRef<HTMLDivElement>(null);

  // Check rate limit status on mount and tick countdown
  useEffect(() => {
    const updateRateLimit = () => {
      const status = rateLimiter.checkStatus();
      setIsLockedOut(status.isLocked);
      setLockoutRemaining(status.remainingSeconds);
      setAttemptsRemaining(status.attemptsRemaining);
    };

    updateRateLimit();
    const interval = setInterval(updateRateLimit, 1000);
    return () => clearInterval(interval);
  }, []);

  // Redirect if already authenticated
  useEffect(() => {
    if (session) {
      const from = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [session, navigate, location.state]);

  // Synchronized rise-and-focus reveal as the intro cross-dissolves
  const handleIntroTransitionStart = () => {
    setIntroTransitioning(true);
    if (authContainerRef.current) {
      gsap.fromTo(
        authContainerRef.current,
        {
          opacity: 0,
          y: 18,
          scale: 0.985,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.05,
          ease: 'power3.out',
        }
      );
    }
  };

  const handleIntroComplete = () => {
    setShowIntro(false);
    setIntroTransitioning(false);
    if (authContainerRef.current) {
      gsap.set(authContainerRef.current, { opacity: 1, y: 0, scale: 1 });
    }
  };

  // Form Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const rateCheck = rateLimiter.checkStatus();
    if (rateCheck.isLocked) {
      toast.error(`Security lockout active. Please wait ${rateCheck.remainingSeconds}s.`);
      return;
    }

    if (!email || !password) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        toast.error('Please enter your full name.');
        return;
      }

      if (!isPasswordValid(password)) {
        toast.error('Password does not satisfy all security requirements.');
        return;
      }

      if (password !== confirmPassword) {
        toast.error('Passwords do not match.');
        return;
      }

      setIsSubmitting(true);
      setSignupSuccess(null);
      try {
        const { error, needsEmailConfirmation } = await signUpWithPassword(email, password, fullName);

        if (error) {
          setSignupSuccess(null);
          toast.error(error.message || 'Registration failed. Please try again.');
          return;
        }

        rateLimiter.reset();

        if (needsEmailConfirmation) {
          setPassword('');
          setConfirmPassword('');
          setSignupSuccess('Registration successful! Please check your email inbox to confirm your account.');
          toast.success('Registration successful! Please check your email inbox to confirm your account.', {
            duration: 8000,
          });
        } else {
          toast.success('Welcome to RoomSync! Account created successfully.');
          navigate('/dashboard');
        }
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setIsSubmitting(true);
      try {
        const { error } = await signInWithPassword(email, password);

        if (error) {
          const result = rateLimiter.recordFailure();
          setIsLockedOut(result.isLocked);
          setLockoutRemaining(result.remainingSeconds);
          setAttemptsRemaining(result.attemptsRemaining);

          if (result.isLocked) {
            toast.error(
              `Maximum failed attempts reached. Login is temporarily locked for ${result.remainingSeconds} seconds.`,
              { duration: 5000 }
            );
          } else {
            toast.error(
              `Invalid email or password. You have ${result.attemptsRemaining} attempt${
                result.attemptsRemaining === 1 ? '' : 's'
              } remaining before security lockout.`
            );
          }
          return;
        }

        rateLimiter.reset();
        toast.success('Signed in successfully.');
        navigate('/dashboard');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const authVisible = !showIntro || introTransitioning;

  return (
    <div className="min-h-screen bg-black text-[#f5efe2] flex flex-col justify-between relative overflow-hidden">
      {/* Intro Overlay */}
      {showIntro && (
        <JatayuIntro
          onTransitionStart={handleIntroTransitionStart}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Subtle top-down studio light */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 50% 0%, rgba(245, 239, 226, 0.045) 0%, transparent 70%)',
        }}
      />

      {/* Minimal Editorial Header (Fernhollow-inspired) */}
      <header
        className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-11 sm:pt-7 transition-opacity duration-500"
        style={{ opacity: authVisible ? 1 : 0 }}
      >
        <span className="text-[20px] sm:text-[24px] font-medium tracking-[-0.02em] text-[#f5efe2]">
          RoomSync
        </span>

        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem('roomsync_intro_seen');
            setIntroTransitioning(false);
            setShowIntro(true);
          }}
          className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.16em] text-[rgba(245,239,226,0.6)] hover:text-[#f5efe2] transition-colors cursor-pointer"
        >
          Replay Intro
        </button>
      </header>

      {/* Main Auth Stage */}
      <main
        ref={authContainerRef}
        className="relative z-10 w-full max-w-[440px] mx-auto px-5 py-8 transition-opacity duration-500"
        style={{ opacity: authVisible ? 1 : 0 }}
      >
        {/* Display Title */}
        <div className="mb-8 text-center">
          <h1 className="font-display font-normal text-5xl sm:text-6xl leading-[0.94] tracking-[-0.012em] text-[#f5efe2] uppercase">
            {mode === 'login' ? 'Welcome back.' : 'Begin here.'}
          </h1>
          <p className="mt-3 text-sm text-[rgba(245,239,226,0.62)] font-normal">
            Find your people. Share your space. Live better.
          </p>
        </div>

        {/* Security Lockout Banner */}
        {isLockedOut && (
          <div className="mb-5 p-4 rounded-xl bg-error/10 border border-error/25 text-error flex items-start gap-3 animate-slide-down">
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-medium text-[#f5efe2]">Security Lockout Active</p>
              <p className="text-[rgba(245,239,226,0.68)]">
                Too many consecutive failed attempts. Login is temporarily paused.
              </p>
              <p className="font-mono text-[#f5efe2] flex items-center gap-1.5 pt-0.5">
                <Clock className="w-3.5 h-3.5" /> Retry in {lockoutRemaining}s
              </p>
            </div>
          </div>
        )}

        {/* Architectural Surface Card */}
        <div className="rounded-2xl bg-[#090908] border border-[rgba(245,239,226,0.14)] overflow-hidden">
          {/* Mode Switch Tabs */}
          <div className="grid grid-cols-2 p-1.5 bg-[#0e0e0c] border-b border-[rgba(245,239,226,0.1)]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setSignupSuccess(null);
              }}
              className={`py-2.5 rounded-xl text-xs font-medium uppercase tracking-[0.12em] transition-all duration-200 cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#f5efe2] text-[#151510]'
                  : 'text-[rgba(245,239,226,0.55)] hover:text-[#f5efe2]'
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setSignupSuccess(null);
              }}
              className={`py-2.5 rounded-xl text-xs font-medium uppercase tracking-[0.12em] transition-all duration-200 cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#f5efe2] text-[#151510]'
                  : 'text-[rgba(245,239,226,0.55)] hover:text-[#f5efe2]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Registration Success Confirmation Banner */}
          {signupSuccess && (
            <div className="mx-6 mt-5 p-4 rounded-xl bg-success/10 border border-success/25 text-success space-y-2 animate-slide-down">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-success mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-xs sm:text-sm text-[#f5efe2]">
                    Registration successful! Please check your email inbox to confirm your account.
                  </p>
                  <p className="text-[11px] text-[rgba(245,239,226,0.65)] leading-relaxed">
                    A verification link has been sent to <span className="text-[#f5efe2] font-medium">{email}</span>.
                  </p>
                </div>
              </div>
              <div className="pt-2 flex items-center justify-between border-t border-success/20 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setSignupSuccess(null);
                  }}
                  className="text-[#f5efe2] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Proceed to Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSignupSuccess(null)}
                  className="text-[rgba(245,239,226,0.45)] hover:text-[#f5efe2] text-[11px] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5 animate-slide-down">
                <Input
                  label="Full Name"
                  type="text"
                  placeholder="Amaresh Kumar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  icon={<User className="w-4 h-4" />}
                  required
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                required
              />
            </div>

            <div className="space-y-1.5">
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-[38px] text-[rgba(245,239,226,0.45)] hover:text-[#f5efe2] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {mode === 'signup' && (
                <PasswordStrengthMeter password={password} showRequirements />
              )}
            </div>

            {mode === 'signup' && (
              <div className="space-y-1.5 animate-slide-down">
                <div className="relative">
                  <Input
                    label="Confirm Password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Repeat your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    icon={<Lock className="w-4 h-4" />}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-[38px] text-[rgba(245,239,226,0.45)] hover:text-[#f5efe2] transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-[11px] text-error flex items-center gap-1 mt-1">
                    <XCircle className="w-3.5 h-3.5" /> Passwords do not match
                  </p>
                )}
                {confirmPassword && password === confirmPassword && (
                  <p className="text-[11px] text-success flex items-center gap-1 mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Passwords match
                  </p>
                )}
              </div>
            )}

            {mode === 'login' && attemptsRemaining < 5 && !isLockedOut && (
              <p className="text-xs text-warning">
                {attemptsRemaining} login attempt{attemptsRemaining === 1 ? '' : 's'} remaining before temporary lockout.
              </p>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isSubmitting}
                disabled={isLockedOut}
              >
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </div>
          </form>
        </div>
      </main>

      {/* Quiet Editorial Footer */}
      <footer
        className="relative z-10 pb-6 px-5 text-center transition-opacity duration-500"
        style={{ opacity: authVisible ? 1 : 0 }}
      >
        <p className="text-[11px] uppercase tracking-[0.14em] text-[rgba(245,239,226,0.38)]">
          256-bit TLS & Row-Level Security • RoomSync
        </p>
      </footer>
    </div>
  );
};

export default AuthPage;
