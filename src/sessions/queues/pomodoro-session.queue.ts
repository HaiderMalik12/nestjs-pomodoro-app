import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Injectable } from '@nestjs/common';

@Injectable()
export class SessionQueueService {
  constructor(@InjectQueue('sessions') private readonly sessionQueue: Queue) {}

  async scheduleSessionEndJob(sessionId: number, delayInSeconds: number) {
    await this.sessionQueue.add(
      'end-session',
      { sessionId },
      {
        delay: delayInSeconds * 1000, // milliseconds
        attempts: 3,
        backoff: 1000,
        removeOnComplete: true,
      },
    );
  }
}
