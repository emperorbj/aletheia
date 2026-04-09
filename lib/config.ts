// Set EXPO_PUBLIC_API_URL in .env — e.g. https://apologia-db.onrender.com (no trailing slash)
const raw = process.env.EXPO_PUBLIC_API_URL ?? 'https://apologia-db.onrender.com';
export const API_BASE_URL = raw.replace(/\/$/, '');

export const TOKEN_KEY = 'apologia_token';
