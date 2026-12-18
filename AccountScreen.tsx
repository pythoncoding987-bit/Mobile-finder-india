import { useEffect, useState } from 'react';
import { LogOut, Mail, Phone, User } from 'lucide-react';
import { supabase } from './supabase';
import { useAuth } from './auth';
import { useLang } from './i18n';
 const Button = ({ children, ...p }: any) => <button {...p}>{children}</button>;
const Card = ({ children, ...p }: any) => <div {...p}>{children}</div>;
const Input = ({ label, ...p }: any) => <label>{label}<input {...p} /></label>;
const Alert = ({ children }: any) => <div>{children}</div>;
const SectionTitle = ({ children, ...p }: any) => <h2 {...p}>{children}</h2>;

interface Profile {
  full_name: string;
  alt_mobile: string;
  email: string;
}

export function AccountScreen() {
  const { t } = useLang();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile>({ full_name: '', alt_mobile: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('profiles').select('full_name, alt_mobile, email').maybeSingle().then(({ data }) => {
      if (data) setProfile(data);
      setLoading(false);
    });
  }, []);

  async function handleSave() {
    if (!user) return;
    setBusy(true);
    setError(null);
    const { error } = await supabase
      .from('profiles')
      .upsert(
        { id: user.id, full_name: profile.full_name, alt_mobile: profile.alt_mobile, email: profile.email || user.email || '' },
        { onConflict: 'id' }
      );
    if (error) setError(error.message);
    else {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
    setBusy(false);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>{t('account')}</SectionTitle>
        {loading ? (
          <p className="text-sm text-slate-400">{t('loading')}</p>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-xl bg-slate-950/40 px-3 py-2.5 text-sm text-slate-300">
              <Mail className="h-4 w-4 text-blue-400" />
              <span className="truncate">{user?.email}</span>
            </div>
            <Input label={t('ownerName')} value={profile.full_name} onChange={(v) => setProfile({ ...profile, full_name: v })} placeholder="Rahul Sharma" />
            <Input label={t('altMobile')} inputMode="tel" value={profile.alt_mobile} onChange={(v) => setProfile({ ...profile, alt_mobile: v })} placeholder="98XXXXXXXX" />
            {error && <Alert kind="error">{error}</Alert>}
            {saved && <Alert kind="success">{t('saved')}</Alert>}
            <Button onClick={handleSave} disabled={busy} className="w-full">
              <User className="h-4 w-4" /> {t('save')}
            </Button>
          </div>
        )}
      </Card>

      <Card>
        <p className="text-sm leading-relaxed text-slate-300">{t('noOtpNote')}</p>
        <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
          <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {t('registerFirst')}
        </p>
      </Card>

      <Button variant="secondary" onClick={handleSignOut} className="w-full">
        <LogOut className="h-4 w-4" /> {t('signOut')}
      </Button>
    </div>
  );
}
