import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Наполнение БД демо-данными...');

  // Пользователи
  const admin = await prisma.user.upsert({
    where: { email: 'admin@autoservice.ru' },
    update: {},
    create: {
      email: 'admin@autoservice.ru',
      name: 'Администратор',
      role: 'ADMIN',
      passwordHash: await bcrypt.hash('admin123', 10),
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@autoservice.ru' },
    update: {},
    create: {
      email: 'manager@autoservice.ru',
      name: 'Иван Менеджеров',
      role: 'MANAGER',
      passwordHash: await bcrypt.hash('manager123', 10),
    },
  });

  const mechanic = await prisma.user.upsert({
    where: { email: 'mechanic@autoservice.ru' },
    update: {},
    create: {
      email: 'mechanic@autoservice.ru',
      name: 'Пётр Механиков',
      role: 'MECHANIC',
      passwordHash: await bcrypt.hash('mechanic123', 10),
    },
  });

  // Услуги
  const servicesData = [
    { title: 'Замена масла', price: 1500, durationMin: 45 },
    { title: 'Диагностика двигателя', price: 2500, durationMin: 90 },
    { title: 'Замена тормозных колодок', price: 3000, durationMin: 120 },
    { title: 'Шиномонтаж (4 колеса)', price: 2400, durationMin: 60 },
    { title: 'Развал-схождение', price: 3500, durationMin: 90 },
  ];
  const services = [];
  for (const s of servicesData) {
    services.push(await prisma.service.upsert({ where: { title: s.title }, update: {}, create: s }));
  }

  // Запчасти
  const partsData = [
    { sku: 'OIL-5W40-4L', name: 'Масло моторное 5W-40, 4 л', price: 3200, quantity: 25, minQuantity: 10 },
    { sku: 'BRK-PAD-F22', name: 'Колодки тормозные передние', price: 2800, quantity: 8, minQuantity: 10 },
    { sku: 'FLT-AIR-1234', name: 'Фильтр воздушный', price: 900, quantity: 40, minQuantity: 15 },
    { sku: 'BLD-WIPER-600', name: 'Щётка стеклоочистителя 600 мм', price: 550, quantity: 0, minQuantity: 10 },
  ];
  for (const p of partsData) {
    await prisma.part.upsert({
      where: { sku: p.sku },
      update: {},
      create: { ...p, stockType: p.quantity === 0 ? 'OUT' : p.quantity < p.minQuantity ? 'LOW' : 'IN_STOCK' },
    });
  }

  // Клиент + автомобиль + заявка
  const client = await prisma.client.upsert({
    where: { phone: '+79001234567' },
    update: {},
    create: { fullName: 'Сидор Сидоров', phone: '+79001234567', email: 'sidor@mail.ru' },
  });

  const car = await prisma.car.create({
    data: { clientId: client.id, brand: 'Toyota', model: 'Camry', year: 2019, plate: 'А123ВС77' },
  });

  await prisma.order.create({
    data: {
      clientId: client.id,
      carId: car.id,
      managerId: manager.id,
      problem: 'Стук в передней подвеске, требуется диагностика',
      status: 'IN_PROGRESS',
      jobs: {
        create: [
          { serviceId: services[1].id, mechanicId: mechanic.id },
          { serviceId: services[2].id, mechanicId: mechanic.id },
        ],
      },
    },
  });

  console.log(`Готово. Админ: ${admin.email} / admin123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
