export type ChassisTireStatus = 'empty' | 'pending' | 'ok' | 'warn' | 'danger';

export type ChassisPositionStatusMap = Record<string, ChassisTireStatus>;
