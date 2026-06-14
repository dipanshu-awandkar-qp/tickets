import { Controller, Get, Post, Put, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'List users in organization' })
  findAll(@CurrentUser('organizationId') organizationId: string) {
    return this.usersService.findAll(organizationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user profile' })
  findById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update user profile' })
  update(
    @Param('id') id: string,
    @Body() body: { firstName?: string; lastName?: string; designation?: string; avatarUrl?: string },
  ) {
    return this.usersService.update(id, body);
  }

  @Post('invite')
  @Roles(UserRole.ORG_ADMIN, UserRole.PROJECT_MANAGER)
  @ApiOperation({ summary: 'Invite a new user to the organization' })
  invite(
    @Body() body: { email: string; firstName?: string; lastName?: string; role?: string },
    @CurrentUser('organizationId') organizationId: string,
  ) {
    return this.usersService.invite({ ...body, organizationId });
  }

  @Patch(':id/deactivate')
  @Roles(UserRole.ORG_ADMIN)
  @ApiOperation({ summary: 'Deactivate a user' })
  deactivate(@Param('id') id: string) {
    return this.usersService.deactivate(id);
  }
}
