import { useState } from 'react';
import { Search, Smartphone, MapPin, WifiOff, Clock, ExternalLink } from 'lucide-react';
import { supabase, searchDevice, type SearchDeviceResult } from './supabase';
import { useLang } from './i18n';
const Button = ({ children, ...p }: any) => <button {...p}>{children}</button>;
const Card = ({ children, ...p }: any) => <div {...p}>{children}</div>;
const Input = ({ label, ...p }: any) => <label>{label}<input {...p} /></label>;
const Alert = ({ children }: any) => <div>{children}</div>;
const Badge = ({ children, ...p }: any) => <span {...p}>{children}</span>;
const formatDate = (d: any) => String(d ?? '');

type Mode = 'mobile' | 'imei';

export function SearchScreen({ onGoRegister }: { onGoRegister: () => void }) {
  const { t, lang } = useLang();
  const [mode, setMode] = useState<Mode>('mobile');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchDeviceResult | null>(null);
  const [searched, setSearched] = useState(false);

  async function handleSearch() {
    setBusy(true);
    setError(null);
    setResult(null);
    const { data, error } = await searchDevice(query.trim());
    if (error) {
      setError(error.message);
    } else {
      setResult(data ?? null);
      setSearched(true);
    }
    setBusy(false);
  }

  const valid = mode === 'mobile' ? query.replace(/\D/g, '').length >= 10 : query.replace(/\D/g, '').length === 15;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => { setMode('mobile'); setResult(null); setSearched(false); }}
          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-all ${
            mode === 'mobile' ? 'border-blue-500 bg-blue-600/20 text-blue-300' : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600'
          }`}
        >
          <Search className="h-4 w-4" /> {t('searchByMobile')}
        </button>
        <button
          onClick={() => { setMode('imei'); setResult(null); setSearched(false); }}
          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-all ${
            mode === 'imei' ? 'border-blue-500 bg-blue-600/20 text-blue-300' : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600'
          }`}
        >
          <Search className="h-4 w-4" /> {t('searchByImei')}
        </button>
      </div>

      <Card>
        <div className="space-y-3">
          {mode === 'mobile' ? (
            <Input
              label={t('enterMobile')}
              inputMode="tel"
              value={query}
              onChange={(v) => setQuery(v.replace(/[^\d+\s-]/g, ''))}
              placeholder="98XXXXXXXX"
            />
          ) : (
            <>
              <Input
                label={t('enterImei')}
                inputMode="numeric"
                maxLength={15}
                value={query}
                onChange={(v) => setQuery(v.replace(/\D/g, ''))}
                placeholder="123456789012345"
              />
              <p className="text-xs text-slate-500">{t('imeiHint')}</p>
            </>
          )}
          {error && <Alert kind="error">{error}</Alert>}
          <Button onClick={handleSearch} disabled={busy || !valid} className="w-full">
            {busy ? t('loading') : t('searchAction')}
          </Button>
        </div>
      </Card>

      {searched && !result && !error && <Alert kind="info">{t('notFound')}</Alert>}

      {result && (
        <Card className="border-emerald-500/30">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 font-semibold text-emerald-400">
              <Search className="h-4 w-4" /> {t('found')}
            </span>
            <Badge status={result.status} />
          </div>

          <div className="space-y-2 text-sm">
            <Row label={t('deviceInfo')} value={`${result.brand} ${result.model}`.trim()} />
            <Row label="IMEI" value={result.imei_masked} />
            <Row label={t('ownerInfo')} value={result.owner_name || '—'} />
            {result.last_seen_at && (
              <Row label={t('lastSeen')} value={formatDate(result.last_seen_at, lang) ?? ''} icon={<Clock className="h-3.5 w-3.5" />} />
            )}
          </div>

          {result.lat != null && result.lng != null && result.recorded_at ? (
            <div className="mt-4 rounded-xl border border-slate-700 bg-slate-950/60 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
                <MapPin className="h-4 w-4 text-blue-400" /> {t('lastLocation')}
              </div>
              <p className="mb-3 text-xs text-slate-400">
                {result.source === 'offline_network' ? t('offlineNote') : t('liveNote')}
              </p>
              <div className="overflow-hidden rounded-lg border border-slate-700">
                <iframe
                  title="map"
                  className="h-48 w-full"
                  loading="lazy"
                  src={`https://www.google.com/maps?q=${result.lat},${result.lng}&z=15&output=embed`}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                <span>{formatDate(result.recorded_at, lang)}</span>
                <a
                  className="flex items-center gap-1 font-medium text-blue-400 hover:text-blue-300"
                  href={`https://www.google.com/maps/search/?api=1&query=${result.lat},${result.lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> {t('mapView')}
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-300">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t('locationUnavailable')}</span>
            </div>
          )}

          <button onClick={onGoRegister} className="mt-4 flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300">
            <Smartphone className="h-3.5 w-3.5" /> {t('registerAction')}
          </button>
        </Card>
      )}

      <Alert kind="info">{t('disclaimer')}</Alert>
    </div>
  );
}

function Row({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-950/40 px-3 py-2">
      <span className="text-xs text-slate-400">{label}</span>
      <span className="flex items-center gap-1.5 text-right font-medium text-slate-100">
        {icon}
        {value}
      </span>
    </div>
  );
}
