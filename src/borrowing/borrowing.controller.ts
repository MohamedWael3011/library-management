import {
  Body,
  Controller,
  Get,
  Param,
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
import { PaginationQueryDto } from '../common/dto/paginationQuery.dto';
import { MainSwagger } from '../decorators/mainSwagger.decorator';
import { BorrowingService } from './borrowing.service';
import { CheckoutRequestDto } from './dto/checkoutRequest.dto';
import { ReturnBookRequestDto } from './dto/returnRequest.dto';
import { Role } from '@prisma/client';

@ApiTags('Borrowing')
@ApiBearerAuth('access_token')
@Controller('borrowing')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.LIBRARIAN, Role.BORROWER)
export class BorrowingController {
  constructor(private readonly borrowingService: BorrowingService) {}

  @Post('checkout')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  @MainSwagger({
    responseType: Object,
    summary: 'Check out a book',
    _201Description: 'Borrow record created successfully',
  })
  @ApiBody({ type: CheckoutRequestDto })
  checkout(@Body() dto: CheckoutRequestDto) {
    return this.borrowingService.checkout(dto);
  }

  @Post('return')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  @MainSwagger({
    responseType: Object,
    summary: 'Return a book',
    _200Description: 'Book returned successfully',
  })
  @ApiBody({ type: ReturnBookRequestDto })
  returnBook(@Body() dto: ReturnBookRequestDto) {
    return this.borrowingService.returnBook(dto.recordId);
  }

  @Get('current/:borrowerId')
  @MainSwagger({
    responseType: Object,
    summary: 'Get current books for a borrower',
    _200Description: 'Paginated list of current borrow records',
  })
  @ApiOkResponse({ description: 'Paginated list of current borrow records' })
  @ApiParam({ name: 'borrowerId' })
  getCurrentByBorrower(
    @Param('borrowerId') borrowerId: string,
    @Query() query: PaginationQueryDto,
  ) {
    return this.borrowingService.getCurrentByBorrower(borrowerId, query);
  }

  @Get('overdue')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  @MainSwagger({
    responseType: Object,
    summary: 'List overdue borrow records',
    _200Description: 'Paginated list of overdue borrow records',
  })
  @ApiOkResponse({ description: 'Paginated list of overdue borrow records' })
  getOverdue(@Query() query: PaginationQueryDto) {
    return this.borrowingService.getOverdue(query);
  }
}
