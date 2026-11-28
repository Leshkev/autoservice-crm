import { useEffect, useState } from 'react';
import { api, Order, OrderStatus } from '../api/client';

const STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: 'Новая',
  IN_PROGRESS: 'В работе',
  WAITING_PARTS: 'Ждёт запчасти',
  DONE: 'Выполнена',
  CANCELLED: 'Отменена',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | ''>('');

  async function load() {
    const { data } = await api.get<Order[]>('/orders', { params: filter ? { status: filter } : {} });
    setOrders(data);
  }

  useEffect(() => { load().catch(() => {}); }, [filter]);

  async function changeStatus(id: number, status: OrderStatus) {
    await api.patch(`/orders/${id}/status`, { status });
    load();
  }

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Заявки</h1>
      <div className="card">
        <select className="input" style={{ maxWidth: 240 }} value={filter} onChange={(e) => setFilter(e.target.value as OrderStatus | '')}>
          <option value="">Все статусы</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <table>
          <thead><tr><th>#</th><th>Клиент</th><th>Авто</th><th>Проблема</th><th>Статус</th><th>Сумма</th><th>Изменить</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.client.fullName}</td>
                <td>{o.car.brand} {o.car.model}</td>
                <td>{o.problem}</td>
                <td><span className={`badge ${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                <td>{Number(o.totalCost).toLocaleString('ru-RU')} ₽</td>
                <td>
                  <select defaultValue={o.status} onChange={(e) => changeStatus(o.id, e.target.value as OrderStatus)}>
                    {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
