import { Expose, Type } from 'class-transformer';

export class TvcFollowUpTriggeringComponent {
  @Expose()
  component!: string;

  @Expose()
  is_critical!: boolean;

  @Expose()
  catatan!: string | null;
}

export class TvcFollowUpLinks {
  @Expose()
  mutasi_ba_id!: number | null;

  @Expose()
  vulkanisir_log_id!: string | null;
}

export class TvcFollowUpItem {
  @Expose()
  id!: number;

  @Expose()
  tire_position!: string;

  @Expose()
  inventory_ban_id!: number;

  @Expose()
  serial_number!: string;

  @Expose()
  severity!: string;

  @Expose()
  @Type(() => TvcFollowUpTriggeringComponent)
  triggering_components!: TvcFollowUpTriggeringComponent[];

  @Expose()
  recommended_action!: string;

  @Expose()
  allowed_actions!: string[];

  @Expose()
  status!: string;

  @Expose()
  action_type!: string | null;

  @Expose()
  action_notes!: string | null;

  @Expose()
  monitor_until!: Date | null;

  @Expose()
  executed_by_name!: string | null;

  @Expose()
  executed_by_email!: string | null;

  @Expose()
  executed_at!: Date | null;

  @Expose()
  tire_transaction_log_id!: number | null;

  @Expose()
  vulkanisir_id!: number | null;

  @Expose()
  @Type(() => TvcFollowUpLinks)
  links!: TvcFollowUpLinks;
}

export class TvcFollowUpOptions {
  @Expose()
  tire_position!: string;

  @Expose()
  serial_number!: string;

  @Expose()
  severity!: string;

  @Expose()
  @Type(() => TvcFollowUpTriggeringComponent)
  triggering_components!: TvcFollowUpTriggeringComponent[];

  @Expose()
  recommended_action!: string;

  @Expose()
  allowed_actions!: string[];

  @Expose()
  vulcanisir_eligible!: boolean;

  @Expose()
  ban_still_mounted!: boolean;
}

export class ExecuteTvcFollowUpResult {
  @Expose()
  @Type(() => TvcFollowUpItem)
  follow_up!: TvcFollowUpItem;

  @Expose()
  follow_up_status!: string | null;

  @Expose()
  follow_up_open_count!: number;
}
