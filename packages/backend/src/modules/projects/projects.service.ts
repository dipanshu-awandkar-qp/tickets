import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '@shared/prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  private generateKey(name: string): string {
    const cleaned = name.replace(/[^a-zA-Z0-9\s]/g, '').trim();
    const words = cleaned.split(/\s+/).filter(Boolean);

    let key: string;
    if (words.length === 1) {
      key = words[0].substring(0, 4).toUpperCase();
    } else {
      key = words
        .map((w) => w[0])
        .join('')
        .substring(0, 4)
        .toUpperCase();
    }

    if (key.length < 2) {
      key = (cleaned.substring(0, 3) || 'PRJ').toUpperCase();
    }

    return key;
  }

  private async ensureUniqueKey(
    baseKey: string,
    excludeId?: string,
  ): Promise<string> {
    let key = baseKey;
    let suffix = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await this.prisma.project.findUnique({
        where: { key },
      });
      if (!existing || (excludeId && existing.id === excludeId)) break;
      suffix++;
      key = `${baseKey}${suffix}`;
    }
    return key;
  }

  async findAll(organizationId: string) {
    return this.prisma.project.findMany({
      where: { organizationId },
      include: {
        _count: {
          select: { members: true, tickets: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        _count: {
          select: { members: true, tickets: true },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project with id ${id} not found`);
    }

    return project;
  }

  async create(dto: CreateProjectDto, organizationId: string, userId: string) {
    const key = dto.key || this.generateKey(dto.name);
    const uniqueKey = await this.ensureUniqueKey(key);

    const project = await this.prisma.project.create({
      data: {
        name: dto.name,
        key: uniqueKey,
        description: dto.description,
        organizationId,
        members: {
          create: {
            userId,
            roleInProject: 'PROJECT_MANAGER',
          },
        },
      },
      include: {
        _count: {
          select: { members: true, tickets: true },
        },
      },
    });

    return project;
  }

  async update(id: string, dto: UpdateProjectDto, organizationId: string) {
    await this.findOne(id);

    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.key !== undefined) {
      data.key = await this.ensureUniqueKey(dto.key, id);
    }

    return this.prisma.project.update({
      where: { id },
      data,
      include: {
        _count: {
          select: { members: true, tickets: true },
        },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.project.delete({ where: { id } });
  }

  async getMembers(projectId: string) {
    await this.findOne(projectId);
    return this.prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            role: true,
          },
        },
      },
      orderBy: { addedAt: 'asc' },
    });
  }

  async addMember(
    projectId: string,
    userId: string,
    roleInProject?: string,
  ) {
    await this.findOne(projectId);

    const existing = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
    if (existing) {
      throw new ConflictException('User is already a member of this project');
    }

    return this.prisma.projectMember.create({
      data: { projectId, userId, roleInProject },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            role: true,
          },
        },
      },
    });
  }

  async removeMember(projectId: string, userId: string) {
    await this.findOne(projectId);

    const member = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
    if (!member) {
      throw new NotFoundException('Member not found in this project');
    }

    return this.prisma.projectMember.delete({
      where: { projectId_userId: { projectId, userId } },
    });
  }
}
