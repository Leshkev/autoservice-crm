import { FormEvent, useEffect, useState } from 'react';
import { api, Part } from '../api/client';

const STOCK_LABELS: Record<string, string> = {
  IN_STOCK: 'В наличии',
  LOW: 'Мало',
  OUT: 'Нет',
};

export default function PartsPage() {
  const [parts, setParts] = useState<Part[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ sku: '', name: '', price: '', quantity: '0' });

  async function load() {
    const { data } = await api.get<Part[]>('/parts', { params: { search } });
    setParts(data);
  }

  useEffect(() => { load().catch(() => {}); }, [search]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await api.post('/parts', {
      sku: form.sku,
      name: form.name,
      price: Number(form.price),
      quantity: Number(form.quantity),
    });
    setForm({ sku: '', name: '', price: '', quantity: '0' });
    load();
  }

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Склад запчастей</h1>
      <div className="card">
        <h3 style={{ marginBottom: 8 }}>Новая позиция</h3>
        <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input className="input" style={{ flex: 1 }} placeholder="Артикул (SKU)" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
          <input className="input" style={{ flex: 2 }} placeholder="Название" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="input" style={{ flex: 1 }} type="number" min="0" placeholder="Цена, ₽" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          <input className="input" style={{ flex: 1 }} type="number" min="0" placeholder="Кол-во" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          <button className="btn">Добавить</button>
        </form>
      </div>
      <div className="card">
        <input className="input" placeholder="Поиск по названию или артикулу..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <table>
          <thead><tr><th>Артикул</th><th>Название</th><th>Цена</th><th>Остаток</th><th>Статус</th></tr></thead>
          <tbody>
            {parts.map((p) => (
              <tr key={p.id}>
                <td>{p.sku}</td><td>{p.name}</td>
                <td>{Number(p.price).toLocaleString('ru-RU')} ₽</td>
                <td>{p.quantity}</td>
                <td><span className={`badge ${p.stockType}`}>{STOCK_LABELS[p.stockType]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
