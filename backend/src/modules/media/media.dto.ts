import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsBoolean,
  IsArray,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CommentAnchorType } from '@prisma/client';

// ============================================================
// 媒体时间轴评论 DTO
// 核心数据模型: Media(媒体) + Timestamp(时间戳) + Anchor(锚点)
//
// 锚点类型与字段对应:
// - TIMESTAMP:  timestampSeconds (单点时间)
// - RANGE:      timestampSeconds + endTimestampSeconds (时间范围)
// - MEASURE:    measureNumber (小节号)
// - NOTE:       noteIndex + measureNumber (音符位置)
// - SECTION:    sectionName (段落名称)
//
// anchorData 为扩展 JSON 字段，存储额外锚点信息
// ============================================================

export class CreateMediaCommentDto {
  @IsString()
  @IsNotEmpty()
  mediaId: string;

  @IsString()
  @IsNotEmpty()
  teacherId: string;

  @IsEnum(CommentAnchorType)
  anchorType: CommentAnchorType;

  @IsOptional()
  @IsObject()
  anchorData?: any;

  @IsOptional()
  @IsNumber()
  timestampSeconds?: number;

  @IsOptional()
  @IsNumber()
  endTimestampSeconds?: number;

  @IsOptional()
  @IsInt()
  measureNumber?: number;

  @IsOptional()
  @IsInt()
  noteIndex?: number;

  @IsOptional()
  @IsString()
  sectionName?: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsOptional()
  @IsBoolean()
  resolved?: boolean;
}

export class UpdateMediaCommentDto {
  @IsOptional()
  @IsObject()
  anchorData?: any;

  @IsOptional()
  @IsNumber()
  timestampSeconds?: number;

  @IsOptional()
  @IsNumber()
  endTimestampSeconds?: number;

  @IsOptional()
  @IsInt()
  measureNumber?: number;

  @IsOptional()
  @IsInt()
  noteIndex?: number;

  @IsOptional()
  @IsString()
  sectionName?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsBoolean()
  resolved?: boolean;
}

// ============================================================
// 评分量规 DTO
// 维度: intonation(音准), rhythm(节奏), dynamics(力度), expression(表现力)
// ============================================================

export class RubricScoreDto {
  @IsString()
  @IsNotEmpty()
  category: string;

  @IsInt()
  score: number;

  @IsOptional()
  @IsInt()
  maxScore?: number;

  @IsOptional()
  @IsString()
  comment?: string;
}

export class CreateSubmissionReviewDto {
  @IsString()
  @IsNotEmpty()
  submissionId: string;

  @IsString()
  @IsNotEmpty()
  teacherId: string;

  @IsString()
  @IsNotEmpty()
  overallComment: string;

  @IsOptional()
  @IsBoolean()
  needsRedo?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RubricScoreDto)
  scores?: RubricScoreDto[];
}

export class UpdateSubmissionReviewDto {
  @IsOptional()
  @IsString()
  overallComment?: string;

  @IsOptional()
  @IsBoolean()
  needsRedo?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RubricScoreDto)
  scores?: RubricScoreDto[];
}
