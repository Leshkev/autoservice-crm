import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PrismaClient } from '@prisma/client';
import authRouter from './routes/auth';
import clientsRouter from './routes/clients';
import carsRouter from './routes/cars';
import ordersRouter from './routes/orders';
import servicesRouter from './routes/services';
import partsRouter from './routes/parts';

export const prisma = new PrismaClient();

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRouter);
app.use('/api/clients', clientsRouter);
app.use('/api/cars', carsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/services', servicesRouter);
app.use('/api/parts', partsRouter);

// Единый обработчик ошибок
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`API запущен на http://localhost:${PORT}`);
});
