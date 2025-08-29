import api, { authHeaders } from './api';

export async function loginRequest(email: string, password: string): Promise<{ token: string }> {
  const { data } = await api.post('/login', { email, password });
  return data;
}

export async function meRequest(token: string): Promise<{ id: number; name: string; email: string }> {
  const { data } = await api.get('/me', { headers: authHeaders(token) });
  return data;
}
