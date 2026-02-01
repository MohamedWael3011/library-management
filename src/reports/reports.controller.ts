import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiProduces, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/guards/roles.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MainSwagger } from '../decorators/mainSwagger.decorator';
import {
  AnalyticsRequestDto,
  ExportRequestDto,
} from './dto/analyticsRequest.dto';
import { AnalyticsResponseDto } from './dto/analyticsResponse.dto';
import { ReportsService } from './reports.service';
import { Role } from '@prisma/client';

@ApiTags('Reports')
@ApiBearerAuth('access_token')
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('analytics')
  @MainSwagger({
    responseType: AnalyticsResponseDto,
    summary: 'Get borrowing analytics for a period',
    _200Description:
      'Analytics summary (checkouts, returns, overdue, top books/borrowers)',
  })
  getAnalytics(@Query() query: AnalyticsRequestDto) {
    return this.reportsService.getAnalytics(query.from, query.to);
  }

  @Get('export')
  @MainSwagger({
    responseType: Object,
    summary: 'Export borrowing data as CSV or XLSX',
    _200Description: 'File download (CSV or XLSX)',
  })
  @ApiProduces(
    'text/csv',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  async export(
    @Query() query: ExportRequestDto,
    @Res({ passthrough: false }) res: Response,
  ) {
    const format = query.format ?? 'csv';
    const from = query.from;
    const to = query.to;
    const dateStr = new Date().toISOString().slice(0, 10);
    if (format === 'csv') {
      const csv = await this.reportsService.exportCsv(from, to);
      res
        .setHeader(
          'Content-Disposition',
          `attachment; filename="borrowing-${dateStr}.csv"`,
        )
        .setHeader('Content-Type', 'text/csv')
        .send(csv);
    } else {
      const buffer = await this.reportsService.exportXlsx(from, to);
      res
        .setHeader(
          'Content-Disposition',
          `attachment; filename="borrowing-${dateStr}.xlsx"`,
        )
        .setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        )
        .send(buffer);
    }
  }
}
