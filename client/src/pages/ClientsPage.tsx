import { FormEvent, useEffect, useState } from 'react';
import { api, Client } from '../api/client';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ fullName: '', phone: '', email: '' });

  async function load() {
    const { data } = await api.get('/clients', { params: { search } });
    setClients(data.items);
  }

  useEffect(() => { load().catch(() => {}); }, [search]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await api.post('/clients', form);
    setForm({ fullName: '', phone: '', email: '' });
    load();
  }

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Клиенты</h1>
      <div className="card">
        <h3 style={{ marginBottom: 8 }}>Новый клиент</h3>
        <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input className="input" style={{ flex: 2 }} placeholder="ФИО" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <input className="input" style={{ flex: 1 }} placeholder="Телефон" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <input className="input" style={{ flex: 1 }} placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <button className="btn">Добавить</button>
        </form>
      </div>
      <div className="card">
        <input className="input" placeholder="Поиск по имени или телефону..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <table>
          <thead><tr><th>#</th><th>ФИО</th><th>Телефон</th><th>Email</th><th>Авто</th><th>Заявок</th></tr></thead>
          <tbody>
            {clients.map((c: any) => (
              <tr key={c.id}>
                <td>{c.id}</td><td>{c.fullName}</td><td>{c.phone}</td><td>{c.email ?? '—'}</td>
                <td>{c._count?.cars ?? 0}</td><td>{c._count?.orders ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
