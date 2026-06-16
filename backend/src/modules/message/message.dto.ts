import { IsString, IsOptional, IsNotEmpty, IsEnum, IsArray, IsInt, IsBoolean, IsObject } from 'class-validator';
import { MessageType } from '@prisma/client';

export class SendMessageDto {
  @IsString()
  @IsNotEmpty()
  senderId: string;

  @IsString()
  @IsNotEmpty()
  receiverId: string;

  @IsEnum(MessageType)
  type: MessageType;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsOptional()
  @IsString()
  assignmentId?: string;

  @IsOptional()
  @IsObject()
  metadata?: any;
}

export class CreatePracticeReminderDto {
  @IsString()
  @IsNotEmpty()
  studentProfileId: string;

  @IsString()
  @IsNotEmpty()
  reminderTime: string;

  @IsArray()
  @IsInt({ each: true })
  daysOfWeek: number[];

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;
}

export class UpdatePracticeReminderDto {
  @IsOptional()
  @IsString()
  reminderTime?: string;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  daysOfWeek?: number[];

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;
}
