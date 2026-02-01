import { Injectable, NotFoundException } from '@nestjs/common';
import {
  paginationParams,
  paginatedResult,
  PaginationQueryDto,
} from '../common/dto/paginationQuery.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowerRequestDto } from './dto/createBorrowerRequest.dto';
import { UpdateBorrowerRequestDto } from './dto/updateBorrowerRequest.dto';

@Injectable()
export class BorrowersService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateBorrowerRequestDto) {
    return this.prisma.borrower.create({
      data: {
        name: dto.name,
        email: dto.email,
      },
    });
  }

  async findAll(query?: PaginationQueryDto) {
    const { page, limit, skip } = paginationParams(query ?? {});

    const [items, total] = await Promise.all([
      this.prisma.borrower.findMany({
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.borrower.count(),
    ]);

    return paginatedResult(items, total, page, limit);
  }

  async findOne(id: string) {
    const borrower = await this.prisma.borrower.findUnique({
      where: { id },
    });
    if (!borrower) {
      throw new NotFoundException('Borrower not found');
    }
    return borrower;
  }

  async update(id: string, dto: UpdateBorrowerRequestDto) {
    await this.findOne(id);
    return this.prisma.borrower.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.registeredAt !== undefined && {
          registeredAt: new Date(dto.registeredAt),
        }),
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    const activeLoans = await this.prisma.borrowRecord.count({
      where: { borrowerId: id, returnedAt: null },
    });
    if (activeLoans > 0) {
      throw new NotFoundException(
        'Cannot delete borrower with active borrow records',
      );
    }
    return this.prisma.borrower.delete({ where: { id } });
  }
}
