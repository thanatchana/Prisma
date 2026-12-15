import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { mapPrismaError } from '../common/prisma-error.js';
import type { Equipment } from './equipments.data.js';
import type {
  CreateEquipmentDto,
  QueryEquipmentsDto,
  UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ category, type, status, page, limit }: QueryEquipmentsDto) {
    const where = {
      ...(category || type ? { category: category ?? type } : {}),
      ...(status ? { status } : {}),
    };
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.equipment.count({ where }),
      this.prisma.equipment.findMany({
        where, skip: (page - 1) * limit, take: limit, orderBy: { id: 'asc' },
      }),
    ]);
    return {
      data: rows.map((row) => this.toResponse(row)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async search(keyword: string): Promise<Equipment[]> {
    const rows = await this.prisma.equipment.findMany({
      where: { name: { contains: keyword } }, orderBy: { id: 'asc' },
    });
    return rows.map((row) => this.toResponse(row));
  }

  async findOne(id: number): Promise<Equipment> {
    const row = await this.prisma.equipment.findUnique({ where: { id } });
    if (!row) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    return this.toResponse(row);
  }

  async create(input: CreateEquipmentDto): Promise<Equipment> {
    try {
      const { type, ...data } = input;
      return this.toResponse(await this.prisma.equipment.create({
        data: { ...data, category: type, type },
      }));
    } catch (error) {
      throw mapPrismaError(error, 'ไม่พบอุปกรณ์');
    }
  }

  async update(id: number, changes: UpdateEquipmentDto): Promise<Equipment> {
    try {
      const { type, ...data } = changes;
      return this.toResponse(await this.prisma.equipment.update({
        where: { id }, data: { ...data, ...(type ? { type, category: type } : {}) },
      }));
    } catch (error) {
      throw mapPrismaError(error, `ไม่พบอุปกรณ์รหัส ${id}`);
    }
  }

  async borrow(id: number): Promise<Equipment> {
    const result = await this.prisma.equipment.updateMany({
      where: { id, stock: { gt: 0 } }, data: { stock: { decrement: 1 }, status: 'borrowed' },
    });
    if (result.count === 0) {
      const row = await this.prisma.equipment.findUnique({ where: { id } });
      if (!row) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
      throw new BadRequestException({
        statusCode: 400, message: 'อุปกรณ์ไม่มีคงเหลือ',
        errors: [{ field: 'stock', message: 'ไม่สามารถยืมอุปกรณ์ที่มี stock เป็น 0 ได้' }],
      });
    }
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    try { await this.prisma.equipment.delete({ where: { id } }); }
    catch (error) { throw mapPrismaError(error, `ไม่พบอุปกรณ์รหัส ${id}`); }
  }

  private toResponse(row: {
    id: number; name: string; assetCode: string; type: string; status: string;
    pricePerDay: { toNumber(): number }; year: number;
  }): Equipment {
    return {
      id: row.id, name: row.name, assetCode: row.assetCode,
      type: row.type as Equipment['type'], status: row.status as Equipment['status'],
      pricePerDay: row.pricePerDay.toNumber(), year: row.year,
    };
  }
}
