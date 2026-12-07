import { request } from './client';

export const authApi = {
  login: (username, password) => request('/auth/login', { method: 'POST', body: { username, password } }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/password', { method: 'POST', body: { currentPassword, newPassword } }),
};

export const systemApi = {
  health: () => request('/health'),
  /** { dataSource, database, serverVersion } — requires sign-in */
  info: () => request('/system'),
};

export const usersApi = {
  list: () => request('/users'),
  create: (user) => request('/users', { method: 'POST', body: user }),
  update: (id, patch) => request(`/users/${id}`, { method: 'PATCH', body: patch }),
};

const enc = encodeURIComponent;

export const tablesApi = {
  /** [{ id, name, dbTable, sourceFile, sourceRows, rowCount, columnCount, defaultColumns }] */
  list: () => request('/tables'),
  columns: (tableId) => request(`/tables/${enc(tableId)}/columns`),
  rows: (tableId, { search, columns, page, limit }, signal) =>
    request(`/tables/${enc(tableId)}/rows`, { method: 'POST', body: { search, columns, page, limit }, signal }),

  /** Downloads CSV for the current table + search + columns. Returns the row count. */
  async exportCsv(tableId, { search, columns }) {
    const res = await request(`/tables/${enc(tableId)}/export`, { method: 'POST', body: { search, columns }, raw: true });

    // Serverless backend: the CSV was written to S3; follow the short-lived presigned link.
    if ((res.headers.get('Content-Type') || '').includes('application/json')) {
      const { data } = await res.json();
      const a = Object.assign(document.createElement('a'), { href: data.url, rel: 'noopener' });
      document.body.appendChild(a);
      a.click();
      a.remove();
      return { count: data.count, name: data.filename };
    }

    const blob = await res.blob();
    const cd = res.headers.get('Content-Disposition') || '';
    const star = /filename\*=UTF-8''([^;]+)/.exec(cd)?.[1];
    const name = star ? decodeURIComponent(star) : /filename="([^"]+)"/.exec(cd)?.[1] || `${tableId}.csv`;
    const href = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    return { count: Number(res.headers.get('X-Total-Count')) || 0, name };
  },
};
