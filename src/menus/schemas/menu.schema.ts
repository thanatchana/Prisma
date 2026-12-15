import { z } from 'zod';

export const MenuCategorySchema = z.enum([
  'rice',
  'noodle',
  'drink',
  'dessert',
]);

const MenuFields = {
  name: z.string().trim().min(1).max(120),
  sku: z.string().trim().min(1).max(20),
  shop: z.string().trim().min(1).max(60),
  category: MenuCategorySchema,
  price: z.number().min(10).max(500).multipleOf(0.01),
  spicyLevel: z.number().int().min(0).max(5),
};

function validSpice(data: { category?: string; spicyLevel?: number }) {
  return !(
    (data.category === 'drink' || data.category === 'dessert') &&
    data.spicyLevel !== 0
  );
}

export const CreateMenuSchema = z
  .object(MenuFields)
  .strict()
  .refine(validSpice, {
    path: ['spicyLevel'],
    message: "หมวดหมู่ 'drink' หรือ 'dessert' ต้องมี spicyLevel เป็น 0",
  });

export const UpdateMenuSchema = z
  .object(MenuFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(validSpice, {
    path: ['spicyLevel'],
    message: "หมวดหมู่ 'drink' หรือ 'dessert' ต้องมี spicyLevel เป็น 0",
  });

export const QueryMenusSchema = z
  .object({
    category: MenuCategorySchema.optional(),
    shop: z.string().trim().optional(),
    maxPrice: z.coerce.number().int().min(0).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict();

export const SearchMenusSchema = z
  .object({ q: z.string().trim().min(1, 'ต้องระบุคำค้น q ใน Query String') })
  .strict();

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;
