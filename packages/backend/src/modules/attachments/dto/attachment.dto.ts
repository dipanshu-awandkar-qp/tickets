import { IsString, IsOptional, IsNumber, IsUUID } from 'class-validator';

export class CreateAttachmentDto {
  @IsString()
  fileName: string;

  @IsString()
  fileUrl: string;

  @IsString()
  fileType: string;

  @IsNumber()
  fileSize: number;
}

export class AttachmentResponseDto {
  id: string;
  ticketId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  uploadedById: string;
  createdAt: Date;
  updatedAt: Date;
}
