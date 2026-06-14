import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { CreateSprintDto } from './dto/create-sprint.dto';
import { UpdateSprintDto } from './dto/update-sprint.dto';

@Injectable()
export class SprintsService {
  constructor(private prisma: PrismaService) {}

  async findByProject(projectId: string) {
    return this.prisma.sprint.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(projectId: string, dto: CreateSprintDto) {
    return this.prisma.sprint.create({
      data: {
        name: dto.name,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        goal: dto.goal,
        projectId,
      },
    });
  }

  async findById(id: string) {
    const sprint = await this.prisma.sprint.findUnique({
      where: { id },
      include: {
        tickets: {
          include: {
            status: true,
            priority: true,
            assignee: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
    if (!sprint) throw new NotFoundException('Sprint not found');
    return sprint;
  }

  async update(id: string, dto: UpdateSprintDto) {
    const sprint = await this.prisma.sprint.findUnique({ where: { id } });
    if (!sprint) throw new NotFoundException('Sprint not found');
    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.goal !== undefined) data.goal = dto.goal;
    if (dto.startDate !== undefined) data.startDate = new Date(dto.startDate);
    if (dto.endDate !== undefined) data.endDate = new Date(dto.endDate);
    return this.prisma.sprint.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    const sprint = await this.prisma.sprint.findUnique({ where: { id } });
    if (!sprint) throw new NotFoundException('Sprint not found');
    return this.prisma.sprint.delete({ where: { id } });
  }

  async start(id: string) {
    const sprint = await this.prisma.sprint.findUnique({ where: { id } });
    if (!sprint) throw new NotFoundException('Sprint not found');
    return this.prisma.sprint.update({
      where: { id },
      data: { status: 'active' },
    });
  }

  async complete(id: string) {
    const sprint = await this.prisma.sprint.findUnique({ where: { id } });
    if (!sprint) throw new NotFoundException('Sprint not found');
    return this.prisma.sprint.update({
      where: { id },
      data: { status: 'completed' },
    });
  }

  async addTickets(id: string, ticketIds: string[]) {
    const sprint = await this.prisma.sprint.findUnique({ where: { id } });
    if (!sprint) throw new NotFoundException('Sprint not found');
    await this.prisma.ticket.updateMany({
      where: { id: { in: ticketIds } },
      data: { sprintId: id },
    });
    return this.findById(id);
  }

  async removeTicket(id: string, ticketId: string) {
    const sprint = await this.prisma.sprint.findUnique({ where: { id } });
    if (!sprint) throw new NotFoundException('Sprint not found');
    await this.prisma.ticket.update({
      where: { id: ticketId },
      data: { sprintId: null },
    });
    return this.findById(id);
  }
}
