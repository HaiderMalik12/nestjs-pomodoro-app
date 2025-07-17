import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { PomodoroSession } from '../entities/pomodoro-session.entity';
import { PomodoroSessionService } from '../pomodoro-session.service';

@Processor('sessions')
export class SessionProcessor {
  constructor(private readonly sessionsService: PomodoroSessionService) {}

  @Process('end-session')
  async handleEndSession(job: Job<{ sessionId: number }>) {
    const { sessionId } = job.data;

    console.log(`⏰ Auto-ending session ${sessionId}...`);

    // Ends session and optionally starts break
    await this.sessionsService.autoEndAndTransition(sessionId);
  }
}
