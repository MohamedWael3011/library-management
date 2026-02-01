import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsString, MinLength } from 'class-validator';

export class CheckoutRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  bookId: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  borrowerId: string;

  @ApiProperty({ example: '2026-02-15' })
  @IsDateString()
  dueDate: string;
}
