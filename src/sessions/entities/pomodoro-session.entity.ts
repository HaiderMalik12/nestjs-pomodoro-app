// src/sessions/entities/session.entity.ts

import { Task } from 'src/tasks/entities/task.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

export enum SessionType {
  POMODORO = 'pomodoro',
  SHORT_BREAK = 'short_break',
  LONG_BREAK = 'long_break',
  TEST = 'test',
}

@Entity()
export class PomodoroSession {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column({
    type: 'enum',
    enum: SessionType,
  })
  type: SessionType;

  @Column({ type: 'timestamptz' })
  startTime: Date;

  @Column({ type: 'timestamptz', nullable: true })
  endTime: Date;

  @Column({ type: 'int', nullable: true })
  duration: number; // in minutes or seconds

  @Column({ type: 'int', nullable: true })
  expectedDuration: number; // in seconds

  @Column({ nullable: true })
  taskId: number;

  @ManyToOne(() => Task, (task) => task.sessions, { nullable: true })
  @JoinColumn({ name: 'taskId' })
  task: Task;
}
