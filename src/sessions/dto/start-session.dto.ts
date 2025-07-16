import { IsEnum, IsInt, IsOptional } from 'class-validator';
import { SessionType } from '../entities/pomodoro-session.entity';

export class StartSessionDto {
  @IsEnum(SessionType)
  type: SessionType;

  @IsOptional()
  @IsInt()
  taskId?: number;
}
