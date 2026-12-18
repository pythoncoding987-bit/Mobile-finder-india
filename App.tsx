import { useEffect, useMemo, useState } from 'react';
import { Home, Search, Smartphone, ShieldCheck, Languages } from 'lucide-react';
import { AuthProvider, useAuth } from '@/lib/auth';
import { LangContext, makeT, type Lang } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import { Spinner } from '@/components/ui';
import { LoginScreen, SignupScreen, ResetPasswordScreen } from '@/screens/Auth';
import { DashboardScreen } from '@/screens/DashboardScreen';
import { SearchScreen } from '@/screens/SearchScreen';
import { RegisterScreen } from '@/screens/RegisterScreen';
import { PrivacyScreen } from '@/screens/PrivacyScreen';
import { AccountScreen } from '@/screens/AccountScreen';

type Tab = 'home' | 'search' | 'register' | 'privacy' | 'account';
type AuthView = 'login' | 'signup' | 'reset';

function Shell() {
  const { session, loading } = useAuth();
  const [lang, setLang] = useState<Lang>('en');
  const [tab, setTab] = useState<Tab>('home');
  const [authView, setAuthView] = useState<AuthView>('login');
  const t = useMemo(() => makeT(lang), [lang]);

  // Create the profile row on first sign-in
  useEffect(() => {
    if (!session?.user) return;
    (async () => {
      const { data } = await supabase.from('profiles').select('id').eq('id', session.user.id).maybeSingle();
      if (!data) {
        await supabase.from('profiles').insert({
          full_name: '',
          alt_mobile: '',
          email: session.user.email ?? '',
        });
      }
    })();
  }, [session?.user?.id]);

  useEffect(() => {
    const root = document.getElementById('root');
    if (root) root.dir = 'ltr';
  }, [lang]);

  const ctx = useMemo(() => ({ lang, setLang, t }), [lang, t]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Spinner label={t('loading')} />
      </div>
    );
  }

  if (!session) {
    return (
      <LangContext.Provider value={ctx}>
        <div className="min-h-screen bg-slate-950 px-4 py-10">
          {authView === 'login' && <LoginScreen onResetPassword={() => setAuthView('reset')} />}
          {authView === 'signup' && <SignupScreen onBackToLogin={() => setAuthView('login')} />}
          {authView === 'reset' && <ResetPasswordScreen onBackToLogin={() => setAuthView('login')} />}
          {authView === 'login' && (
            <p className="mt-6 text-center text-sm">
              <a
                href="#signup"
                onClick={(e) => {
                  e.preventDefault();
                  setAuthView('signup');
                }}
                className="font-semibold text-blue-400 hover:text-blue-300"
              >
                {t('newHere')}
              </a>
            </p>
          )}
        </div>
      </LangContext.Provider>
    );
  }

  const tabs: { id: Tab; icon: typeof Home; label: string }[] = [
    { id: 'home', icon: Home, label: t('home') },
    { id: 'search', icon: Search, label: t('searchTab') },
    { id: 'register', icon: Smartphone, label: t('registerTab') },
    { id: 'privacy', icon: ShieldCheck, label: t('privacy') },
    { id: 'account', icon: Languages, label: t('account') },
  ];

  return (
    <LangContext.Provider value={ctx}>
      <div className="mx-auto flex min-h-screen max-w-md flex-col bg-slate-950">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 py-3 backdrop-blur">
          <span className="text-sm font-bold text-white">{t('appName')}</span>
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="flex items-center gap-1.5 rounded-full border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-blue-500 hover:text-blue-300"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === 'en' ? 'हिन्दी' : 'English'}
          </button>
        </header>

        <main className="flex-1 px-4 py-4 pb-24">
          {tab === 'home' && <DashboardScreen onGo={setTab} />}
          {tab === 'search' && <SearchScreen onGoRegister={() => setTab('register')} />}
          {tab === 'register' && <RegisterScreen />}
          {tab === 'privacy' && <PrivacyScreen />}
          {tab === 'account' && <AccountScreen />}
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md border-t border-slate-800 bg-slate-950/95 backdrop-blur">
          <div className="grid grid-cols-5">
            {tabs.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
                  tab === id ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon className={`h-5 w-5 ${tab === id ? 'drop-shadow-[0_0_6px_rgba(59,130,246,0.6)]' : ''}`} />
                {label}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </LangContext.Provider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
