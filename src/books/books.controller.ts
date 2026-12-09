import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  CreateBookSchema,
  QueryBooksSchema,
  SearchBooksSchema,
  UpdateBookSchema,
  type CreateBookDto,
  type QueryBooksDto,
  type SearchBooksDto,
  type UpdateBookDto,
} from './schemas/book.schema.js';
import { BooksService } from './books.service.js';

@Controller({ path: 'books', version: '1' })
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryBooksSchema)) query: QueryBooksDto,
  ) {
    return this.booksService.findAll(query.category, query.page, query.limit);
  }

  @Get('search')
  search(
    @Query(new ZodValidationPipe(SearchBooksSchema)) query: SearchBooksDto,
  ) {
    return { data: this.booksService.search(query.q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }

  @Post()
  create(@Body(new ZodValidationPipe(CreateBookSchema)) dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateBookSchema)) dto: UpdateBookDto,
  ) {
    return this.booksService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.booksService.remove(id);
  }
}
