import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { WorkflowsService } from './workflows.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { AddStateDto } from './dto/add-state.dto';
import { AddTransitionDto } from './dto/add-transition.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class WorkflowsController {
  constructor(private readonly workflowsService: WorkflowsService) {}

  @Post('projects/:projectId/workflows')
  create(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateWorkflowDto,
    @CurrentUser() user: any,
  ) {
    return this.workflowsService.create(projectId, dto, user.organizationId);
  }

  @Get('projects/:projectId/workflows')
  findByProject(@Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.workflowsService.findByProject(projectId);
  }

  @Get('workflows/:id')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.workflowsService.findById(id);
  }

  @Put('workflows/:id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateWorkflowDto>,
  ) {
    return this.workflowsService.update(id, dto);
  }

  @Delete('workflows/:id')
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.workflowsService.delete(id);
  }

  @Post('workflows/:id/states')
  addState(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddStateDto,
  ) {
    return this.workflowsService.addState(id, dto);
  }

  @Post('workflows/:id/transitions')
  addTransition(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddTransitionDto,
  ) {
    return this.workflowsService.addTransition(id, dto);
  }

  @Get('workflows/:id/validate/:fromStateId/:toStateId')
  validateTransition(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('fromStateId', ParseUUIDPipe) fromStateId: string,
    @Param('toStateId', ParseUUIDPipe) toStateId: string,
  ) {
    return this.workflowsService.validateTransition(id, fromStateId, toStateId);
  }
}
