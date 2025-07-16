import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  PomodoroSession,
  SessionType,
} from './entities/pomodoro-session.entity';
import { Repository } from 'typeorm';
import { StartSessionDto } from './dto/start-session.dto';
import { IsNull } from 'typeorm';

const SESSION_DURATIONS = {
  pomodoro: 25 * 60, // 25 minutes
  short_break: 5 * 60, // 5 minutes
  long_break: 15 * 60, // 15 minutes
};

@Injectable()
export class PomodoroSessionService {
  constructor(
    @InjectRepository(PomodoroSession)
    private readonly sessionRepo: Repository<PomodoroSession>,
  ) {}

  async startSession(
    userId: number,
    dto: StartSessionDto,
  ): Promise<PomodoroSession> {
    const activeSession = await this.sessionRepo.findOne({
      where: { userId, endTime: IsNull() },
      order: { startTime: 'DESC' },
    });

    console.log('Active session:', activeSession);

    // Step 2: End it if exists
    if (activeSession) {
      const now = new Date();
      activeSession.endTime = now;
      activeSession.duration = Math.floor(
        (+now - +activeSession.startTime) / 1000,
      ); // duration in seconds
      await this.sessionRepo.save(activeSession);
    }

    // Step 3: Start new session
    const expectedDuration = SESSION_DURATIONS[dto.type];

    const session = this.sessionRepo.create({
      userId,
      type: dto.type,
      startTime: new Date(),
      taskId: dto.taskId !== undefined ? dto.taskId : undefined,
      expectedDuration,
    });

    return this.sessionRepo.save(session);
  }

  async endSession(
    sessionId: number,
    userId: number,
  ): Promise<PomodoroSession> {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId, userId },
    });

    if (!session) {
      throw new NotFoundException('Session not found or unauthorized');
    }

    if (session.endTime) {
      throw new ForbiddenException('Session is already ended');
    }

    const endTime = new Date();
    const duration = Math.floor((+endTime - +session.startTime) / 1000); // in seconds

    session.endTime = endTime;
    session.duration = duration;

    return this.sessionRepo.save(session);
  }

  async getCurrentSession(userId: number): Promise<PomodoroSession | null> {
    return this.sessionRepo.findOne({
      where: {
        userId,
        endTime: IsNull(),
      },
      order: {
        startTime: 'DESC',
      },
    });
  }
}
