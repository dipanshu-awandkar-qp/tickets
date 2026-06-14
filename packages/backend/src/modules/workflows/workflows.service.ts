import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { AddStateDto } from './dto/add-state.dto';
import { AddTransitionDto } from './dto/add-transition.dto';

@Injectable()
export class WorkflowsService {
  constructor(private prisma: PrismaService) {}

  async create(projectId: string, dto: CreateWorkflowDto, organizationId: string) {
    return this.prisma.workflow.create({
      data: {
        name: dto.name,
        description: dto.description,
        isDefault: dto.isDefault ?? false,
        projectId,
        organizationId,
      },
    });
  }

  async findByProject(projectId: string) {
    return this.prisma.workflow.findMany({
      where: { projectId },
      include: {
        states: { orderBy: { order: 'asc' } },
        transitions: true,
      },
    });
  }

  async findById(id: string) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id },
      include: {
        states: { orderBy: { order: 'asc' } },
        transitions: {
          include: {
            fromState: true,
            toState: true,
          },
        },
      },
    });
    if (!workflow) throw new NotFoundException('Workflow not found');
    return workflow;
  }

  async update(id: string, dto: Partial<CreateWorkflowDto>) {
    const workflow = await this.prisma.workflow.findUnique({ where: { id } });
    if (!workflow) throw new NotFoundException('Workflow not found');
    return this.prisma.workflow.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string) {
    const workflow = await this.prisma.workflow.findUnique({ where: { id } });
    if (!workflow) throw new NotFoundException('Workflow not found');
    return this.prisma.workflow.delete({ where: { id } });
  }

  async addState(workflowId: string, dto: AddStateDto) {
    const workflow = await this.prisma.workflow.findUnique({ where: { id: workflowId } });
    if (!workflow) throw new NotFoundException('Workflow not found');
    return this.prisma.workflowState.create({
      data: { ...dto, workflowId },
    });
  }

  async addTransition(workflowId: string, dto: AddTransitionDto) {
    const workflow = await this.prisma.workflow.findUnique({ where: { id: workflowId } });
    if (!workflow) throw new NotFoundException('Workflow not found');
    return this.prisma.workflowTransition.create({
      data: { ...dto, workflowId },
    });
  }

  async validateTransition(workflowId: string, fromStateId: string, toStateId: string) {
    const workflow = await this.prisma.workflow.findUnique({ where: { id: workflowId } });
    if (!workflow) throw new NotFoundException('Workflow not found');
    const transition = await this.prisma.workflowTransition.findUnique({
      where: {
        workflowId_fromStateId_toStateId: { workflowId, fromStateId, toStateId },
      },
    });
    return { allowed: !!transition, transition };
  }
}
