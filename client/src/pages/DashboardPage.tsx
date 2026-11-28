import { useEffect, useState } from 'react';
import { api, Order } from '../api/client';

const STATUS_LABELS: Record<string, string> = {
  NEW: 'Новая',
  IN_PROGRESS: 'В работе',
  WAITING_PARTS: 'Ждёт запчасти',
  DONE: 'Выполнена',
  CANCELLED: 'Отменена',
};

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    api.get<Order[]>('/orders').then((r) => setOrders(r.data)).catch(() => {});
  }, []);

  const count = (s: string) => orders.filter((o) => o.status === s).length;
  const revenue = orders.filter((o) => o.status === 'DONE').reduce((sum, o) => sum + Number(o.totalCost), 0);

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Дашборд</h1>
      <div className="grid">
        <div className="card"><h3>Всего заявок</h3><p style={{ fontSize: 28 }}>{orders.length}</p></div>
        <div className="card"><h3>В работе</h3><p style={{ fontSize: 28 }}>{count('IN_PROGRESS')}</p></div>
        <div className="card"><h3>Новые</h3><p style={{ fontSize: 28 }}>{count('NEW')}</p></div>
        <div className="card"><h3>Выручка (выполнено)</h3><p style={{ fontSize: 28 }}>{revenue.toLocaleString('ru-RU')} ₽</p></div>
      </div>
      <div className="card">
        <h3 style={{ marginBottom: 8 }}>Последние заявки</h3>
        <table>
          <thead>
            <tr><th>#</th><th>Клиент</th><th>Авто</th><th>Статус</th><th>Сумма</th></tr>
          </thead>
          <tbody>
            {orders.slice(0, 10).map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.client.fullName}</td>
                <td>{o.car.brand} {o.car.model}</td>
                <td><span className={`badge ${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                <td>{Number(o.totalCost).toLocaleString('ru-RU')} ₽</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
