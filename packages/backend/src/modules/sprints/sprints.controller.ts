import { Controller, Get, Post, Put, Patch, Delete, Param, Body, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { SprintsService } from './sprints.service';
import { CreateSprintDto } from './dto/create-sprint.dto';
import { UpdateSprintDto } from './dto/update-sprint.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
@UseGuards(JwtAuthGuard)
export class SprintsController {
  constructor(private readonly sprintsService: SprintsService) {}

  @Get('projects/:projectId/sprints')
  findByProject(@Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.sprintsService.findByProject(projectId);
  }

  @Post('projects/:projectId/sprints')
  create(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateSprintDto,
  ) {
    return this.sprintsService.create(projectId, dto);
  }

  @Get('sprints/:id')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.sprintsService.findById(id);
  }

  @Put('sprints/:id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSprintDto,
  ) {
    return this.sprintsService.update(id, dto);
  }

  @Delete('sprints/:id')
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.sprintsService.delete(id);
  }

  @Patch('sprints/:id/start')
  start(@Param('id', ParseUUIDPipe) id: string) {
    return this.sprintsService.start(id);
  }

  @Patch('sprints/:id/complete')
  complete(@Param('id', ParseUUIDPipe) id: string) {
    return this.sprintsService.complete(id);
  }

  @Post('sprints/:id/tickets')
  addTickets(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('ticketIds') ticketIds: string[],
  ) {
    return this.sprintsService.addTickets(id, ticketIds);
  }

  @Delete('sprints/:id/tickets/:ticketId')
  removeTicket(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
  ) {
    return this.sprintsService.removeTicket(id, ticketId);
  }
}
