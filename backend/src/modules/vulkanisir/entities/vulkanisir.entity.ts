import { Expose } from 'class-transformer';

export class VulkanisirListItem {
  @Expose()
  id!: number;

  @Expose()
  log_id!: string;

  @Expose()
  inventory_ban_id!: number;

  @Expose()
  serial_number!: string;

  @Expose()
  emboss_before!: string;

  @Expose()
  emboss_after!: string | null;

  @Expose()
  brand!: string;

  @Expose()
  tire_size_label!: string;

  @Expose()
  vendor_name!: string;

  @Expose()
  status!: string;

  @Expose()
  inspector_name!: string;

  @Expose()
  sent_at!: Date;

  @Expose()
  returned_at!: Date | null;

  @Expose()
  regional_id!: number | null;

  @Expose()
  terminal_id!: number | null;
}

export class VulkanisirDetail extends VulkanisirListItem {
  @Expose()
  odometer_before!: number;

  @Expose()
  odometer_after!: number | null;

  @Expose()
  retread_count_before!: number;

  @Expose()
  inspector_email!: string;

  @Expose()
  notes!: string | null;

  @Expose()
  finished_by!: string | null;

  @Expose()
  cancelled_by!: string | null;

  @Expose()
  cancelled_email!: string | null;

  @Expose()
  cancelled_at!: Date | null;

  @Expose()
  cancel_reason!: string | null;

  @Expose()
  created_at!: Date;

  @Expose()
  updated_at!: Date;
}

export class EligibleBanItem {
  @Expose()
  id!: number;

  @Expose()
  serial_number!: string;

  @Expose()
  emboss_number!: string;

  @Expose()
  brand!: string;

  @Expose()
  tire_size_label!: string;

  @Expose()
  condition!: string;

  @Expose()
  odometer_km!: number;

  @Expose()
  retread_count!: number;

  @Expose()
  warehouse_id!: number;
}
