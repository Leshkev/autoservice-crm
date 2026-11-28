import { FormEvent, useEffect, useState } from 'react';
import { api, Service } from '../api/client';

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [form, setForm] = useState({ title: '', price: '', durationMin: '60' });

  async function load() {
    const { data } = await api.get<Service[]>('/services');
    setServices(data);
  }

  useEffect(() => { load().catch(() => {}); }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await api.post('/services', {
      title: form.title,
      price: Number(form.price),
      durationMin: Number(form.durationMin),
    });
    setForm({ title: '', price: '', durationMin: '60' });
    load();
  }

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Услуги</h1>
      <div className="card">
        <h3 style={{ marginBottom: 8 }}>Новая услуга</h3>
        <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input className="input" style={{ flex: 2 }} placeholder="Название" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input className="input" style={{ flex: 1 }} type="number" min="0" placeholder="Цена, ₽" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          <input className="input" style={{ flex: 1 }} type="number" min="5" placeholder="Длит., мин" value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: e.target.value })} />
          <button className="btn">Добавить</button>
        </form>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>#</th><th>Название</th><th>Цена</th><th>Длительность</th><th>Активна</th></tr></thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td><td>{s.title}</td>
                <td>{Number(s.price).toLocaleString('ru-RU')} ₽</td>
                <td>{s.durationMin} мин</td>
                <td>{s.isActive ? '✅' : '⛔'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
