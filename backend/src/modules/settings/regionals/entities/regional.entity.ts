import { Expose, Type } from 'class-transformer';
import { TerminalSummary } from '../../terminals/entities/terminal.entity';

export class Regional {
  @Expose()
  id!: number;

  @Expose()
  code!: string;

  @Expose()
  name!: string;

  @Expose()
  is_active!: boolean;

  @Expose()
  @Type(() => TerminalSummary)
  terminals!: TerminalSummary[];

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}

export class RegionalDetail extends Regional {
  @Expose()
  terminal_count!: number;

  @Expose()
  user_count!: number;

  @Expose()
  fleet_count!: number;
}
