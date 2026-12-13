import type { Limits } from './types'

/** Default alarm limits. Values outside [min, max] are shown in red; all are editable in the UI. */
export const DEFAULT_LIMITS: Limits = {
  battery_pct: { min: 20, max: 100 },
  temp_c: { min: -10, max: 26 },
  roll_deg: { min: -15, max: 15 },
  pitch_deg: { min: -15, max: 15 },
  yaw_deg: { min: -180, max: 180 },
}

export const LABELS: Record<keyof Limits, string> = {
  battery_pct: 'Battery (%)',
  temp_c: 'Temperature (°C)',
  roll_deg: 'Roll (°)',
  pitch_deg: 'Pitch (°)',
  yaw_deg: 'Yaw (°)',
}
