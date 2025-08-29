import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE as string,
});

export function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export default api;
