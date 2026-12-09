import { Injectable, NotFoundException } from '@nestjs/common';
import { parseWithZod } from '../common/pipes/zod-validation.pipe.js';
import { Menu, MenuCategory, menus } from './menus.data.js';
import { CreateMenuSchema } from './schemas/menu.schema.js';

@Injectable()
export class MenusService {
  private items: Menu[] = [...menus];
  private nextId = 11;

  findAll(
    category: MenuCategory | undefined,
    shop: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    let filtered = this.items;

    if (category) {
      filtered = filtered.filter((item) => item.category === category);
    }

    if (shop !== undefined && shop.trim() !== '') {
      const s = shop.trim().toLowerCase();
      filtered = filtered.filter((item) => item.shop.toLowerCase().includes(s));
    }

    if (maxPrice !== undefined) {
      filtered = filtered.filter((item) => item.price <= maxPrice);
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

  search(keyword: string): Menu[] {
    const k = keyword.toLowerCase();
    return this.items.filter((item) => {
      const text = `${item.name} ${item.shop}`.toLowerCase();
      return text.includes(k);
    });
  }

  findOne(id: number): Menu {
    const item = this.items.find((m) => m.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    }
    return item;
  }

  create(input: Omit<Menu, 'id'>): Menu {
    const newItem: Menu = { id: this.nextId++, ...input };
    this.items.push(newItem);
    return newItem;
  }

  update(id: number, changes: Partial<Omit<Menu, 'id'>>): Menu {
    const item = this.findOne(id);
    const validated = parseWithZod(CreateMenuSchema, {
      name: changes.name ?? item.name,
      shop: changes.shop ?? item.shop,
      category: changes.category ?? item.category,
      price: changes.price ?? item.price,
      spicyLevel: changes.spicyLevel ?? item.spicyLevel,
    });
    Object.assign(item, validated);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}
