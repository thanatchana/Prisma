import { Injectable, NotFoundException } from '@nestjs/common';
import { parseWithZod } from '../common/pipes/zod-validation.pipe.js';
import {
  Equipment,
  EquipmentStatus,
  EquipmentType,
  equipments,
} from './equipments.data.js';
import { CreateEquipmentSchema } from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  private items: Equipment[] = [...equipments];
  private nextId = 11;

  findAll(
    type: EquipmentType | undefined,
    status: EquipmentStatus | undefined,
    page: number,
    limit: number,
  ) {
    let filtered = this.items;

    if (type) {
      filtered = filtered.filter((item) => item.type === type);
    }
    if (status) {
      filtered = filtered.filter((item) => item.status === status);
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

  search(keyword: string): Equipment[] {
    const k = keyword.toLowerCase();
    return this.items.filter((item) => item.name.toLowerCase().includes(k));
  }

  findOne(id: number): Equipment {
    const item = this.items.find((e) => e.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return item;
  }

  create(input: Omit<Equipment, 'id'>): Equipment {
    const newItem: Equipment = { id: this.nextId++, ...input };
    this.items.push(newItem);
    return newItem;
  }

  update(id: number, changes: Partial<Omit<Equipment, 'id'>>): Equipment {
    const item = this.findOne(id);
    const validated = parseWithZod(CreateEquipmentSchema, {
      name: changes.name ?? item.name,
      type: changes.type ?? item.type,
      status: changes.status ?? item.status,
      pricePerDay: changes.pricePerDay ?? item.pricePerDay,
      year: changes.year ?? item.year,
    });
    Object.assign(item, validated);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}
