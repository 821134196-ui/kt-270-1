import { IsString, IsOptional, IsEnum, IsInt, IsDateString, IsNotEmpty, IsBoolean, IsArray } from 'class-validator';
import { RelationType, InstrumentType, ExamBoard, DifficultyLevel } from '@prisma/client';

export class CreateTeacherStudentRelationDto {
  @IsString()
  @IsNotEmpty()
  teacherProfileId: string;

  @IsString()
  @IsNotEmpty()
  studentProfileId: string;

  @IsEnum(RelationType)
  type: RelationType;

  @IsOptional()
  @IsString()
  className?: string;

  @IsEnum(InstrumentType)
  instrumentType: InstrumentType;

  @IsOptional()
  @IsString()
  currentGradeLevelId?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateTeacherStudentRelationDto {
  @IsOptional()
  @IsEnum(RelationType)
  type?: RelationType;

  @IsOptional()
  @IsString()
  className?: string;

  @IsOptional()
  @IsString()
  currentGradeLevelId?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class CreateRepertoireDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  composer?: string;

  @IsEnum(InstrumentType)
  instrumentType: InstrumentType;

  @IsOptional()
  @IsString()
  gradeLevelId?: string;

  @IsEnum(DifficultyLevel)
  difficulty: DifficultyLevel;

  @IsOptional()
  @IsInt()
  durationSeconds?: number;

  @IsOptional()
  @IsString()
  timeSignature?: string;

  @IsOptional()
  @IsString()
  keySignature?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  scoreUrl?: string;

  @IsOptional()
  @IsString()
  referenceAudioUrl?: string;

  @IsOptional()
  @IsString()
  referenceVideoUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class UpdateRepertoireDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  composer?: string;

  @IsOptional()
  @IsEnum(DifficultyLevel)
  difficulty?: DifficultyLevel;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class CreateGradeLevelDto {
  @IsEnum(ExamBoard)
  examBoard: ExamBoard;

  @IsEnum(InstrumentType)
  instrumentType: InstrumentType;

  @IsInt()
  level: number;

  @IsString()
  @IsNotEmpty()
  displayName: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateLessonDto {
  @IsString()
  @IsNotEmpty()
  relationId: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsDateString()
  scheduledAt: string;

  @IsOptional()
  @IsInt()
  durationMinutes?: number;

  @IsOptional()
  @IsInt()
  lessonCost?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateLessonDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @IsOptional()
  @IsInt()
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
