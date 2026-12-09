import { Injectable, NotFoundException } from '@nestjs/common';
import { parseWithZod } from '../common/pipes/zod-validation.pipe.js';
import { Booking, bookings, RoomCode } from './bookings.data.js';
import { CreateBookingSchema } from './schemas/booking.schema.js';

@Injectable()
export class BookingsService {
  private items: Booking[] = [...bookings];
  private nextId = 11;

  findAll(
    room: RoomCode | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    let filtered = this.items;

    if (room) {
      filtered = filtered.filter((item) => item.room === room);
    }

    if (date) {
      filtered = filtered.filter((item) => item.date === date);
    }

    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  search(keyword: string): Booking[] {
    const k = keyword.toLowerCase();
    return this.items.filter((item) => item.bookedBy.toLowerCase().includes(k));
  }

  findOne(id: number): Booking {
    const item = this.items.find((b) => b.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    }
    return item;
  }

  create(input: Omit<Booking, 'id'>): Booking {
    const newItem: Booking = { id: this.nextId++, ...input };
    this.items.push(newItem);
    return newItem;
  }

  update(id: number, changes: Partial<Omit<Booking, 'id'>>): Booking {
    const item = this.findOne(id);
    const validated = parseWithZod(CreateBookingSchema, {
      room: changes.room ?? item.room,
      bookedBy: changes.bookedBy ?? item.bookedBy,
      date: changes.date ?? item.date,
      startHour: changes.startHour ?? item.startHour,
      hours: changes.hours ?? item.hours,
    });
    Object.assign(item, validated);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}
