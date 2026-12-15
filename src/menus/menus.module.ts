import { Module } from '@nestjs/common';
import { MenusService } from './menus.service.js';
import { MenusController } from './menus.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  controllers: [MenusController],
  imports: [PrismaModule],
  providers: [MenusService],
})
export class MenusModule {}
