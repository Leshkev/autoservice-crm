import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { authMiddleware, requireRole } from '../middleware/auth';
import { PartStockType, Role } from '@prisma/client';

const router = Router();
router.use(authMiddleware);

const partSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(2),
  price: z.number().nonnegative(),
  quantity: z.number().int().nonnegative().default(0),
  minQuantity: z.number().int().nonnegative().default(5),
});

function stockType(quantity: number, minQuantity: number): PartStockType {
  if (quantity <= 0) return PartStockType.OUT;
  if (quantity < minQuantity) return PartStockType.LOW;
  return PartStockType.IN_STOCK;
}

router.get('/', async (req, res) => {
  const search = String(req.query.search ?? '');
  const where = search
    ? { OR: [{ name: { contains: search, mode: 'insensitive' as const } }, { sku: { contains: search, mode: 'insensitive' as const } }] }
    : {};
  const parts = await prisma.part.findMany({ where, orderBy: { name: 'asc' } });
  res.json(parts);
});

// Позиции с низким остатком — для уведомлений на складе
router.get('/low-stock', async (_req, res) => {
  const parts = await prisma.part.findMany({ where: { stockType: { in: [PartStockType.LOW, PartStockType.OUT] } } });
  res.json(parts);
});

router.post('/', requireRole(Role.ADMIN, Role.MANAGER), async (req, res) => {
  const parsed = partSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные', details: parsed.error.flatten() });
  const data = parsed.data;
  const part = await prisma.part.create({ data: { ...data, stockType: stockType(data.quantity, data.minQuantity) } });
  res.status(201).json(part);
});

router.put('/:id', requireRole(Role.ADMIN, Role.MANAGER), async (req, res) => {
  const parsed = partSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Некорректные данные' });
  const existing = await prisma.part.findUnique({ where: { id: Number(req.params.id) } });
  if (!existing) return res.status(404).json({ error: 'Запчасть не найдена' });
  const quantity = parsed.data.quantity ?? existing.quantity;
  const minQuantity = parsed.data.minQuantity ?? existing.minQuantity;
  const part = await prisma.part.update({
    where: { id: existing.id },
    data: { ...parsed.data, stockType: stockType(quantity, minQuantity) },
  });
  res.json(part);
});

router.delete('/:id', requireRole(Role.ADMIN), async (req, res) => {
  await prisma.part.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
});

export default router;
