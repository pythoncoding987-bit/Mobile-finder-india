import { useEffect, useState } from 'react';
import { Search, Smartphone, ShieldCheck, Settings, MapPin, Wifi, WifiOff, SmartphoneCharging } from 'lucide-react';
import { supabase, type DeviceRecord } from './supabase';
import { useAuth } from './auth';
import { useLang } from './i18n';
[12/18, 2:57 PM] Vidhan: const Card = ({ children, ...p }: any) => <div {...p}>{children}</div>;
[12/18, 2:57 PM] Vidhan: const SectionTitle = ({ children, ...p }: any) => <h2 {...p}>{children}</h2>;
[12/18, 2:58 PM] Vidhan: const Badge = ({ children, ...p }: any) => <span {...p}>{children}</span>;
[12/18, 2:58 PM] Vidhan: const Spinner = () => <div>Loading...</div>;

export function DashboardScreen({ onGo }: { onGo: (tab: 'search' | 'register' | 'privacy' | 'account') => void }) {
  const { t } = useLang();
  const { user } = useAuth();
  const [devices, setDevices] = useState<DeviceRecord[] | null>(null);

  useEffect(() => {
    supabase.from('devices').select('*').order('created_at', { ascending: false }).then(({ data }) => setDevices(data ?? []));
  }, []);

  const tools = [
    { icon: Search, label: t('quickSearch'), tab: 'search' as const, accent: 'from-blue-600 to-blue-800' },
    { icon: Smartphone, label: t('quickRegister'), tab: 'register' as const, accent: 'from-emerald-600 to-emerald-800' },
    { icon: ShieldCheck, label: t('quickPrivacy'), tab: 'privacy' as const, accent: 'from-amber-600 to-amber-800' },
    { icon: Settings, label: t('quickAccount'), tab: 'account' as const, accent: 'from-slate-600 to-slate-800' },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 p-5 shadow-lg shadow-blue-950/50">
        <p className="text-xs font-medium uppercase tracking-wider text-blue-200">{t('appName')}</p>
        <h1 className="mt-1 text-xl font-bold text-white">{t('tagline')}</h1>
        <button
          onClick={() => onGo('search')}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
        >
          <Search className="h-4 w-4" /> {t('quickSearch')}
        </button>
      </div>

      <div>
        <SectionTitle>{t('tools')}</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {tools.map(({ icon: Icon, label, tab, accent }) => (
            <button
              key={tab}
              onClick={() => onGo(tab)}
              className="flex flex-col items-start gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-left transition-all hover:border-slate-600 active:scale-[0.98]"
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${accent}`}>
                <Icon className="h-5 w-5 text-white" />
              </span>
              <span className="text-sm font-semibold text-slate-100">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <Card>
        <SectionTitle>{t('myDevices')}</SectionTitle>
        {devices === null ? (
          <Spinner />
        ) : devices.length === 0 ? (
          <p className="text-sm text-slate-400">{t('noDevices')}</p>
        ) : (
          <div className="space-y-2">
            {devices.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-xl bg-slate-950/40 px-3 py-2.5">
                <span className="flex items-center gap-2 text-sm font-medium text-slate-100">
                  {d.status === 'online' ? <Wifi className="h-4 w-4 text-emerald-400" /> : d.status === 'offline' ? <WifiOff className="h-4 w-4 text-slate-500" /> : <SmartphoneCharging className="h-4 w-4 text-amber-400" />}
                  {`${d.brand} ${d.model}`.trim() || 'Device'}
                </span>
                <Badge status={d.status} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <p className="px-1 text-xs leading-relaxed text-slate-500">{t('disclaimer')}</p>
    </div>
  );
}
