import axios from 'axios';

export const api = axios.create({ baseURL: '/api' });

// Автоматически добавляем JWT-токен к каждому запросу
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// При 401 — перенаправляем на страницу логина
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export interface Client {
  id: number;
  fullName: string;
  phone: string;
  email?: string | null;
}

export interface Car {
  id: number;
  clientId: number;
  brand: string;
  model: string;
  year: number;
  plate?: string | null;
}

export type OrderStatus = 'NEW' | 'IN_PROGRESS' | 'WAITING_PARTS' | 'DONE' | 'CANCELLED';

export interface Order {
  id: number;
  status: OrderStatus;
  problem: string;
  totalCost: number;
  client: Pick<Client, 'id' | 'fullName' | 'phone'>;
  car: Pick<Car, 'id' | 'brand' | 'model' | 'plate'>;
  jobs: { id: number; service: { title: string; price: number } }[];
}

export interface Service {
  id: number;
  title: string;
  price: number;
  durationMin: number;
  isActive: boolean;
}

export interface Part {
  id: number;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  stockType: 'IN_STOCK' | 'LOW' | 'OUT';
}
