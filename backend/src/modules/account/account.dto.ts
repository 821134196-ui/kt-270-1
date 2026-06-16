import { IsString, IsOptional, IsInt, IsNotEmpty, IsDateString, IsDecimal, Min } from 'class-validator';

// ============================================================
// 课时账户 DTO
// ============================================================

export class CreateLessonAccountDto {
  @IsString()
  @IsNotEmpty()
  studentProfileId: string;

  @IsOptional()
  @IsInt()
  lowBalanceThreshold?: number;
}

// ============================================================
// 课时包购买 DTO
// ============================================================

export class PurchaseLessonPackageDto {
  @IsString()
  @IsNotEmpty()
  studentProfileId: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  @Min(1)
  totalLessons: number;

  @IsDecimal()
  price: string;

  @IsOptional()
  @IsInt()
  validityDays?: number;

  @IsOptional()
  @IsString()
  operatorId?: string;
}

// ============================================================
// 课时扣减 DTO (幂等)
// ============================================================

export class DeductLessonDto {
  @IsString()
  @IsNotEmpty()
  studentProfileId: string;

  @IsInt()
  @Min(1)
  amount: number;

  @IsOptional()
  @IsString()
  lessonId?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  operatorId?: string;
}

// ============================================================
// 课时退还 DTO
// ============================================================

export class RefundLessonDto {
  @IsString()
  @IsNotEmpty()
  studentProfileId: string;

  @IsInt()
  @Min(1)
  amount: number;

  @IsOptional()
  @IsString()
  packageId?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  operatorId?: string;
}

// ============================================================
// 余额调整 DTO
// ============================================================

export class AdjustLessonBalanceDto {
  @IsString()
  @IsNotEmpty()
  studentProfileId: string;

  @IsInt()
  amount: number;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsString()
  operatorId?: string;
}
