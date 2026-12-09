import {
  BadRequestException,
  Injectable,
  type ArgumentMetadata,
  type PipeTransform,
} from '@nestjs/common';
import { z } from 'zod';

export function parseWithZod<TSchema extends z.ZodType>(
  schema: TSchema,
  value: unknown,
): z.output<TSchema> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new BadRequestException({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
      errors: result.error.issues.map((issue) => ({
        field:
          issue.path.join('.') ||
          (issue.code === 'unrecognized_keys' ? issue.keys[0] : '_root'),
        message: issue.message,
      })),
    });
  }
  return result.data;
}

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: z.ZodType) {}

  transform(value: unknown, _metadata: ArgumentMetadata) {
    return parseWithZod(this.schema, value);
  }
}
