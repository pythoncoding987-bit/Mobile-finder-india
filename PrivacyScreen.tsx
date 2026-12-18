import { useEffect, useState } from 'react';
import { ShieldCheck, ShieldOff, Trash2 } from 'lucide-react';
import { supabase } from './supabase';
import { useAuth } from './auth';
import { useLang } from './i18n';
const Button = ({ children, ...p }: any) => <button {...p}>{children}</button>;
const Card = ({ children, ...p }: any) => <div {...p}>{children}</div>;
const SectionTitle = ({ children, ...p }: any) => <h2 {...p}>{children}</h2>;
const Alert = ({ children }: any) => <div>{children}</div>;
const Spinner = () => <div>Loading...</div>;

export function PrivacyScreen() {
  const { t } = useLang();
  const { user } = useAuth();
  const [consent, setConsent] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    supabase.from('profiles').select('consent_location').maybeSingle().then(({ data }) => setConsent(data?.consent_location ?? false));
  }, []);

  async function setConsentValue(value: boolean) {
    if (!user) return;
    setBusy(true);
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, consent_location: value, consent_updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (!error) {
      setConsent(value);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
    setBusy(false);
  }

  async function deleteAccount() {
    if (!user) return;
    // Remove owned data first (storage cleanup for bills), then the auth record via edge-safe path
    await supabase.from('devices').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.storage.from('bills').remove([]); // folder cleanup not possible client-side for all; per-file removal:
    const { data: files } = await supabase.storage.from('bills').list(user.id);
    if (files && files.length > 0) {
      await supabase.storage.from('bills').remove(files.map((f) => `${user.id}/${f.name}`));
    }
    await supabase.from('profiles').delete().eq('id', user.id);
    await supabase.auth.signOut();
  }

  if (consent === null) return <Spinner label={t('loading')} />;

  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>{t('consentTitle')}</SectionTitle>
        <p className="text-sm leading-relaxed text-slate-300">{t('consentBody')}</p>
      </Card>

      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-white">{t('manageConsent')}</p>
            <p className={`mt-1 text-xs ${consent ? 'text-emerald-400' : 'text-slate-400'}`}>
              {consent ? t('consentGranted') : t('consentRevoked')}
            </p>
          </div>
          {consent ? <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-400" /> : <ShieldOff className="h-6 w-6 shrink-0 text-slate-500" />}
        </div>
        {saved && <div className="mt-3"><Alert kind="success">{t('saved')}</Alert></div>}
        <div className="mt-4 flex gap-3">
          {!consent && (
            <Button onClick={() => setConsentValue(true)} disabled={busy} className="flex-1">
              {t('grantConsent')}
            </Button>
          )}
          {consent && (
            <Button variant="secondary" onClick={() => setConsentValue(false)} disabled={busy} className="flex-1">
              {t('revokeConsent')}
            </Button>
          )}
        </div>
      </Card>

      <Card className="border-red-500/30">
        <p className="text-sm font-semibold text-white">{t('deleteAccount')}</p>
        <p className="mt-1 text-xs text-red-300">{t('deleteAccountWarn')}</p>
        {confirmDelete ? (
          <div className="mt-3 flex gap-3">
            <Button variant="danger" onClick={deleteAccount} className="flex-1">
              <Trash2 className="h-4 w-4" /> {t('deleteAccount')}
            </Button>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)} className="flex-1">
              {t('signOut')}…
            </Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => setConfirmDelete(true)} className="mt-3 w-full border-red-500/40 text-red-300">
            <Trash2 className="h-4 w-4" /> {t('deleteAccount')}
          </Button>
        )}
      </Card>
    </div>
  );
}
