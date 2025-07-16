import { Module } from '@nestjs/common';
import { PomodoroSessionService } from './pomodoro-session.service';
import { PomodoroSessionController } from './pomodoro-session.controller';
import { PomodoroSession } from './entities/pomodoro-session.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    // Import necessary modules, e.g., TypeOrmModule if using TypeORM
    TypeOrmModule.forFeature([PomodoroSession]), // Uncomment if using TypeORM
  ],
  providers: [PomodoroSessionService],
  controllers: [PomodoroSessionController],
})
export class PomodoroSessionsModule {}
