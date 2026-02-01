import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  paginationParams,
  paginatedResult,
  PaginationQueryDto,
} from '../common/dto/paginationQuery.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CheckoutRequestDto } from './dto/checkoutRequest.dto';

@Injectable()
export class BorrowingService {
  constructor(private readonly prisma: PrismaService) {}

  async checkout(dto: CheckoutRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    if (book.availableQuantity < 1) {
      throw new BadRequestException('Book is not available');
    }
    const borrower = await this.prisma.borrower.findUnique({
      where: { id: dto.borrowerId },
    });
    if (!borrower) {
      throw new NotFoundException('Borrower not found');
    }
    const dueDate = new Date(dto.dueDate);
    const record = await this.prisma.borrowRecord.create({
      data: {
        bookId: dto.bookId,
        borrowerId: dto.borrowerId,
        dueDate,
      },
      include: { book: true, borrower: true },
    });
    await this.prisma.book.update({
      where: { id: dto.bookId },
      data: { availableQuantity: { decrement: 1 } },
    });
    return record;
  }

  async returnBook(recordId: string) {
    const record = await this.prisma.borrowRecord.findUnique({
      where: { id: recordId },
      include: { book: true, borrower: true },
    });
    if (!record) {
      throw new NotFoundException('Borrow record not found');
    }
    if (record.returnedAt) {
      throw new BadRequestException('Book already returned');
    }
    await this.prisma.$transaction([
      this.prisma.borrowRecord.update({
        where: { id: recordId },
        data: { returnedAt: new Date() },
      }),
      this.prisma.book.update({
        where: { id: record.bookId },
        data: { availableQuantity: { increment: 1 } },
      }),
    ]);
    return this.prisma.borrowRecord.findUnique({
      where: { id: recordId },
      include: { book: true, borrower: true },
    });
  }

  async getCurrentByBorrower(borrowerId: string, query?: PaginationQueryDto) {
    const where = { borrowerId, returnedAt: null };
    const { page, limit, skip } = paginationParams(query ?? {});

    const [items, total] = await Promise.all([
      this.prisma.borrowRecord.findMany({
        where,
        include: { book: true, borrower: true },
        orderBy: { dueDate: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.borrowRecord.count({ where }),
    ]);

    return paginatedResult(items, total, page, limit);
  }

  async getOverdue(query?: PaginationQueryDto) {
    const now = new Date();
    const where = { returnedAt: null, dueDate: { lt: now } };
    const { page, limit, skip } = paginationParams(query ?? {});

    const [items, total] = await Promise.all([
      this.prisma.borrowRecord.findMany({
        where,
        include: { book: true, borrower: true },
        orderBy: { dueDate: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.borrowRecord.count({ where }),
    ]);

    return paginatedResult(items, total, page, limit);
  }
}
