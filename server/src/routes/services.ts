import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authMiddleware, requireRole } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();
router.use(authMiddleware);

const serviceSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional().nullable(),
  price: z.number().nonnegative(),
  durationMin: z.number().int().positive().default(60),
  isActive: z.boolean().default(true),
});

router.get('/', async (_req, res) => {
  const services = await prisma.service.findMany({ orderBy: { title: 'asc' } });
  res.json(services);
});

router.post('/', requireRole(Role.ADMIN), async (req, res) => {
  const parsed = serviceSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные', details: parsed.error.flatten() });
  const service = await prisma.service.create({ data: parsed.data });
  res.status(201).json(service);
});

router.put('/:id', requireRole(Role.ADMIN), async (req, res) => {
  const parsed = serviceSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные' });
  const service = await prisma.service.update({ where: { id: Number(req.params.id) }, data: parsed.data });
  res.json(service);
});

router.delete('/:id', requireRole(Role.ADMIN), async (req, res) => {
  // Деактивируем вместо удаления, чтобы не ломать историю работ
  await prisma.service.update({ where: { id: Number(req.params.id) }, data: { isActive: false } });
  res.status(204).end();
});

export default router;
