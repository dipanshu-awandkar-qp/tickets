import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './shared/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { OrganizationModule } from './modules/organizations/organizations.module';
import { UserModule } from './modules/users/users.module';
import { ProjectModule } from './modules/projects/projects.module';
import { TicketModule } from './modules/tickets/tickets.module';
import { CommentModule } from './modules/comments/comments.module';
import { WorkflowsModule } from './modules/workflows/workflows.module';
import { SprintsModule } from './modules/sprints/sprints.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SearchModule } from './modules/search/search.module';
import { AuditModule } from './modules/audit/audit.module';
import { AttachmentModule } from './modules/attachments/attachments.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    OrganizationModule,
    UserModule,
    ProjectModule,
    TicketModule,
    CommentModule,
    AttachmentModule,
    WorkflowsModule,
    SprintsModule,
    NotificationsModule,
    SearchModule,
    AuditModule,
  ],
})
export class AppModule {}
