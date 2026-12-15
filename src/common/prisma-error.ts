import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';

export function mapPrismaError(error: unknown, notFoundMessage: string): unknown {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return error;

  if (error.code === 'P2025') return new NotFoundException(notFoundMessage);
  if (error.code === 'P2002') {
    const target = error.meta?.target;
    const field = Array.isArray(target) && typeof target[0] === 'string'
      ? target[0]
      : typeof target === 'string' ? target : 'body';
    return new ConflictException({
      statusCode: 409,
      message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
      errors: [{ field, message: `${field} นี้ถูกใช้ไปแล้ว` }],
    });
  }
  if (error.code === 'P2000') {
    return new BadRequestException({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
      errors: [{ field: 'body', message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้' }],
    });
  }
  return error;
}
