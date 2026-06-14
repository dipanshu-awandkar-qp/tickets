import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@shared/prisma/prisma.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketQueryDto, SortOrder } from './dto/ticket-query.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly ticketInclude = {
    status: true,
    priority: true,
    reporter: {
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
      },
    },
    assignee: {
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
      },
    },
    labels: {
      include: {
        label: true,
      },
    },
    sprint: true,
  };

  private async generateUniqueTicketNumber(projectId: string): Promise<string> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { key: true },
    });
    if (!project) {
      throw new NotFoundException(`Project with id ${projectId} not found`);
    }

    const lastTicket = await this.prisma.ticket.findFirst({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      select: { uniqueTicketNumber: true },
    });

    let nextNumber = 1;
    if (lastTicket) {
      const parts = lastTicket.uniqueTicketNumber.split('-');
      const numStr = parts[parts.length - 1];
      const num = parseInt(numStr, 10);
      if (!isNaN(num)) {
        nextNumber = num + 1;
      }
    }

    return `${project.key}-${String(nextNumber).padStart(3, '0')}`;
  }

  async findAll(projectId: string, query: TicketQueryDto) {
    const where: Prisma.TicketWhereInput = { projectId };

    if (query.status) where.statusId = query.status;
    if (query.priority) where.priorityId = query.priority;
    if (query.assignee) where.assigneeId = query.assignee;
    if (query.sprint) where.sprintId = query.sprint;

    if (query.labels) {
      const labelIds = query.labels.split(',').map((s) => s.trim());
      where.labels = {
        some: {
          labelId: { in: labelIds },
        },
      };
    }

    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const orderBy: Prisma.TicketOrderByWithRelationInput = {};
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder: 'asc' | 'desc' = (query.sortOrder === SortOrder.ASC ? 'asc' : 'desc');

    const allowedSortFields: (keyof Prisma.TicketOrderByWithRelationInput)[] = [
      'createdAt',
      'updatedAt',
      'title',
      'dueDate',
      'storyPoints',
    ];
    if (allowedSortFields.includes(sortBy as keyof Prisma.TicketOrderByWithRelationInput)) {
      (orderBy as any)[sortBy] = sortOrder;
    } else {
      orderBy.createdAt = sortOrder;
    }

    const [data, total] = await Promise.all([
      this.prisma.ticket.findMany({
        where,
        include: this.ticketInclude,
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.ticket.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: this.ticketInclude,
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with id ${id} not found`);
    }

    return ticket;
  }

  async create(dto: CreateTicketDto, projectId: string, reporterId: string) {
    const uniqueTicketNumber = await this.generateUniqueTicketNumber(projectId);

    const ticket = await this.prisma.ticket.create({
      data: {
        title: dto.title,
        description: dto.description,
        projectId,
        statusId: dto.statusId,
        priorityId: dto.priorityId,
        reporterId,
        assigneeId: dto.assigneeId,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        storyPoints: dto.storyPoints,
        sprintId: dto.sprintId,
        uniqueTicketNumber,
        labels: dto.labelIds?.length
          ? {
              create: dto.labelIds.map((labelId) => ({ labelId })),
            }
          : undefined,
      },
      include: this.ticketInclude,
    });

    return ticket;
  }

  async update(id: string, dto: UpdateTicketDto) {
    await this.findOne(id);

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.statusId !== undefined) data.statusId = dto.statusId;
    if (dto.priorityId !== undefined) data.priorityId = dto.priorityId;
    if (dto.assigneeId !== undefined) data.assigneeId = dto.assigneeId;
    if (dto.dueDate !== undefined) data.dueDate = new Date(dto.dueDate);
    if (dto.storyPoints !== undefined) data.storyPoints = dto.storyPoints;
    if (dto.sprintId !== undefined) data.sprintId = dto.sprintId;

    if (dto.labelIds !== undefined) {
      await this.prisma.ticketLabel.deleteMany({ where: { ticketId: id } });
      if (dto.labelIds.length > 0) {
        await this.prisma.ticketLabel.createMany({
          data: dto.labelIds.map((labelId) => ({ ticketId: id, labelId })),
        });
      }
    }

    return this.prisma.ticket.update({
      where: { id },
      data,
      include: this.ticketInclude,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.ticket.delete({ where: { id } });
  }

  async changeStatus(id: string, statusId: string) {
    await this.findOne(id);
    return this.prisma.ticket.update({
      where: { id },
      data: { statusId },
      include: this.ticketInclude,
    });
  }

  async changeAssignee(id: string, assigneeId: string | null) {
    await this.findOne(id);
    return this.prisma.ticket.update({
      where: { id },
      data: { assigneeId },
      include: this.ticketInclude,
    });
  }
}
