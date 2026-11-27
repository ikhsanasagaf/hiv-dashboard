import { formatNumber } from '../lib/format.js'

export default function ChartTooltip({ active, payload, label, valueLabel = 'kasus' }) {
  if (!active || !payload || payload.length === 0) return null

  return (
    <div className="border border-line bg-paper px-3 py-2 text-xs">
      <p className="font-semibold text-ink">{label}</p>
      {payload.map((entry) => (
        <p key={`${entry.dataKey}-${entry.name}`} className="tabular mt-1 text-muted">
          {entry.name}:{' '}
          <span className="font-medium text-ink">{formatNumber(entry.value)}</span> {valueLabel}
        </p>
      ))}
    </div>
  )
}
