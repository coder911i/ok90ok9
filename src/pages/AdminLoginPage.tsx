import React, { useEffect, useRef, useState } from 'react';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput, GlassSelect } from '../components/ui/GlassInput';
import { useStore } from '../context/StoreContext';
import { apiClient, setInMemoryAuthToken } from '../services/apiClient';

export const AdminLoginPage: React.FC = () => {
  const { navigate, loginAdmin, retryBootstrap } = useStore();
  const [mode, setMode] = useState<'loading' | 'bootstrap' | 'creds' | '2fa'>('loading');
  const [role, setRole] = useState<'Owner' | 'Support Staff'>('Owner');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [dev2faHint, setDev2faHint] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    let active = true;
    void apiClient.getAdminAuthStatus().then((res) => {
      if (!active) return;
      if (res.ok && res.data?.bootstrapRequired) {
        setMode('bootstrap');
      } else {
        setMode('creds');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 8) {
      setError('Enter a valid studio email and a passcode of at least 8 characters.');
      return;
    }
    if (password !== confirmPasscode) {
      setError('Passcodes do not match.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await apiClient.bootstrapAdmin({
      email: email.trim(),
      passcode: password,
      role,
    });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || 'Unable to initialize studio admin account.');
      return;
    }
    setInMemoryAuthToken(res.data.token);
    loginAdmin(res.data.role);
    await retryBootstrap();
    navigate('admin-dashboard');
  };

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Enter your studio email and passcode.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await apiClient.loginAdminCredentials({
      email: email.trim(),
      password,
      requestedRole: role,
    });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || 'Invalid studio credentials.');
      return;
    }
    setChallengeId(res.data.challengeId);
    setRole(res.data.role);
    setDev2faHint(res.data.dev2faCode || null);
    setDigits(['', '', '', '', '', '']);
    setMode('2fa');
  };

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 authenticator digits.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await apiClient.verifyAdmin2fa({ challengeId, code });
    setSubmitting(false);
    if (!res.ok || !res.data) {
      setError(res.message || 'Invalid 6-digit verification code.');
      return;
    }
    setInMemoryAuthToken(res.data.token);
    loginAdmin(res.data.role);
    await retryBootstrap();
    navigate('admin-dashboard');
  };

  return (
    <div className="min-h-screen text-light-on-surface flex items-center justify-center px-3 sm:px-6 py-8">
      <div className="w-full max-w-4xl glass-card-elevated rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-midnight-navy text-dark-on-surface p-6 sm:p-8 flex flex-col justify-between gap-8 relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-aqua/15 blur-3xl"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => navigate('home')}
            className="relative flex items-center gap-2.5 self-start text-left"
          >
            <img
              src="/favicon.png"
              alt="Astro Logical Solutions"
              className="w-11 h-11 object-contain rounded-full bg-white/95 p-1 shrink-0"
            />
            <span className="font-headline text-title-lg text-dark-on-surface">Astro Logical™</span>
          </button>

          <div className="relative flex flex-col gap-3">
            <span className="font-label text-label-sm text-solar-gold uppercase tracking-wider">
              Enterprise Operations
            </span>
            <h1 className="font-display text-display-md-mobile text-dark-on-surface">Studio Control Centre</h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Run products, variants, orders, Shiprocket dispatch, Vaidik Vidhya consultations, coupons, SEO, and
              reports independently without developer assistance.
            </p>
          </div>

          <div className="relative glass-panel-dark rounded-xl p-4 flex items-center gap-3">
            <span className="material-symbols-outlined text-title-md text-solar-gold" aria-hidden="true">
              verified_user
            </span>
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-dark-on-surface">Muzaffarnagar HQ</span>
              <span className="font-mono text-mono-sm text-dark-on-surface-variant">RBAC + 2FA + Brute-Force Guard</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 sm:p-8 md:p-10 flex flex-col justify-center gap-6">
          {mode === 'loading' && (
            <p className="font-body text-body-md text-light-on-surface-variant">Checking studio security status...</p>
          )}

          {mode === 'bootstrap' && (
            <form onSubmit={handleBootstrap} className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
                    First-Run Studio Security Setup
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface mt-1">
                    Initialize Studio Admin Passcode
                  </h2>
                </div>
                <GlassButton type="button" size="xs" variant="ghost" onClick={() => navigate('home')}>
                  Storefront
                </GlassButton>
              </div>
              <p className="font-body text-xs text-light-on-surface-variant">
                No admin credentials exist yet in SQLite or environment config. Create the Business Owner passcode to lock the Admin Control Centre.
              </p>
              <GlassInput
                label="Owner Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <GlassInput
                label="New Studio Passcode (min 8 characters)"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <GlassInput
                label="Confirm Passcode"
                type="password"
                required
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
              />
              {error && <p className="font-body text-body-md text-error">{error}</p>}
              <GlassButton type="submit" size="lg" fullWidth variant="primary" disabled={submitting}>
                {submitting ? 'Initializing...' : 'Create Owner Account & Enter Control Centre'}
              </GlassButton>
            </form>
          )}

          {mode === 'creds' && (
            <form onSubmit={handleContinue} className="flex flex-col gap-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
                    Admin Access
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface mt-1">Sign in to Dashboard</h2>
                </div>
                <GlassButton type="button" size="xs" variant="ghost" onClick={() => navigate('home')}>
                  Back to Storefront
                </GlassButton>
              </div>

              <GlassSelect
                label="Select Access Role"
                value={role}
                onChange={(e) => {
                  const r = e.target.value as 'Owner' | 'Support Staff';
                  setRole(r);
                }}
              >
                <option value="Owner">Business Owner (Full Access · All Modules)</option>
                <option value="Support Staff">Support / Operations Staff (No Settings / Backups)</option>
              </GlassSelect>

              <GlassInput
                label="Studio Email"
                type="email"
                value={email}
                placeholder="name@astrologicalsolutions.in"
                onChange={(e) => setEmail(e.target.value)}
              />

              <GlassInput
                label="Passcode"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter studio passcode"
              />
              {error && <p className="font-body text-body-md text-error">{error}</p>}
              <GlassButton type="submit" size="lg" fullWidth variant="primary" disabled={submitting}>
                {submitting ? 'Verifying...' : 'Continue to 2FA Verification'}
              </GlassButton>
            </form>
          )}

          {mode === '2fa' && (
            <form onSubmit={handleVerify} className="flex flex-col gap-5">
              <div>
                <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
                  Two-Factor Security
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface mt-1">
                  Enter 6-Digit Authenticator Code
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Verifying <span className="font-mono">{email}</span> as <strong>{role}</strong>
                </p>
              </div>
              {dev2faHint && (
                <div className="glass-subtle rounded-xl p-3 font-mono text-xs text-light-primary">
                  SMTP not configured — 2FA Preview Code: <strong>{dev2faHint}</strong>
                </div>
              )}
              <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    aria-label={`Digit ${idx + 1}`}
                    className="glass-input text-center py-3 font-mono text-title-lg tabular-nums min-h-[48px]"
                  />
                ))}
              </div>
              {error && <p className="font-body text-body-md text-error">{error}</p>}
              <GlassButton type="submit" size="lg" fullWidth variant="primary" disabled={submitting}>
                {submitting ? 'Signing In...' : 'Verify & Open Control Centre'}
              </GlassButton>
              <GlassButton
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setMode('creds');
                  setError(null);
                  setDev2faHint(null);
                }}
              >
                Back to Credentials
              </GlassButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
