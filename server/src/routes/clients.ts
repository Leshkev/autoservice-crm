import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authMiddleware, requireRole } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();
router.use(authMiddleware);

const clientSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(5),
  email: z.string().email().optional().nullable(),
  notes: z.string().optional().nullable(),
});

// Список клиентов с поиском и пагинацией
router.get('/', async (req, res) => {
  const search = String(req.query.search ?? '');
  const page = Math.max(1, Number(req.query.page ?? 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));

  const where = search
    ? {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' as const } },
          { phone: { contains: search } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.client.findMany({ where, skip: (page - 1) * limit, take: limit, include: { _count: { select: { cars: true, orders: true } } }, orderBy: { createdAt: 'desc' } }),
    prisma.client.count({ where }),
  ]);

  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

router.get('/:id', async (req, res) => {
  const client = await prisma.client.findUnique({
    where: { id: Number(req.params.id) },
    include: { cars: true, orders: { include: { jobs: { include: { service: true } } } } },
  });
  if (!client) return res.status(404).json({ error: 'Клиент не найден' });
  res.json(client);
});

router.post('/', requireRole(Role.ADMIN, Role.MANAGER), async (req, res) => {
  const parsed = clientSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные', details: parsed.error.flatten() });
  try {
    const client = await prisma.client.create({ data: parsed.data });
    res.status(201).json(client);
  } catch {
    res.status(409).json({ error: 'Клиент с таким телефоном уже существует' });
  }
});

router.put('/:id', requireRole(Role.ADMIN, Role.MANAGER), async (req, res) => {
  const parsed = clientSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные' });
  const client = await prisma.client.update({ where: { id: Number(req.params.id) }, data: parsed.data });
  res.json(client);
});

router.delete('/:id', requireRole(Role.ADMIN), async (req, res) => {
  await prisma.client.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
});

export default router;
