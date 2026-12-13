export interface Telemetry {
  battery_pct: number
  temp_c: number
  roll_deg: number
  pitch_deg: number
  yaw_deg: number
  link_ok: boolean
}

/** Keys of Telemetry whose values are numbers (everything except link_ok). */
export type NumericKey = {
  [K in keyof Telemetry]: Telemetry[K] extends number ? K : never
}[keyof Telemetry]

export interface Limit {
  min: number
  max: number
}

export type Limits = Record<NumericKey, Limit>
