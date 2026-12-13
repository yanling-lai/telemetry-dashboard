import { useState } from 'react'
import { DEFAULT_LIMITS, LABELS } from './limits'
import type { Limit, Limits, NumericKey, Telemetry } from './types'
import { usePolling } from './usePolling'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
const KEYS = Object.keys(DEFAULT_LIMITS) as NumericKey[]

const outOfLimits = (v: number, { min, max }: Limit) => v < min || v > max

export default function App() {
  const { data, error, updatedAt } = usePolling<Telemetry>(`${API_URL}/telemetry`, 1000)
  const [limits, setLimits] = useState<Limits>(DEFAULT_LIMITS)

  const setLimit = (key: NumericKey, bound: keyof Limit, value: number) =>
    setLimits((prev) => ({ ...prev, [key]: { ...prev[key], [bound]: value } }))

  return (
    <main>
      <h1>Mission Telemetry</h1>
      <p className={error ? 'bad' : 'muted'}>
        {error
          ? `Backend unreachable (${error}), retrying…`
          : updatedAt
            ? `Last update ${updatedAt.toLocaleTimeString()}`
            : 'Connecting…'}
      </p>
      <table>
        <thead>
          <tr><th>Channel</th><th>Value</th><th>Min</th><th>Max</th></tr>
        </thead>
        <tbody>
          {KEYS.map((key) => {
            const value = data?.[key]
            const bad = value !== undefined && outOfLimits(value, limits[key])
            return (
              <tr key={key}>
                <td>{LABELS[key]}</td>
                <td className={bad ? 'value bad' : 'value'}>{value?.toFixed(2) ?? '—'}</td>
                {(['min', 'max'] as const).map((bound) => (
                  <td key={bound}>
                    <input
                      type="number"
                      aria-label={`${LABELS[key]} ${bound}`}
                      value={limits[key][bound]}
                      onChange={(e) => setLimit(key, bound, e.target.valueAsNumber)}
                    />
                  </td>
                ))}
              </tr>
            )
          })}
          <tr>
            <td>Link</td>
            <td className={data && !data.link_ok ? 'value bad' : 'value'}>
              {data ? (data.link_ok ? 'OK' : 'LOST') : '—'}
            </td>
            <td colSpan={2} className="muted">must be OK</td>
          </tr>
        </tbody>
      </table>
    </main>
  )
}
