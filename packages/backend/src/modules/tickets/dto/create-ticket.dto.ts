import {
  IsString,
  IsOptional,
  IsUUID,
  IsArray,
  IsInt,
  IsDateString,
} from 'class-validator';

export class CreateTicketDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  statusId: string;

  @IsUUID()
  priorityId: string;

  @IsUUID()
  @IsOptional()
  assigneeId?: string;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsInt()
  @IsOptional()
  storyPoints?: number;

  @IsUUID()
  @IsOptional()
  sprintId?: string;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  labelIds?: string[];
}
