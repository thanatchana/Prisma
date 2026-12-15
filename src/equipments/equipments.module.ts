import { Module } from '@nestjs/common';
import { EquipmentsService } from './equipments.service.js';
import { EquipmentsController } from './equipments.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  controllers: [EquipmentsController],
  imports: [PrismaModule],
  providers: [EquipmentsService],
})
export class EquipmentsModule {}
