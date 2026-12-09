import { INestApplication, VersioningType } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('Zod validation (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('coerces and defaults valid book query parameters', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/books?page=1&limit=3')
      .expect(200);

    expect(response.body.meta).toEqual({
      page: 1,
      limit: 3,
      total: 10,
      totalPages: 4,
    });
  });

  it('returns the standard error shape for invalid book query values', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/books?page=0')
      .expect(400);

    expect(response.body).toMatchObject({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
    });
    expect(response.body.errors).toContainEqual(
      expect.objectContaining({ field: 'page' }),
    );
  });

  it('reports both a missing book title and an invalid price', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/books')
      .send({
        author: 'ผู้ทดสอบ',
        category: 'programming',
        price: -1,
        year: 2567,
      })
      .expect(400);

    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'title' }),
        expect.objectContaining({ field: 'price' }),
      ]),
    );
  });

  it('ignores a submitted book id and assigns its own identifier', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/books')
      .send({
        id: 1,
        title: 'ทดสอบ',
        author: 'ผู้ทดสอบ',
        category: 'programming',
        price: 100,
        year: 2567,
      })
      .expect(201);

    expect(response.body.id).toBe(11);
  });

  it('filters equipment by the worksheet category field', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/equipments?category=laptop')
      .expect(200);

    expect(response.body.data).toHaveLength(4);
    expect(response.body.data.every((item) => item.type === 'laptop')).toBe(
      true,
    );
  });

  it('filters menus by category', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/menus?category=drink')
      .expect(200);

    expect(response.body.data).toHaveLength(2);
    expect(response.body.data.every((item) => item.category === 'drink')).toBe(
      true,
    );
  });

  it('rejects an empty PATCH body', async () => {
    const response = await request(app.getHttpServer())
      .patch('/v1/books/3')
      .send({})
      .expect(400);

    expect(response.body.errors).toContainEqual(
      expect.objectContaining({
        message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
      }),
    );
  });

  it('reports an unknown id and an empty update for a book PATCH', async () => {
    const response = await request(app.getHttpServer())
      .patch('/v1/books/3')
      .send({ id: 99 })
      .expect(400);

    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'id' }),
        expect.objectContaining({
          message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
        }),
      ]),
    );
  });

  it('enforces equipment cross-field rules', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/equipments')
      .send({
        name: 'อุปกรณ์ซ่อม',
        type: 'laptop',
        status: 'repair',
        pricePerDay: 100,
        year: 2567,
      })
      .expect(400);

    expect(response.body.errors).toContainEqual(
      expect.objectContaining({ field: 'pricePerDay' }),
    );
  });

  it('validates equipment PATCH against the existing repair status', async () => {
    const response = await request(app.getHttpServer())
      .patch('/v1/equipments/8')
      .send({ pricePerDay: 100 })
      .expect(400);

    expect(response.body.errors).toContainEqual(
      expect.objectContaining({ field: 'pricePerDay' }),
    );
  });

  it('enforces menu cross-field rules', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/menus')
      .send({
        name: 'ชาเผ็ด',
        shop: 'ร้านทดสอบ',
        category: 'drink',
        price: 50,
        spicyLevel: 1,
      })
      .expect(400);

    expect(response.body.errors).toContainEqual(
      expect.objectContaining({ field: 'spicyLevel' }),
    );
  });

  it('validates menu PATCH against the existing category', async () => {
    const response = await request(app.getHttpServer())
      .patch('/v1/menus/7')
      .send({ spicyLevel: 1 })
      .expect(400);

    expect(response.body.errors).toContainEqual(
      expect.objectContaining({ field: 'spicyLevel' }),
    );
  });

  it('rejects impossible calendar dates in booking queries', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/bookings?date=2026-02-31')
      .expect(400);

    expect(response.body.errors).toContainEqual(
      expect.objectContaining({ field: 'date' }),
    );
  });

  it('enforces booking end-time rules', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({
        room: 'R301',
        bookedBy: 'ผู้จองทดสอบ',
        date: '2026-12-12',
        startHour: 18,
        hours: 4,
      })
      .expect(400);

    expect(response.body.errors).toContainEqual(
      expect.objectContaining({ field: 'hours' }),
    );
  });

  it('validates booking PATCH against the existing duration', async () => {
    const response = await request(app.getHttpServer())
      .patch('/v1/bookings/5')
      .send({ startHour: 18 })
      .expect(400);

    expect(response.body.errors).toContainEqual(
      expect.objectContaining({ field: 'hours' }),
    );
  });

  it('keeps ParseIntPipe route parameter errors in Nest format', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/books/abc')
      .expect(400);

    expect(response.body).toMatchObject({
      statusCode: 400,
      error: 'Bad Request',
    });
    expect(response.body.errors).toBeUndefined();
  });
});
