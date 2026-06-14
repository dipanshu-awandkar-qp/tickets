import {
  IsOptional,
  IsString,
  IsUUID,
  IsInt,
  Min,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class TicketQueryDto {
  @IsUUID()
  @IsOptional()
  status?: string;

  @IsUUID()
  @IsOptional()
  priority?: string;

  @IsUUID()
  @IsOptional()
  assignee?: string;

  @IsUUID()
  @IsOptional()
  sprint?: string;

  @IsString()
  @IsOptional()
  labels?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  limit?: number = 10;

  @IsString()
  @IsOptional()
  sortBy?: string = 'createdAt';

  @IsEnum(SortOrder)
  @IsOptional()
  sortOrder?: SortOrder = SortOrder.DESC;
}
