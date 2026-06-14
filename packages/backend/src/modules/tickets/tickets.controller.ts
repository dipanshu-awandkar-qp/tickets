import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '@modules/auth/jwt-auth.guard';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketQueryDto } from './dto/ticket-query.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get('projects/:projectId/tickets')
  findAll(
    @Param('projectId') projectId: string,
    @Query() query: TicketQueryDto,
  ) {
    return this.ticketsService.findAll(projectId, query);
  }

  @Post('projects/:projectId/tickets')
  create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateTicketDto,
    @Request() req: any,
  ) {
    return this.ticketsService.create(dto, projectId, req.user.id);
  }

  @Get('tickets/:id')
  findOne(@Param('id') id: string) {
    return this.ticketsService.findOne(id);
  }

  @Put('tickets/:id')
  update(@Param('id') id: string, @Body() dto: UpdateTicketDto) {
    return this.ticketsService.update(id, dto);
  }

  @Delete('tickets/:id')
  remove(@Param('id') id: string) {
    return this.ticketsService.remove(id);
  }

  @Patch('tickets/:id/status')
  changeStatus(
    @Param('id') id: string,
    @Body() body: { statusId: string },
  ) {
    return this.ticketsService.changeStatus(id, body.statusId);
  }

  @Patch('tickets/:id/assign')
  changeAssignee(
    @Param('id') id: string,
    @Body() body: { assigneeId: string | null },
  ) {
    return this.ticketsService.changeAssignee(id, body.assigneeId);
  }
}
