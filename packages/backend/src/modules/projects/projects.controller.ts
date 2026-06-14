import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '@modules/auth/jwt-auth.guard';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get('projects')
  findAll(@Request() req: any) {
    return this.projectsService.findAll(req.user.organizationId);
  }

  @Post('projects')
  create(@Body() dto: CreateProjectDto, @Request() req: any) {
    return this.projectsService.create(
      dto,
      req.user.organizationId,
      req.user.id,
    );
  }

  @Get('projects/:id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Put('projects/:id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @Request() req: any,
  ) {
    return this.projectsService.update(id, dto, req.user.organizationId);
  }

  @Delete('projects/:id')
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }

  @Get('projects/:id/members')
  getMembers(@Param('id') id: string) {
    return this.projectsService.getMembers(id);
  }

  @Post('projects/:id/members')
  addMember(
    @Param('id') id: string,
    @Body() body: { userId: string; roleInProject?: string },
  ) {
    return this.projectsService.addMember(id, body.userId, body.roleInProject);
  }

  @Delete('projects/:id/members/:userId')
  removeMember(
    @Param('id') id: string,
    @Param('userId') userId: string,
  ) {
    return this.projectsService.removeMember(id, userId);
  }
}
