import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { mapPrismaError } from '../common/prisma-error.js';
import type { Menu } from './menus.data.js';
import type { CreateMenuDto, QueryMenusDto, UpdateMenuDto } from './schemas/menu.schema.js';

@Injectable()
export class MenusService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ category, shop, maxPrice, page, limit }: QueryMenusDto) {
    const where = {
      ...(category ? { category } : {}),
      ...(shop?.trim() ? { shop: { contains: shop.trim() } } : {}),
      ...(maxPrice !== undefined ? { price: { lte: maxPrice } } : {}),
    };
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.menu.count({ where }),
      this.prisma.menu.findMany({
        where, skip: (page - 1) * limit, take: limit, orderBy: { id: 'asc' },
      }),
    ]);
    return {
      data: rows.map((row) => this.toResponse(row)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async search(keyword: string): Promise<Menu[]> {
    const rows = await this.prisma.menu.findMany({
      where: { OR: [{ name: { contains: keyword } }, { shop: { contains: keyword } }] },
      orderBy: { id: 'asc' },
    });
    return rows.map((row) => this.toResponse(row));
  }

  async findOne(id: number): Promise<Menu> {
    const row = await this.prisma.menu.findUnique({ where: { id } });
    if (!row) throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    return this.toResponse(row);
  }

  async create(input: CreateMenuDto): Promise<Menu> {
    try { return this.toResponse(await this.prisma.menu.create({ data: input })); }
    catch (error) { throw mapPrismaError(error, 'ไม่พบรายการอาหาร'); }
  }

  async update(id: number, changes: UpdateMenuDto): Promise<Menu> {
    try { return this.toResponse(await this.prisma.menu.update({ where: { id }, data: changes })); }
    catch (error) { throw mapPrismaError(error, `ไม่พบรายการอาหารรหัส ${id}`); }
  }

  async remove(id: number): Promise<void> {
    try { await this.prisma.menu.delete({ where: { id } }); }
    catch (error) { throw mapPrismaError(error, `ไม่พบรายการอาหารรหัส ${id}`); }
  }

  private toResponse(row: {
    id: number; name: string; sku: string; shop: string; category: string;
    price: { toNumber(): number }; spicyLevel: number;
  }): Menu {
    return {
      id: row.id, name: row.name, sku: row.sku, shop: row.shop,
      category: row.category as Menu['category'], price: row.price.toNumber(),
      spicyLevel: row.spicyLevel,
    };
  }
}
