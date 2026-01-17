
export enum ActivityType {
  BINARY = 'binary',
  NUMERIC = 'numeric',
  DERROTA = 'derrota'
}

export enum Frequency {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly'
}

export interface Activity {
  id: string;
  user_id: string;
  name: string;
  activity_type: ActivityType;
  frequency: Frequency;
  unit_name?: string;
  target_value: number;
  is_archived: boolean;
  color: string;
  icon: string;
  created_at: string;
}

export interface Log {
  id: string;
  activity_id: string;
  value: number;
  note?: string;
  logged_at: string;
}

export interface HabitStats {
  streak: number;
  completionRate: number;
  currentValue: number;
  isDoneInPeriod: boolean;
  periodLabel: string;
  totalCompletedPeriodsYear: number;
  penaltyActive: boolean; // Indica si hay un castigo por derrota previa
}
