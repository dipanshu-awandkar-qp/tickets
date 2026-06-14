import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async search(q: string, type?: string, limit = 10) {
    const results: Record<string, unknown[]> = {};

    if (!type || type === 'tickets') {
      results.tickets = await this.prisma.ticket.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
            { uniqueTicketNumber: { contains: q } },
          ],
        },
        take: limit,
        include: {
          project: { select: { id: true, name: true, key: true } },
          status: { select: { id: true, name: true, category: true } },
          priority: { select: { id: true, name: true, level: true } },
          assignee: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
        orderBy: { updatedAt: 'desc' },
      });
    }

    if (!type || type === 'projects') {
      results.projects = await this.prisma.project.findMany({
        where: {
          OR: [
            { name: { contains: q } },
            { key: { contains: q } },
          ],
        },
        take: limit,
      });
    }

    if (!type || type === 'users') {
      results.users = await this.prisma.user.findMany({
        where: {
          OR: [
            { firstName: { contains: q } },
            { lastName: { contains: q } },
            { email: { contains: q } },
          ],
        },
        take: limit,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          avatarUrl: true,
          designation: true,
        },
      });
    }

    return results;
  }
}
