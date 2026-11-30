const TOKEN_KEY = 'cmsToken';

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
    // The old CMS stored the raw password here; never keep it around.
    localStorage.removeItem('adminPassword');
  } catch {
    // Storage blocked: the session simply lasts until the tab is closed.
  }
};

export class SessionExpiredError extends Error {}

const request = async (path, { method = 'GET', body, auth = true } = {}) => {
  const headers = {};
  if (auth && getToken()) headers.authorization = `Bearer ${getToken()}`;
  let payload = body;
  if (body && !(body instanceof FormData)) {
    headers['content-type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(path, { method, headers, body: payload });
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Periksa koneksi internet.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth) {
    setToken(null);
    throw new SessionExpiredError(data.error || 'Sesi berakhir. Silakan masuk lagi.');
  }
  if (!res.ok) throw new Error(data.error || `Terjadi kesalahan (HTTP ${res.status}).`);
  return data;
};

export const login = async (password) => {
  const { token } = await request('/api/login', { method: 'POST', body: { password }, auth: false });
  setToken(token);
};

export const logout = async () => {
  await request('/api/logout', { method: 'POST' }).catch(() => {});
  setToken(null);
};

export const checkSession = () => request('/api/session');

export const saveData = (data) => request('/api/data', { method: 'POST', body: data });

export const uploadFile = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const { url } = await request('/api/upload', { method: 'POST', body: form });
  return url;
};
