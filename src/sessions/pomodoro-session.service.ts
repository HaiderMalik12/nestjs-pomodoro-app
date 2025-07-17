import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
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
import { SessionQueueService } from './queues/pomodoro-session.queue';

const SESSION_DURATIONS = {
  pomodoro: 25 * 60, // 25 minutes
  short_break: 5 * 60, // 5 minutes
  long_break: 15 * 60, // 15 minutes
  test: 1 * 60, // 1 minute for testing
};

@Injectable()
export class PomodoroSessionService {
  constructor(
    @InjectRepository(PomodoroSession)
    private readonly sessionRepo: Repository<PomodoroSession>,
    private readonly sessionQueue: SessionQueueService,
  ) {}

  async startSession(
    userId: number,
    dto: StartSessionDto,
  ): Promise<PomodoroSession> {
    // Step 1: End existing session if any
    const activeSession = await this.sessionRepo.findOne({
      where: { userId, endTime: IsNull() },
      order: { startTime: 'DESC' },
    });

    if (activeSession) {
      throw new BadRequestException('There is already an active session');
    }

    // Step 2: Start new session
    const expectedDuration = SESSION_DURATIONS[dto.type];
    if (!expectedDuration) {
      throw new Error(`Unknown session type: ${dto.type}`);
    }

    const newSession = this.sessionRepo.create({
      userId,
      type: dto.type,
      startTime: new Date(),
      taskId: dto.taskId !== undefined ? dto.taskId : undefined,
      expectedDuration,
    });

    const results = await this.sessionRepo.save(newSession);

    // Step 3: Schedule session end
    await this.sessionQueue.scheduleSessionEndJob(results.id, expectedDuration);

    return results;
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

  async autoEndAndTransition(sessionId: number): Promise<void> {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
    });

    if (!session) throw new NotFoundException('Session not found');

    // Already ended? Do nothing
    if (session.endTime) return;

    const now = new Date();
    session.endTime = now;
    session.duration = Math.floor((+now - +session.startTime) / 1000); // in seconds
    await this.sessionRepo.save(session);

    console.log(`✅ Ended session ${sessionId} at ${now.toISOString()}`);

    // If it was a pomodoro, create a short break session
    if (
      session.type === SessionType.POMODORO ||
      session.type === SessionType.TEST
    ) {
      const breakSession = this.sessionRepo.create({
        userId: session.userId,
        type: SessionType.SHORT_BREAK,
        startTime: new Date(),
        expectedDuration: 5 * 60, // 5 minutes
      });

      const savedBreak = await this.sessionRepo.save(breakSession);

      console.log(`🌿 Started short break session (id: ${savedBreak.id})`);

      // Schedule auto-end for short break too
      await this.sessionQueue.scheduleSessionEndJob(
        savedBreak.id,
        savedBreak.expectedDuration,
      );
    }
  }
}
