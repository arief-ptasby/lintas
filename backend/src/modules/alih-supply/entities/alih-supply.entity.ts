import { Expose } from 'class-transformer';

export class AlihSupplyListItem {
  @Expose()
  id!: number;

  @Expose()
  log_id!: string;

  @Expose()
  vehicle_id!: number;

  @Expose()
  fleet_code!: string;

  @Expose()
  plate_number!: string;

  @Expose()
  from_regional_id!: number;

  @Expose()
  from_terminal_id!: number;

  @Expose()
  to_regional_id!: number;

  @Expose()
  to_terminal_id!: number;

  @Expose()
  from_regional_code!: string;

  @Expose()
  from_terminal_code!: string;

  @Expose()
  to_regional_code!: string;

  @Expose()
  to_terminal_code!: string;

  @Expose()
  start_date!: Date;

  @Expose()
  end_date!: Date | null;

  @Expose()
  status!: string;

  @Expose()
  submitter_name!: string;

  @Expose()
  submitted_at!: Date;
}

export class AlihSupplyDetail extends AlihSupplyListItem {
  @Expose()
  notes!: string | null;

  @Expose()
  submitter_email!: string;

  @Expose()
  approver_name!: string | null;

  @Expose()
  approver_email!: string | null;

  @Expose()
  approved_at!: Date | null;

  @Expose()
  approval_notes!: string | null;

  @Expose()
  cancelled_by!: string | null;

  @Expose()
  cancelled_email!: string | null;

  @Expose()
  cancelled_at!: Date | null;

  @Expose()
  cancel_reason!: string | null;

  @Expose()
  finished_by!: string | null;

  @Expose()
  finished_email!: string | null;

  @Expose()
  finished_at!: Date | null;

  @Expose()
  finish_notes!: string | null;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}
