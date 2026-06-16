import { IsString, IsOptional, IsEnum, IsInt, IsDateString, IsNotEmpty, IsArray, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { AssignmentStatus, DifficultyLevel, MediaType } from '@prisma/client';

class RepertoireItemDto {
  @IsString()
  @IsNotEmpty()
  repertoireId: string;

  @IsOptional()
  @IsString()
  practiceNote?: string;

  @IsOptional()
  @IsInt()
  targetTempoBpm?: number;

  @IsOptional()
  @IsString()
  targetMeasures?: string;
}

class AttachmentDto {
  @IsEnum(MediaType)
  type: MediaType;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  url: string;

  @IsOptional()
  @IsInt()
  sizeBytes?: number;
}

export class CreateAssignmentDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty()
  teacherId: string;

  @IsString()
  @IsNotEmpty()
  relationId: string;

  @IsOptional()
  @IsEnum(AssignmentStatus)
  status?: AssignmentStatus;

  @IsDateString()
  deadline: string;

  @IsEnum(DifficultyLevel)
  difficulty: DifficultyLevel;

  @IsString()
  @IsNotEmpty()
  practiceRequirement: string;

  @IsOptional()
  @IsObject()
  repeatSchedule?: any;

  @IsOptional()
  @IsObject()
  metronomeConfig?: any;

  @IsOptional()
  @IsObject()
  tunerConfig?: any;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RepertoireItemDto)
  repertoires?: RepertoireItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}

export class UpdateAssignmentDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(AssignmentStatus)
  status?: AssignmentStatus;

  @IsOptional()
  @IsDateString()
  deadline?: string;

  @IsOptional()
  @IsEnum(DifficultyLevel)
  difficulty?: DifficultyLevel;

  @IsOptional()
  @IsString()
  practiceRequirement?: string;

  @IsOptional()
  @IsObject()
  repeatSchedule?: any;

  @IsOptional()
  @IsObject()
  metronomeConfig?: any;

  @IsOptional()
  @IsObject()
  tunerConfig?: any;
}

export class CreateSubmissionDto {
  @IsString()
  @IsNotEmpty()
  assignmentId: string;

  @IsString()
  @IsNotEmpty()
  studentId: string;
}

class SubmissionMediaDto {
  @IsEnum(MediaType)
  type: MediaType;

  @IsString()
  @IsNotEmpty()
  url: string;

  @IsOptional()
  name?: string;

  @IsOptional()
  @IsInt()
  durationSeconds?: number;

  @IsOptional()
  @IsObject()
  metronomeConfig?: any;

  @IsOptional()
  @IsObject()
  tunerConfig?: any;
}

export class UpdateSubmissionDto {
  @IsOptional()
  @IsString()
  selfEvaluation?: string;

  @IsOptional()
  @IsInt()
  selfScore?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubmissionMediaDto)
  mediaFiles?: SubmissionMediaDto[];
}

export class SubmitAssignmentDto {
  @IsString()
  selfEvaluation: string;

  @IsInt()
  selfScore: number;
}

export class CreatePracticeLogDto {
  @IsString()
  @IsNotEmpty()
  submissionId: string;

  @IsString()
  @IsNotEmpty()
  studentId: string;

  @IsInt()
  durationMinutes: number;

  @IsOptional()
  @IsObject()
  metronomeConfig?: any;

  @IsOptional()
  @IsObject()
  tunerConfig?: any;

  @IsOptional()
  @IsDateString()
  practiceDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
