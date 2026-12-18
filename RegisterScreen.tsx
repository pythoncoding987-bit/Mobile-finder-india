import { useEffect, useState } from 'react';
import { Smartphone, Upload, Trash2, FileText, CheckCircle2, MapPin } from 'lucide-react';
import { supabase, type DeviceRecord, getSignedBillUrl } from './supabase';
import { useAuth } from './lib/auth';
import { useLang } from './lib/i18n';
const Button = ({ children, ...p }: any) => <button {...p}>{children}</button>;
const Card = ({ children, ...p }: any) => <div {...p}>{children}</div>;
const Input = ({ label, ...p }: any) => <label>{label}<input {...p} /></label>;
const Alert = ({ children }: any) => <div>{children}</div>;
const Badge = ({ children, ...p }: any) => <span {...p}>{children}</span>;
const SectionTitle = ({ children, ...p }: any) => <h2 {...p}>{children}</h2>;
const Spinner = () => <div>Loading...</div>;
const formatDate = (d: any) => String(d ?? '');

export function RegisterScreen() {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const [imei, setImei] = useState('');
  const [mobile, setMobile] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [billFile, setBillFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [devices, setDevices] = useState<DeviceRecord[] | null>(null);
  const [consent, setConsent] = useState(false);

  async function loadDevices() {
    const { data } = await supabase.from('devices').select('*').order('created_at', { ascending: false });
    setDevices(data ?? []);
  }

  useEffect(() => {
    loadDevices();
    supabase.from('profiles').select('consent_location').maybeSingle().then(({ data }) => setConsent(data?.consent_location ?? false));
  }, []);

  async function handleRegister() {
    const cleanImei = imei.replace(/\D/g, '');
    if (cleanImei.length !== 15) {
      setError('IMEI must be exactly 15 digits');
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(false);

    let billPath: string | null = null;
    if (billFile && user) {
      const ext = billFile.name.split('.').pop() ?? 'pdf';
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('bills').upload(path, billFile);
      if (upErr) {
        setError(upErr.message);
        setBusy(false);
        return;
      }
      billPath = path;
    }

    const { error: insErr } = await supabase.from('devices').insert({
      imei: cleanImei,
      mobile_number: mobile.trim(),
      brand: brand.trim(),
      model: model.trim(),
      bill_path: billPath,
      status: 'offline',
    });

    if (insErr) {
      setError(insErr.message);
    } else {
      setSuccess(true);
      setImei('');
      setMobile('');
      setBrand('');
      setModel('');
      setBillFile(null);
      await loadDevices();
    }
    setBusy(false);
  }

  async function handleDelete(id: string) {
    await supabase.from('devices').delete().eq('id', id);
    await loadDevices();
  }

  async function pingLocation(deviceId: string) {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await supabase.from('location_pings').insert({
          device_id: deviceId,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          source: 'live',
        });
        await supabase
          .from('devices')
          .update({ status: 'online', last_seen_at: new Date().toISOString() })
          .eq('id', deviceId);
        await loadDevices();
      },
      () => setError('Location permission denied or unavailable'),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>{t('registerDevice')}</SectionTitle>
        <div className="space-y-3">
          <Input label={t('imei')} inputMode="numeric" maxLength={15} value={imei} onChange={(v) => setImei(v.replace(/\D/g, ''))} placeholder="123456789012345" />
          <p className="-mt-2 text-xs text-slate-500">{t('imeiHint')}</p>
          <Input label={t('deviceMobile')} inputMode="tel" value={mobile} onChange={setMobile} placeholder="98XXXXXXXX" />
          <Input label={t('brand')} value={brand} onChange={setBrand} placeholder="Samsung, Xiaomi…" />
          <Input label={t('model')} value={model} onChange={setModel} placeholder="Galaxy A54…" />
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-slate-300 transition-colors hover:border-blue-500/50">
            <Upload className="h-4 w-4 text-blue-400" />
            <span className="flex-1 truncate">{billFile ? billFile.name : t('uploadBill')}</span>
            <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => setBillFile(e.target.files?.[0] ?? null)} />
          </label>
          {error && <Alert kind="error">{error}</Alert>}
          {success && <Alert kind="success">{t('saved')}</Alert>}
          <Button onClick={handleRegister} disabled={busy || imei.length !== 15} className="w-full">
            <Smartphone className="h-4 w-4" /> {busy ? t('loading') : t('registerAction')}
          </Button>
        </div>
      </Card>

      <Card>
        <SectionTitle>{t('myDevices')}</SectionTitle>
        {devices === null ? (
          <Spinner />
        ) : devices.length === 0 ? (
          <p className="text-sm text-slate-400">{t('noDevices')}</p>
        ) : (
          <div className="space-y-3">
            {devices.map((d) => (
              <DeviceCard key={d.id} device={d} lang={lang} onDelete={handleDelete} onPing={pingLocation} consent={consent} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function DeviceCard({ device, lang, onDelete, onPing, consent }: { device: DeviceRecord; lang: string; onDelete: (id: string) => void; onPing: (id: string) => void; consent: boolean }) {
  const { t } = useLang();
  const [billUrl, setBillUrl] = useState<string | null>(null);

  async function openBill() {
    if (device.bill_path) setBillUrl(await getSignedBillUrl(device.bill_path));
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/40 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold text-white">
          <Smartphone className="h-4 w-4 text-blue-400" />
          {`${device.brand} ${device.model}`.trim() || 'Device'}
        </span>
        <Badge status={device.status} />
      </div>
      <div className="space-y-1 text-xs text-slate-400">
        <p>IMEI: {device.imei}</p>
        {device.mobile_number && <p>{device.mobile_number}</p>}
        {device.last_seen_at && <p>{t('lastSeen')}: {formatDate(device.last_seen_at, lang)}</p>}
      </div>
      <div className="mt-2 flex items-center gap-3">
        {consent && (
          <button onClick={() => onPing(device.id)} className="flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300">
            <MapPin className="h-3.5 w-3.5" /> {t('pingNow')}
          </button>
        )}
        {device.bill_path && (
          <button onClick={openBill} className="flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300">
            <FileText className="h-3.5 w-3.5" /> {t('viewBill')}
          </button>
        )}
        <button onClick={() => onDelete(device.id)} className="ml-auto flex items-center gap-1 text-xs font-medium text-red-400 hover:text-red-300">
          <Trash2 className="h-3.5 w-3.5" /> {t('deleteDevice')}
        </button>
      </div>
      {billUrl && (
        <a href={billUrl} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-1 text-xs text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" /> {t('billUploaded')}
        </a>
      )}
    </div>
  );
}
