import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type DeviceStatus = 'online' | 'offline' | 'location_unavailable';

export interface SearchDeviceResult {
  device_id: string;
  brand: string;
  model: string;
  imei_masked: string;
  mobile_masked: string;
  status: DeviceStatus;
  last_seen_at: string | null;
  lat: number | null;
  lng: number | null;
  source: 'live' | 'offline_network' | 'manual' | null;
  recorded_at: string | null;
  owner_name: string;
}

export interface DeviceRecord {
  id: string;
  imei: string;
  mobile_number: string;
  brand: string;
  model: string;
  status: DeviceStatus;
  last_seen_at: string | null;
  bill_path: string | null;
  created_at: string;
}

export async function searchDevice(query: string) {
  return supabase.rpc('search_device', { p_query: query }).maybeSingle<SearchDeviceResult>();
}

export async function getSignedBillUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from('bills').createSignedUrl(path, 300);
  if (error) return null;
  return data?.signedUrl ?? null;
}
