import api, { authHeaders } from './api';
import type { Vehicle } from '@/types';

export async function listVehicles(token: string, q?: string): Promise<Vehicle[]> {
  const params = q ? { q } : undefined;
  const { data } = await api.get('/vehicles', {
    headers: authHeaders(token),
    params,
  });
  return data;
}
