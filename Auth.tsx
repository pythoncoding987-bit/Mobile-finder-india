import { useState } from 'react';
import { Eye, EyeOff, Smartphone, ShieldCheck } from 'lucide-react';
import { supabase } from './supabase';
import { useLang } from './i18n';
const Button = ({ children, ...p }: any) => <button {...p}>{children}</button>;
const Input = ({ label, onChange, className = '', ...p }: any) => (
  <label className="block">
    {label && <span className="mb-1.5 block text-sm font-medium text-slate-300">{label}</span>}
    <input
      {...p}
      onChange={(e) => {
        if (!onChange) return;
        if (typeof e === 'string') onChange(e);
        else onChange(e.target.value);
      }}
      className={`w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${className}`}
    />
  </label>
);
const Alert = ({ children }: any) => <div>{children}</div>;

export function LoginScreen({ onResetPassword }: { onResetPassword: () => void }) {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError(error.message);
    setBusy(false);
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 shadow-lg shadow-blue-900/50">
          <Smartphone className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white">{t('appName')}</h1>
        <p className="mt-1 text-sm text-slate-400">{t('tagline')}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-xl shadow-black/30">
        <div className="space-y-4">
          <Input label={t('email')} type="email" inputMode="email" value={email} onChange={setEmail} placeholder="you@example.com" />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">{t('password')}</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 pr-12 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? t('hidePassword') : t('showPassword')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </label>

          {error && <Alert kind="error">{error}</Alert>}

          <Button onClick={handleSignIn} disabled={busy || !email || !password} className="w-full">
            {busy ? t('loading') : t('signIn')}
          </Button>

          <div className="flex items-start gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-3 py-2.5 text-xs text-blue-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t('noOtpNote')}</span>
          </div>

          <div className="flex flex-col items-center gap-2 pt-1 text-sm">
            <button onClick={onResetPassword} className="text-slate-400 hover:text-blue-300">
              {t('forgotPassword')}
            </button>
            <a href="#signup" className="font-semibold text-blue-400 hover:text-blue-300">
              {t('newHere')}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SignupScreen({ onBackToLogin }: { onBackToLogin: () => void }) {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSignUp() {
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) {
      setError(error.message);
    } else if (data.session) {
      // Signed in immediately (email confirmation off) — profile row created by App on first load
      setSuccess(true);
    } else {
      setSuccess(true);
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-white">{t('createAccount')}</h1>
        <p className="mt-1 text-sm text-slate-400">{t('registerFirst')}</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-xl shadow-black/30">
        <div className="space-y-4">
          <Input label={t('email')} type="email" inputMode="email" value={email} onChange={setEmail} placeholder="you@example.com" />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">{t('password')}</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 pr-12 text-sm text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
              <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </label>
          <Input label={t('password')} type={showPassword ? 'text' : 'password'} value={confirm} onChange={setConfirm} />
          {error && <Alert kind="error">{error}</Alert>}
          {success && <Alert kind="success">{t('haveAccount')}</Alert>}
          <Button onClick={handleSignUp} disabled={busy || !email || !password} className="w-full">
            {busy ? t('loading') : t('createAccount')}
          </Button>
          <div className="pt-1 text-center text-sm">
            <button onClick={onBackToLogin} className="text-blue-400 hover:text-blue-300">
              {t('haveAccount')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordScreen({ onBackToLogin }: { onBackToLogin: () => void }) {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleReset() {
    setBusy(true);
    await supabase.auth.resetPasswordForEmail(email.trim());
    setSent(true);
    setBusy(false);
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-xl shadow-black/30">
        <h1 className="mb-4 text-xl font-bold text-white">{t('changePassword')}</h1>
        <div className="space-y-4">
          <Input label={t('email')} type="email" inputMode="email" value={email} onChange={setEmail} placeholder="you@example.com" />
          {sent ? <Alert kind="success">{t('resetSent')}</Alert> : null}
          <Button onClick={handleReset} disabled={busy || !email} className="w-full">
            {t('sendReset')}
          </Button>
          <div className="pt-1 text-center text-sm">
            <button onClick={onBackToLogin} className="text-blue-400 hover:text-blue-300">
              {t('haveAccount')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
