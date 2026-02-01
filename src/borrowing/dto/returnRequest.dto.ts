import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ReturnBookRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  recordId: string;
}
