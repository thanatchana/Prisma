import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { books } from '../src/books/books.data.js';
import { equipments } from '../src/equipments/equipments.data.js';
import { menus } from '../src/menus/menus.data.js';
import { bookings } from '../src/bookings/bookings.data.js';
 
const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });
 
try {
  await prisma.$transaction(
    books.map((book) =>
      prisma.book.upsert({
        where: { id: book.id },
        create: book,
        update: {},
      }),
    ),
  );
  await prisma.$transaction(
    equipments.map((item) => prisma.equipment.upsert({
      where: { id: item.id },
      create: {
        ...item,
        assetCode: `EQ-${String(item.id).padStart(4, '0')}`,
        category: item.type,
        stock: item.status === 'available' ? 1 : 0,
      },
      update: {},
    })),
  );
  await prisma.$transaction(
    menus.map((item) => prisma.menu.upsert({
      where: { id: item.id },
      create: { ...item, sku: `MN-${String(item.id).padStart(4, '0')}` },
      update: {},
    })),
  );
  await prisma.$transaction(
    bookings.map((item) => prisma.booking.upsert({
      where: { id: item.id },
      create: { ...item, bookingCode: `BK-${String(item.id).padStart(4, '0')}`, date: new Date(`${item.date}T00:00:00.000Z`) },
      update: {},
    })),
  );
  console.log('ข้อมูลตั้งต้นพร้อมแล้ว', books.length + equipments.length + menus.length + bookings.length, 'รายการ');
} finally {
  await prisma.$disconnect();
}
