import { z } from 'zod';

export const RoomCodeSchema = z.enum(['R301', 'R302', 'R401', 'R402']);
const DateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date ต้องอยู่ในรูปแบบ YYYY-MM-DD')
  .refine((value) => {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, 'date ต้องเป็นวันที่ที่มีอยู่จริง');

const BookingFields = {
  room: RoomCodeSchema,
  bookingCode: z.string().trim().min(1).max(20),
  bookedBy: z.string().trim().min(1).max(80),
  date: DateSchema,
  startHour: z.number().int().min(8).max(18),
  hours: z.number().int().min(1).max(4),
};

function validEndTime(data: { startHour?: number; hours?: number }) {
  return (
    data.startHour === undefined ||
    data.hours === undefined ||
    data.startHour + data.hours <= 20
  );
}

export const CreateBookingSchema = z
  .object(BookingFields)
  .strict()
  .refine(validEndTime, {
    path: ['hours'],
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
  });

export const UpdateBookingSchema = z
  .object(BookingFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(validEndTime, {
    path: ['hours'],
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
  });

export const QueryBookingsSchema = z
  .object({
    room: RoomCodeSchema.optional(),
    date: DateSchema.optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict();

export const SearchBookingsSchema = z
  .object({ q: z.string().trim().min(1, 'ต้องระบุคำค้น q ใน Query String') })
  .strict();

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;
