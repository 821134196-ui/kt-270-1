import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus, Headers } from '@nestjs/common';
import { AccountService } from './account.service';
import {
  CreateLessonAccountDto,
  PurchaseLessonPackageDto,
  DeductLessonDto,
  RefundLessonDto,
  AdjustLessonBalanceDto,
} from './account.dto';

@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  // ============================================================
  // 课时账户
  // ============================================================

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createAccount(@Body() dto: CreateLessonAccountDto) {
    return this.accountService.createAccount(dto);
  }

  @Get('student/:studentProfileId')
  async getAccount(@Param('studentProfileId') studentProfileId: string) {
    return this.accountService.getAccountByStudent(studentProfileId);
  }

  @Put('student/:studentProfileId/threshold')
  async setLowBalanceThreshold(
    @Param('studentProfileId') studentProfileId: string,
    @Body() body: { threshold: number },
  ) {
    return this.accountService.setLowBalanceThreshold(studentProfileId, body.threshold);
  }

  // ============================================================
  // 课时包
  // ============================================================

  @Post('packages')
  @HttpCode(HttpStatus.CREATED)
  async purchasePackage(
    @Headers('x-idempotency-key') idempotencyKey: string,
    @Body() dto: PurchaseLessonPackageDto,
  ) {
    return this.accountService.purchasePackage(dto, idempotencyKey);
  }

  @Get('packages/student/:studentProfileId')
  async listPackages(@Param('studentProfileId') studentProfileId: string) {
    return this.accountService.listPackages(studentProfileId);
  }

  @Get('packages/:id')
  async getPackage(@Param('id') id: string) {
    return this.accountService.getPackage(id);
  }

  // ============================================================
  // 课时交易 (幂等)
  // ============================================================

  @Post('transactions/deduct')
  @HttpCode(HttpStatus.CREATED)
  async deductLessons(
    @Headers('x-idempotency-key') idempotencyKey: string,
    @Body() dto: DeductLessonDto,
  ) {
    return this.accountService.deductLessons(dto, idempotencyKey);
  }

  @Post('transactions/refund')
  @HttpCode(HttpStatus.CREATED)
  async refundLessons(
    @Headers('x-idempotency-key') idempotencyKey: string,
    @Body() dto: RefundLessonDto,
  ) {
    return this.accountService.refundLessons(dto, idempotencyKey);
  }

  @Post('transactions/adjust')
  @HttpCode(HttpStatus.CREATED)
  async adjustBalance(
    @Headers('x-idempotency-key') idempotencyKey: string,
    @Body() dto: AdjustLessonBalanceDto,
  ) {
    return this.accountService.adjustBalance(dto, idempotencyKey);
  }

  @Get('transactions')
  async listTransactions(
    @Query('accountId') accountId?: string,
    @Query('type') type?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    return this.accountService.listTransactions({ accountId, type, page, pageSize });
  }

  // ============================================================
  // 课时检查 (续费/到期提醒)
  // ============================================================

  @Get('alerts/low-balance')
  async checkLowBalance(@Query('studentProfileId') studentProfileId: string) {
    return this.accountService.checkLowBalance(studentProfileId);
  }

  @Get('alerts/expiring-packages')
  async checkExpiringPackages(
    @Query('days') days: number = 7,
    @Query('studentProfileId') studentProfileId?: string,
  ) {
    return this.accountService.checkExpiringPackages(days, studentProfileId);
  }
}
