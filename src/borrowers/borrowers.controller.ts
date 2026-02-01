import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/guards/roles.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MainSwagger } from '../decorators/mainSwagger.decorator';
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { BorrowersService } from './borrowers.service';
import { BorrowerResponseDto } from './dto/borrowerResponse.dto';
import { CreateBorrowerRequestDto } from './dto/createBorrowerRequest.dto';
import { UpdateBorrowerRequestDto } from './dto/updateBorrowerRequest.dto';
import { Role } from '@prisma/client';

@ApiTags('Borrowers')
@ApiBearerAuth('access_token')
@Controller('borrowers')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.LIBRARIAN)
export class BorrowersController {
  constructor(private readonly borrowersService: BorrowersService) {}

  @Post()
  @MainSwagger({
    responseType: BorrowerResponseDto,
    summary: 'Register a borrower',
    _201Description: 'Borrower registered successfully',
  })
  @ApiBody({ type: CreateBorrowerRequestDto })
  create(@Body() dto: CreateBorrowerRequestDto) {
    return this.borrowersService.create(dto);
  }

  @Get()
  @MainSwagger({
    responseType: BorrowerResponseDto,
    summary: 'List all borrowers',
    _200Description: 'Paginated list of borrowers',
  })
  @ApiOkResponse({ type: [BorrowerResponseDto] })
  findAll(@Query() query: PaginationQueryDto) {
    return this.borrowersService.findAll(query);
  }

  @Get(':id')
  @MainSwagger({
    responseType: BorrowerResponseDto,
    summary: 'Get borrower by ID',
    _200Description: 'Borrower details',
  })
  @ApiParam({ name: 'id' })
  findOne(@Param('id') id: string) {
    return this.borrowersService.findOne(id);
  }

  @Patch(':id')
  @MainSwagger({
    responseType: BorrowerResponseDto,
    summary: 'Update a borrower',
    _200Description: 'Borrower updated successfully',
  })
  @ApiParam({ name: 'id' })
  @ApiBody({ type: UpdateBorrowerRequestDto })
  update(@Param('id') id: string, @Body() dto: UpdateBorrowerRequestDto) {
    return this.borrowersService.update(id, dto);
  }

  @Delete(':id')
  @MainSwagger({
    responseType: BorrowerResponseDto,
    summary: 'Delete a borrower',
    _200Description: 'Borrower deleted successfully',
  })
  @ApiParam({ name: 'id' })
  remove(@Param('id') id: string) {
    return this.borrowersService.remove(id);
  }
}
