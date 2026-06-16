import { IsString, IsOptional, IsNotEmpty, IsNumber, IsObject, IsDateString } from 'class-validator';

export class CreateProgressRecordDto {
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @IsOptional()
  @IsString()
  repertoireId?: string;

  @IsOptional()
  @IsString()
  gradeLevelId?: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsNumber()
  value: number;

  @IsOptional()
  @IsDateString()
  recordedAt?: string;

  @IsOptional()
  @IsObject()
  metadata?: any;
}
