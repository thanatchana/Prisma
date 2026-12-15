import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { mapPrismaError } from '../common/prisma-error.js';
import type { Booking } from './bookings.data.js';
import type {
  CreateBookingDto, QueryBookingsDto, UpdateBookingDto,
} from './schemas/booking.schema.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ room, date, page, limit }: QueryBookingsDto) {
    const where = {
      ...(room ? { room } : {}),
      ...(date ? { date: new Date(`${date}T00:00:00.000Z`) } : {}),
    };
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.booking.count({ where }),
      this.prisma.booking.findMany({
        where, skip: (page - 1) * limit, take: limit, orderBy: { id: 'asc' },
      }),
    ]);
    return {
      data: rows.map((row) => this.toResponse(row)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async search(keyword: string): Promise<Booking[]> {
    const rows = await this.prisma.booking.findMany({
      where: { bookedBy: { contains: keyword } }, orderBy: { id: 'asc' },
    });
    return rows.map((row) => this.toResponse(row));
  }

  async findOne(id: number): Promise<Booking> {
    const row = await this.prisma.booking.findUnique({ where: { id } });
    if (!row) throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    return this.toResponse(row);
  }

  async create(input: CreateBookingDto): Promise<Booking> {
    try {
      return this.toResponse(await this.prisma.booking.create({
        data: { ...input, date: new Date(`${input.date}T00:00:00.000Z`) },
      }));
    } catch (error) { throw mapPrismaError(error, 'ไม่พบการจอง'); }
  }

  async update(id: number, changes: UpdateBookingDto): Promise<Booking> {
    try {
      const { date, ...fields } = changes;
      return this.toResponse(await this.prisma.booking.update({
        where: { id }, data: { ...fields, ...(date ? { date: new Date(`${date}T00:00:00.000Z`) } : {}) },
      }));
    } catch (error) { throw mapPrismaError(error, `ไม่พบการจองรหัส ${id}`); }
  }

  async remove(id: number): Promise<void> {
    try { await this.prisma.booking.delete({ where: { id } }); }
    catch (error) { throw mapPrismaError(error, `ไม่พบการจองรหัส ${id}`); }
  }

  private toResponse(row: {
    id: number; room: string; bookingCode: string; bookedBy: string; date: Date;
    startHour: number; hours: number;
  }): Booking {
    return {
      id: row.id, room: row.room as Booking['room'], bookingCode: row.bookingCode, bookedBy: row.bookedBy,
      date: row.date.toISOString().slice(0, 10), startHour: row.startHour, hours: row.hours,
    };
  }
}
