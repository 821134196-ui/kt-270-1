import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { CourseModule } from './modules/course/course.module';
import { AssignmentModule } from './modules/assignment/assignment.module';
import { MediaModule } from './modules/media/media.module';
import { AccountModule } from './modules/account/account.module';
import { ProgressModule } from './modules/progress/progress.module';
import { MessageModule } from './modules/message/message.module';

@Module({
  imports: [
    PrismaModule,
    CourseModule,
    AssignmentModule,
    MediaModule,
    AccountModule,
    ProgressModule,
    MessageModule,
  ],
})
export class AppModule {}
