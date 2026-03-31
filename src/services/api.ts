const API_BASE_URL = '/api';

async function request(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `API Request failed: ${response.statusText}`);
  }

  return response.json();
}

export const api = {
  auth: {
    login: (credentials: any) => request('/login', { method: 'POST', body: JSON.stringify(credentials) }),
  },
  customers: {
    list: () => request('/customers'),
    create: (data: any) => request('/customers', { method: 'POST', body: JSON.stringify(data) }),
  },
  bills: {
    list: () => request('/bills'),
    get: (id: string) => request(`/bills/${id}`),
    search: (phone: string) => request(`/bills/search?phone=${phone}`),
    barcode: (code: string) => request(`/bills/barcode/${code}`),
    create: (data: any) => request('/bills', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request(`/bills/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request(`/bills/${id}`, { method: 'DELETE' }),
  },
  settings: {
    get: () => request('/settings'),
    update: (data: any) => request('/settings', { method: 'POST', body: JSON.stringify(data) }),
  },
  products: {
    list: () => request('/products'),
    create: (data: any) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request(`/products/${id}`, { method: 'DELETE' }),
  },
  sales: {
    list: () => request('/sales'),
    create: (data: any) => request('/sales', { method: 'POST', body: JSON.stringify(data) }),
  },
  trash: {
    bills: () => request('/trash/bills'),
    products: () => request('/trash/products'),
    restore: (type: 'bill' | 'product', id: string) => request(`/trash/restore/${type}/${id}`, { method: 'POST' }),
    permanent: (type: 'bill' | 'product', id: string) => request(`/trash/permanent/${type}/${id}`, { method: 'DELETE' }),
  }
};
