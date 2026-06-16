import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { getPaginationParams } from '../../common/dto/pagination.dto';
import {
  CreateLessonAccountDto,
  PurchaseLessonPackageDto,
  DeductLessonDto,
  RefundLessonDto,
  AdjustLessonBalanceDto,
} from './account.dto';
import { LessonPackageStatus, LessonTransactionType } from '@prisma/client';
import { createHash } from 'crypto';

@Injectable()
export class AccountService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================
  // 幂等 Key 生成器
  // 幂等 = 唯一键 + 数据库唯一约束 + 事务
  // ============================================================

  private generateIdempotencyKey(prefix: string, customKey?: string): string {
    if (customKey) return customKey;
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private getIdempotencyHash(key: string): string {
    return createHash('sha256').update(key).digest('hex');
  }

  // ============================================================
  // 课时账户
  // ============================================================

  async createAccount(dto: CreateLessonAccountDto) {
    const existing = await this.prisma.lessonAccount.findUnique({
      where: { studentProfileId: dto.studentProfileId },
    });
    if (existing) return existing;

    return this.prisma.lessonAccount.create({ data: dto });
  }

  async getAccountByStudent(studentProfileId: string) {
    const account = await this.prisma.lessonAccount.findUnique({
      where: { studentProfileId },
      include: {
        packages: { orderBy: { purchasedAt: 'desc' } },
        transactions: { take: 20, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!account) throw new NotFoundException('Lesson account not found');
    return account;
  }

  async setLowBalanceThreshold(studentProfileId: string, threshold: number) {
    return this.prisma.lessonAccount.update({
      where: { studentProfileId },
      data: { lowBalanceThreshold: threshold },
    });
  }

  // ============================================================
  // 课时包购买 (幂等)
  // ============================================================

  async purchasePackage(dto: PurchaseLessonPackageDto, idempotencyKey?: string) {
    const idemKey = this.generateIdempotencyKey('purchase', idempotencyKey);
    const idemHash = this.getIdempotencyHash(idemKey);

    return this.prisma.$transaction(async (tx) => {
      const existingTx = await tx.lessonTransaction.findUnique({
        where: { idempotencyKey: idemHash },
      });
      if (existingTx) {
        const existingPackage = await tx.lessonPackage.findUnique({
          where: { id: existingTx.packageId },
        });
        return { transaction: existingTx, package: existingPackage, idempotent: true };
      }

      let account = await tx.lessonAccount.findUnique({
        where: { studentProfileId: dto.studentProfileId },
      });
      if (!account) {
        account = await tx.lessonAccount.create({
          data: { studentProfileId: dto.studentProfileId },
        });
      }

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + (dto.validityDays || 365));

      const lessonPackage = await tx.lessonPackage.create({
        data: {
          accountId: account.id,
          name: dto.name,
          totalLessons: dto.totalLessons,
          remainingLessons: dto.totalLessons,
          price: dto.price,
          expiresAt,
        },
      });

      const newBalance = account.currentBalance + dto.totalLessons;
      await tx.lessonAccount.update({
        where: { id: account.id },
        data: {
          totalPurchased: { increment: dto.totalLessons },
          currentBalance: newBalance,
        },
      });

      const transaction = await tx.lessonTransaction.create({
        data: {
          accountId: account.id,
          packageId: lessonPackage.id,
          type: LessonTransactionType.PURCHASE,
          amount: dto.totalLessons,
          balanceAfter: newBalance,
          idempotencyKey: idemHash,
          description: `购买课时包: ${dto.name}`,
          operatorId: dto.operatorId,
        },
      });

      return { transaction, package: lessonPackage, idempotent: false };
    });
  }

  async listPackages(studentProfileId: string) {
    const account = await this.prisma.lessonAccount.findUnique({
      where: { studentProfileId },
    });
    if (!account) return [];

    return this.prisma.lessonPackage.findMany({
      where: { accountId: account.id },
      orderBy: { purchasedAt: 'desc' },
    });
  }

  async getPackage(id: string) {
    const pkg = await this.prisma.lessonPackage.findUnique({
      where: { id },
      include: { account: true },
    });
    if (!pkg) throw new NotFoundException('Lesson package not found');
    return pkg;
  }

  // ============================================================
  // 课时扣减 (幂等核心实现)
  // 三重幂等保证:
  // 1. x-idempotency-key 请求头唯一键
  // 2. LessonTransaction.idempotencyKey 数据库唯一约束
  // 3. Prisma 数据库事务原子性
  // ============================================================

  async deductLessons(dto: DeductLessonDto, idempotencyKey?: string) {
    const idemKey = this.generateIdempotencyKey(`deduct-${dto.lessonId || ''}`, idempotencyKey);
    const idemHash = this.getIdempotencyHash(idemKey);

    return this.prisma.$transaction(async (tx) => {
      const existingTx = await tx.lessonTransaction.findUnique({
        where: { idempotencyKey: idemHash },
      });
      if (existingTx) {
        return { transaction: existingTx, idempotent: true, note: '重复请求，已幂等返回' };
      }

      const account = await tx.lessonAccount.findUnique({
        where: { studentProfileId: dto.studentProfileId },
        include: { packages: { where: { status: LessonPackageStatus.ACTIVE } } },
      });
      if (!account) {
        throw new NotFoundException('Lesson account not found');
      }

      if (account.currentBalance < dto.amount) {
        throw new BadRequestException(
          `课时不足，当前余额: ${account.currentBalance}, 需要扣减: ${dto.amount}`,
        );
      }

      const activePackages = account.packages
        .filter((p) => p.remainingLessons > 0)
        .sort((a, b) => a.expiresAt.getTime() - b.expiresAt.getTime());

      let remainingToDeduct = dto.amount;
      const updatedPackages = [];
      let usedPackageId: string | null = null;

      for (const pkg of activePackages) {
        if (remainingToDeduct <= 0) break;
        const deductFromPkg = Math.min(pkg.remainingLessons, remainingToDeduct);
        const newRemaining = pkg.remainingLessons - deductFromPkg;
        const newStatus: LessonPackageStatus =
          newRemaining <= 0 ? LessonPackageStatus.DEPLETED : pkg.status;

        const updated = await tx.lessonPackage.update({
          where: { id: pkg.id },
          data: { remainingLessons: newRemaining, status: newStatus },
        });
        updatedPackages.push(updated);
        usedPackageId = pkg.id;
        remainingToDeduct -= deductFromPkg;
      }

      if (remainingToDeduct > 0) {
        throw new BadRequestException('有效课时包余额不足');
      }

      const newBalance = account.currentBalance - dto.amount;
      await tx.lessonAccount.update({
        where: { id: account.id },
        data: {
          totalUsed: { increment: dto.amount },
          currentBalance: newBalance,
        },
      });

      const transaction = await tx.lessonTransaction.create({
        data: {
          accountId: account.id,
          packageId: usedPackageId,
          lessonId: dto.lessonId,
          type: LessonTransactionType.DEDUCTION,
          amount: dto.amount,
          balanceAfter: newBalance,
          idempotencyKey: idemHash,
          description: dto.description || `课时扣减: ${dto.amount}节`,
          operatorId: dto.operatorId,
        },
      });

      return { transaction, packages: updatedPackages, newBalance, idempotent: false };
    });
  }

  async refundLessons(dto: RefundLessonDto, idempotencyKey?: string) {
    const idemKey = this.generateIdempotencyKey('refund', idempotencyKey);
    const idemHash = this.getIdempotencyHash(idemKey);

    return this.prisma.$transaction(async (tx) => {
      const existingTx = await tx.lessonTransaction.findUnique({
        where: { idempotencyKey: idemHash },
      });
      if (existingTx) {
        return { transaction: existingTx, idempotent: true };
      }

      const account = await tx.lessonAccount.findUnique({
        where: { studentProfileId: dto.studentProfileId },
      });
      if (!account) throw new NotFoundException('Lesson account not found');

      if (dto.packageId) {
        const pkg = await tx.lessonPackage.findUnique({ where: { id: dto.packageId } });
        if (pkg) {
          await tx.lessonPackage.update({
            where: { id: dto.packageId },
            data: { remainingLessons: { increment: dto.amount } },
          });
        }
      }

      const newBalance = account.currentBalance + dto.amount;
      await tx.lessonAccount.update({
        where: { id: account.id },
        data: {
          totalRefunded: { increment: dto.amount },
          currentBalance: newBalance,
        },
      });

      const transaction = await tx.lessonTransaction.create({
        data: {
          accountId: account.id,
          packageId: dto.packageId,
          type: LessonTransactionType.REFUND,
          amount: dto.amount,
          balanceAfter: newBalance,
          idempotencyKey: idemHash,
          description: dto.description || `课时退还: ${dto.amount}节`,
          operatorId: dto.operatorId,
        },
      });

      return { transaction, newBalance, idempotent: false };
    });
  }

  async adjustBalance(dto: AdjustLessonBalanceDto, idempotencyKey?: string) {
    const idemKey = this.generateIdempotencyKey('adjust', idempotencyKey);
    const idemHash = this.getIdempotencyHash(idemKey);

    return this.prisma.$transaction(async (tx) => {
      const existingTx = await tx.lessonTransaction.findUnique({
        where: { idempotencyKey: idemHash },
      });
      if (existingTx) {
        return { transaction: existingTx, idempotent: true };
      }

      const account = await tx.lessonAccount.findUnique({
        where: { studentProfileId: dto.studentProfileId },
      });
      if (!account) throw new NotFoundException('Lesson account not found');

      const newBalance = account.currentBalance + dto.amount;
      if (newBalance < 0) {
        throw new BadRequestException('调整后余额不能为负');
      }

      await tx.lessonAccount.update({
        where: { id: account.id },
        data: { currentBalance: newBalance },
      });

      const transaction = await tx.lessonTransaction.create({
        data: {
          accountId: account.id,
          type: LessonTransactionType.ADJUSTMENT,
          amount: dto.amount,
          balanceAfter: newBalance,
          idempotencyKey: idemHash,
          description: dto.reason || `余额调整: ${dto.amount > 0 ? '+' : ''}${dto.amount}`,
          operatorId: dto.operatorId,
        },
      });

      return { transaction, newBalance, idempotent: false };
    });
  }

  async listTransactions(params: {
    accountId?: string;
    type?: string;
    page?: number;
    pageSize?: number;
  }) {
    const { skip, take } = getPaginationParams(params);
    const where: any = {};
    if (params.accountId) where.accountId = params.accountId;
    if (params.type) where.type = params.type;

    const [items, total] = await Promise.all([
      this.prisma.lessonTransaction.findMany({
        where,
        skip,
        take,
        include: { lessonPackage: true, lesson: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.lessonTransaction.count({ where }),
    ]);

    return { items, total, page: params.page || 1, pageSize: params.pageSize || 20 };
  }

  // ============================================================
  // 续费/到期提醒
  // ============================================================

  async checkLowBalance(studentProfileId: string) {
    const account = await this.prisma.lessonAccount.findUnique({
      where: { studentProfileId },
    });
    if (!account) return { lowBalance: false };

    return {
      lowBalance: account.currentBalance <= account.lowBalanceThreshold,
      currentBalance: account.currentBalance,
      threshold: account.lowBalanceThreshold,
    };
  }

  async checkExpiringPackages(days: number = 7, studentProfileId?: string) {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + days);

    const where: any = {
      status: LessonPackageStatus.ACTIVE,
      expiresAt: { lte: thresholdDate },
      remainingLessons: { gt: 0 },
    };

    if (studentProfileId) {
      const account = await this.prisma.lessonAccount.findUnique({
        where: { studentProfileId },
      });
      if (!account) return [];
      where.accountId = account.id;
    }

    return this.prisma.lessonPackage.findMany({
      where,
      include: { account: { include: { student: { include: { user: true } } } },
      orderBy: { expiresAt: 'asc' },
    });
  }
}
