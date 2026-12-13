// Thin wrapper around fetch: always returns parsed JSON or throws an Error with a readable message
async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.details ? data.details.join('. ') : data.error || 'Something went wrong';
    throw new Error(msg);
  }
  return data;
}

const toQuery = (f) => {
  const p = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v && p.set(k, v));
  return p.toString();
};

export const api = {
  categories: () => request('/api/expenses/categories'),
  list: (filters) => request(`/api/expenses?${toQuery(filters)}`),
  summary: (filters) => request(`/api/expenses/summary?${toQuery(filters)}`),
  create: (body) => request('/api/expenses', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/api/expenses/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id) => request(`/api/expenses/${id}`, { method: 'DELETE' }),
};
