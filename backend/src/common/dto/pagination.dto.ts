import { IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number = 20;
}

export function getPaginationParams(dto: PaginationDto) {
  const page = dto.page || 1;
  const pageSize = dto.pageSize || 20;
  return {
    skip: (page - 1) * pageSize,
    take: pageSize,
  };
}
