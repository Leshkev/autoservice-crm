import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authMiddleware, requireRole } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();
router.use(authMiddleware);

const carSchema = z.object({
  clientId: z.number().int().positive(),
  brand: z.string().min(2),
  model: z.string().min(1),
  year: z.number().int().min(1950).max(new Date().getFullYear() + 1),
  vin: z.string().length(17).optional().nullable(),
  plate: z.string().optional().nullable(),
});

router.get('/', async (req, res) => {
  const clientId = req.query.clientId ? Number(req.query.clientId) : undefined;
  const cars = await prisma.car.findMany({
    where: clientId ? { clientId } : {},
    include: { client: { select: { id: true, fullName: true, phone: true } } },
  });
  res.json(cars);
});

router.post('/', requireRole(Role.ADMIN, Role.MANAGER), async (req, res) => {
  const parsed = carSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные', details: parsed.error.flatten() });
  const car = await prisma.car.create({ data: parsed.data });
  res.status(201).json(car);
});

router.put('/:id', requireRole(Role.ADMIN, Role.MANAGER), async (req, res) => {
  const parsed = carSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные' });
  const car = await prisma.car.update({ where: { id: Number(req.params.id) }, data: parsed.data });
  res.json(car);
});

router.delete('/:id', requireRole(Role.ADMIN), async (req, res) => {
  await prisma.car.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
});

export default router;
