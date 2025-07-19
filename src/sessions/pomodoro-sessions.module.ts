import { Module } from '@nestjs/common';
import { PomodoroSessionService } from './pomodoro-session.service';
import { PomodoroSessionController } from './pomodoro-session.controller';
import { PomodoroSession } from './entities/pomodoro-session.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { SessionQueueService } from './queues/pomodoro-session.queue';
import { SessionProcessor } from './consumers/pomodoro-session.processor';
import { User } from 'src/users/entities/user.entity';
import { Task } from 'src/tasks/entities/task.entity';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'sessions',
    }),
    TypeOrmModule.forFeature([PomodoroSession, User, Task]),
  ],
  providers: [PomodoroSessionService, SessionQueueService, SessionProcessor],
  controllers: [PomodoroSessionController],
})
export class PomodoroSessionsModule {}
