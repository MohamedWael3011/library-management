import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAnalytics(from: string, to: string) {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    const [checkouts, returns, overdue] = await Promise.all([
      this.prisma.borrowRecord.count({
        where: {
          borrowedAt: { gte: fromDate, lte: toDate },
        },
      }),
      this.prisma.borrowRecord.count({
        where: {
          returnedAt: { gte: fromDate, lte: toDate },
        },
      }),
      this.prisma.borrowRecord.count({
        where: {
          returnedAt: null,
          dueDate: { lt: new Date() },
          borrowedAt: { gte: fromDate, lte: toDate },
        },
      }),
    ]);
    const topBooks = await this.prisma.borrowRecord.groupBy({
      by: ['bookId'],
      where: {
        borrowedAt: { gte: fromDate, lte: toDate },
      },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    });
    const bookIds = topBooks.map((b) => b.bookId);
    const books =
      bookIds.length > 0
        ? await this.prisma.book.findMany({
            where: { id: { in: bookIds } },
            select: { id: true, title: true, author: true },
          })
        : [];
    const bookMap = new Map(books.map((b) => [b.id, b]));
    const topBorrowers = await this.prisma.borrowRecord.groupBy({
      by: ['borrowerId'],
      where: {
        borrowedAt: { gte: fromDate, lte: toDate },
      },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    });
    const borrowerIds = topBorrowers.map((b) => b.borrowerId);
    const borrowers =
      borrowerIds.length > 0
        ? await this.prisma.borrower.findMany({
            where: { id: { in: borrowerIds } },
            select: { id: true, name: true, email: true },
          })
        : [];
    const borrowerMap = new Map(borrowers.map((b) => [b.id, b]));
    return {
      from,
      to,
      totalCheckouts: checkouts,
      totalReturns: returns,
      overdueInPeriod: overdue,
      topBooks: topBooks.map((b) => ({
        book: bookMap.get(b.bookId),
        count: b._count.id,
      })),
      topBorrowers: topBorrowers.map((b) => ({
        borrower: borrowerMap.get(b.borrowerId),
        count: b._count.id,
      })),
    };
  }

  async getBorrowRecords(from: string, to: string) {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    return this.prisma.borrowRecord.findMany({
      where: {
        borrowedAt: { gte: fromDate, lte: toDate },
      },
      include: { book: true, borrower: true },
      orderBy: { borrowedAt: 'asc' },
    });
  }

  async exportCsv(from: string, to: string): Promise<string> {
    const records = await this.getBorrowRecords(from, to);
    const header =
      'id,bookId,bookTitle,bookAuthor,bookIsbn,borrowerId,borrowerName,borrowerEmail,borrowedAt,dueDate,returnedAt\n';
    const rows = records.map(
      (r) =>
        `${r.id},${r.bookId},${escapeCsv(r.book.title)},${escapeCsv(r.book.author)},${r.book.isbn},${r.borrowerId},${escapeCsv(r.borrower.name)},${r.borrower.email},${r.borrowedAt.toISOString()},${r.dueDate.toISOString()},${r.returnedAt ? r.returnedAt.toISOString() : ''}`,
    );
    return header + rows.join('\n');
  }

  async exportXlsx(from: string, to: string): Promise<Buffer> {
    const ExcelJS = await import('exceljs');
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Borrowing');
    sheet.columns = [
      { header: 'ID', key: 'id', width: 30 },
      { header: 'Book ID', key: 'bookId', width: 30 },
      { header: 'Book Title', key: 'bookTitle', width: 30 },
      { header: 'Book Author', key: 'bookAuthor', width: 20 },
      { header: 'Book ISBN', key: 'bookIsbn', width: 15 },
      { header: 'Borrower ID', key: 'borrowerId', width: 30 },
      { header: 'Borrower Name', key: 'borrowerName', width: 20 },
      { header: 'Borrower Email', key: 'borrowerEmail', width: 25 },
      { header: 'Borrowed At', key: 'borrowedAt', width: 22 },
      { header: 'Due Date', key: 'dueDate', width: 22 },
      { header: 'Returned At', key: 'returnedAt', width: 22 },
    ];
    const records = await this.getBorrowRecords(from, to);
    for (const r of records) {
      sheet.addRow({
        id: r.id,
        bookId: r.bookId,
        bookTitle: r.book.title,
        bookAuthor: r.book.author,
        bookIsbn: r.book.isbn,
        borrowerId: r.borrowerId,
        borrowerName: r.borrower.name,
        borrowerEmail: r.borrower.email,
        borrowedAt: r.borrowedAt,
        dueDate: r.dueDate,
        returnedAt: r.returnedAt ?? '',
      });
    }
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }
}

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
