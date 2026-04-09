import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_BASE_URL, TOKEN_KEY } from '@/lib/config';


export async function api(path: string, init: RequestInit = {}) {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  const url = `${API_BASE_URL}${path}`;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };

  if (init.body != null && headers['Content-Type'] == null) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(url, { ...init, headers });
}

/** signup / login — no Bearer header */
export async function apiPublic(path: string, init: RequestInit = {}) {
  const url = `${API_BASE_URL}${path}`;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };

  return fetch(url, { ...init, headers });
}
