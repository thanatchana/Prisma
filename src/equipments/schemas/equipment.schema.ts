import { z } from 'zod';

export const EquipmentTypeSchema = z.enum([
  'camera',
  'laptop',
  'sensor',
  'projector',
]);
export const EquipmentStatusSchema = z.enum([
  'available',
  'borrowed',
  'repair',
]);

const EquipmentFields = {
  name: z.string().trim().min(1).max(120),
  assetCode: z.string().trim().min(1).max(20),
  type: EquipmentTypeSchema.optional(),
  category: EquipmentTypeSchema.optional(),
  status: EquipmentStatusSchema,
  pricePerDay: z.number().min(0).max(5000).multipleOf(0.01),
  year: z.number().int().min(2550).max(2569),
};

function matchingEquipmentType(data: { type?: string; category?: string }) {
  return (
    (data.type !== undefined &&
      data.category !== undefined &&
      data.type === data.category) ||
    data.type === undefined ||
    data.category === undefined
  );
}

export const CreateEquipmentSchema = z
  .object(EquipmentFields)
  .strict()
  .refine((data) => data.type !== undefined || data.category !== undefined, {
    path: ['category'],
    message: 'ต้องระบุ category',
  })
  .refine(matchingEquipmentType, {
    path: ['category'],
    message: 'category และ type ต้องมีค่าเดียวกัน',
  })
  .refine((data) => data.status !== 'repair' || data.pricePerDay === 0, {
    path: ['pricePerDay'],
    message: "อุปกรณ์สถานะ 'repair' ต้องมี pricePerDay เป็น 0",
  })
  .transform(({ category, type, ...data }) => ({
    ...data,
    type: type ?? category!,
  }));

export const UpdateEquipmentSchema = z
  .object({
    ...EquipmentFields,
    status: EquipmentStatusSchema.optional(),
    pricePerDay: EquipmentFields.pricePerDay.optional(),
    year: EquipmentFields.year.optional(),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(matchingEquipmentType, {
    path: ['category'],
    message: 'category และ type ต้องมีค่าเดียวกัน',
  })
  .refine((data) => data.status !== 'repair' || data.pricePerDay === 0, {
    path: ['pricePerDay'],
    message: "เมื่อตั้ง status เป็น 'repair' ต้องระบุ pricePerDay เป็น 0 ด้วย",
  })
  .transform(({ category, type, ...data }) => ({
    ...data,
    ...((type ?? category) ? { type: type ?? category } : {}),
  }));

export const QueryEquipmentsSchema = z
  .object({
    category: EquipmentTypeSchema.optional(),
    type: EquipmentTypeSchema.optional(),
    status: EquipmentStatusSchema.optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict()
  .refine(matchingEquipmentType, {
    path: ['category'],
    message: 'category และ type ต้องมีค่าเดียวกัน',
  });

export const SearchEquipmentsSchema = z
  .object({ q: z.string().trim().min(1, 'ต้องระบุคำค้น q ใน Query String') })
  .strict();

export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;
export type QueryEquipmentsDto = z.infer<typeof QueryEquipmentsSchema>;
export type SearchEquipmentsDto = z.infer<typeof SearchEquipmentsSchema>;
