import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { StartSessionDto } from './dto/start-session.dto';
import { AuthGuard } from '@nestjs/passport';
import { PomodoroSessionService } from './pomodoro-session.service';

@Controller('pomodoro-session')
export class PomodoroSessionController {
  constructor(private sessionsService: PomodoroSessionService) {}
  @UseGuards(AuthGuard('jwt'))
  @Post('start')
  async startSession(@Body() dto: StartSessionDto, @Req() req) {
    const userId = req.user.id; // from JWT
    const session = await this.sessionsService.startSession(userId, dto);
    return session;
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id/end')
  async endSession(@Param('id', ParseIntPipe) sessionId: number, @Req() req) {
    const userId = req.user.id;
    const session = await this.sessionsService.endSession(sessionId, userId);
    return session;
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('current')
  async getCurrentSession(@Req() req) {
    const userId = req.user.id;
    const session = await this.sessionsService.getCurrentSession(userId);

    if (!session) {
      return { message: 'No active session' };
    }

    return session;
  }
}
