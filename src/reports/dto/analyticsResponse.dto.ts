import { ApiProperty } from '@nestjs/swagger';

export class AnalyticsResponseDto {
  @ApiProperty()
  from: string;

  @ApiProperty()
  to: string;

  @ApiProperty()
  totalCheckouts: number;

  @ApiProperty()
  totalReturns: number;

  @ApiProperty()
  overdueInPeriod: number;

  @ApiProperty({ type: 'array', items: { type: 'object' } })
  topBooks: unknown[];

  @ApiProperty({ type: 'array', items: { type: 'object' } })
  topBorrowers: unknown[];
}
