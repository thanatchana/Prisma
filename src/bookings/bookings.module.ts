import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { BookingsController } from './bookings.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  controllers: [BookingsController],
  imports: [PrismaModule],
  providers: [BookingsService],
})
export class BookingsModule {}
