import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth';
import { OrderStatus, Role } from '@prisma/client';

const router = Router();
router.use(authMiddleware);

const createOrderSchema = z.object({
  clientId: z.number().int().positive(),
  carId: z.number().int().positive(),
  problem: z.string().min(3),
  serviceIds: z.array(z.number().int().positive()).default([]),
  partItems: z
    .array(z.object({ partId: z.number().int().positive(), quantity: z.number().int().positive() }))
    .default([]),
});

const updateStatusSchema = z.object({ status: z.nativeEnum(OrderStatus) });

// Пересчёт итоговой стоимости заявки (услуги + запчасти)
async function recalcTotal(orderId: number): Promise<void> {
  const jobs = await prisma.job.findMany({ where: { orderId }, include: { service: true } });
  const parts = await prisma.orderPart.findMany({ where: { orderId }, include: { part: true } });
  const total =
    jobs.reduce((s, j) => s + Number(j.service.price), 0) +
    parts.reduce((s, p) => s + Number(p.part.price) * p.quantity, 0);
  await prisma.order.update({ where: { id: orderId }, data: { totalCost: total } });
}

router.get('/', async (req: AuthRequest, res) => {
  const status = req.query.status as OrderStatus | undefined;
  const orders = await prisma.order.findMany({
    where: status ? { status } : {},
    include: {
      client: { select: { id: true, fullName: true, phone: true } },
      car: { select: { id: true, brand: true, model: true, plate: true } },
      jobs: { include: { service: true, mechanic: { select: { id: true, name: true } } } },
      orderParts: { include: { part: { select: { id: true, name: true, price: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(orders);
});

router.get('/:id', async (req, res) => {
  const order = await prisma.order.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      client: true,
      car: true,
      manager: { select: { id: true, name: true } },
      jobs: { include: { service: true, mechanic: { select: { id: true, name: true } } } },
      orderParts: { include: { part: true } },
    },
  });
  if (!order) return res.status(404).json({ error: 'Заявка не найдена' });
  res.json(order);
});

router.post('/', requireRole(Role.ADMIN, Role.MANAGER), async (req: AuthRequest, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные', details: parsed.error.flatten() });

  const order = await prisma.order.create({
    data: {
      clientId: parsed.data.clientId,
      carId: parsed.data.carId,
      problem: parsed.data.problem,
      managerId: req.user?.sub,
      jobs: { create: parsed.data.serviceIds.map((serviceId) => ({ serviceId })) },
      orderParts: { create: parsed.data.partItems },
    },
  });
  await recalcTotal(order.id);
  res.status(201).json(order);
});

router.patch('/:id/status', requireRole(Role.ADMIN, Role.MANAGER, Role.MECHANIC), async (req, res) => {
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректный статус' });
  const order = await prisma.order.update({ where: { id: Number(req.params.id) }, data: { status: parsed.data.status } });
  res.json(order);
});

router.post('/:id/jobs', requireRole(Role.ADMIN, Role.MANAGER), async (req, res) => {
  const orderId = Number(req.params.id);
  const schema = z.object({ serviceId: z.number().int().positive(), mechanicId: z.number().int().positive().optional().nullable() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные' });
  const job = await prisma.job.create({ data: { orderId, ...parsed.data } });
  await recalcTotal(orderId);
  res.status(201).json(job);
});

router.post('/:id/parts', requireRole(Role.ADMIN, Role.MANAGER), async (req, res) => {
  const orderId = Number(req.params.id);
  const schema = z.object({ partId: z.number().int().positive(), quantity: z.number().int().positive() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные' });

  const part = await prisma.part.findUnique({ where: { id: parsed.data.partId } });
  if (!part) return res.status(404).json({ error: 'Запчасть не найдена' });
  if (part.quantity < parsed.data.quantity) return res.status(409).json({ error: 'Недостаточно запчастей на складе' });

  await prisma.$transaction([
    prisma.orderPart.create({ data: { orderId, ...parsed.data } }),
    prisma.part.update({ where: { id: part.id }, data: { quantity: { decrement: parsed.data.quantity } } }),
  ]);
  await recalcTotal(orderId);
  res.status(201).json({ ok: true });
});

router.delete('/:id', requireRole(Role.ADMIN), async (req, res) => {
  await prisma.order.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
});

export default router;
