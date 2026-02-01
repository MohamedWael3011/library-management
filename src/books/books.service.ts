import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  paginationParams,
  paginatedResult,
} from '../common/dto/paginationQuery.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookRequestDto } from './dto/createBookRequest.dto';
import { SearchBooksRequestDto } from './dto/searchBooksRequest.dto';
import { UpdateBookRequestDto } from './dto/updateBookRequest.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateBookRequestDto) {
    return this.prisma.book.create({
      data: {
        title: dto.title,
        author: dto.author,
        isbn: dto.isbn,
        availableQuantity: dto.availableQuantity,
        shelfLocation: dto.shelfLocation,
      },
    });
  }

  async findAll(query?: SearchBooksRequestDto) {
    const where = this.buildBookWhere(query);
    const { page, limit, skip } = paginationParams(query ?? {});

    const [items, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        orderBy: { title: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return paginatedResult(items, total, page, limit);
  }

  private buildBookWhere(query?: SearchBooksRequestDto): Prisma.BookWhereInput {
    const where: Prisma.BookWhereInput = {};
    if (query?.title) {
      where.title = { contains: query.title, mode: 'insensitive' };
    }
    if (query?.author) {
      where.author = { contains: query.author, mode: 'insensitive' };
    }
    if (query?.isbn) {
      where.isbn = query.isbn;
    }
    return where;
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    return book;
  }

  async update(id: string, dto: UpdateBookRequestDto) {
    await this.findOne(id);
    return this.prisma.book.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    const activeLoans = await this.prisma.borrowRecord.count({
      where: { bookId: id, returnedAt: null },
    });
    if (activeLoans > 0) {
      throw new NotFoundException(
        'Cannot delete book with active borrow records',
      );
    }
    return this.prisma.book.delete({ where: { id } });
  }
}
