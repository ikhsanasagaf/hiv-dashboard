import { useId } from 'react'
import { YEARS } from '../data/hiv.js'

export default function YearControl({ year, onChange, label = 'Tahun data', className = '' }) {
  const labelId = useId()

  return (
    <div className={className}>
      <span id={labelId} className="block text-xs font-medium text-muted">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        className="mt-2 inline-flex rounded-[4px] border border-line bg-paper p-0.5"
      >
        {YEARS.map((option) => {
          const isActive = option === year
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              aria-pressed={isActive}
              className={`tabular h-11 min-w-11 rounded-[2px] px-2 text-sm font-medium transition-colors ${
                isActive ? 'bg-teal text-paper' : 'text-ink hover:bg-teal-soft'
              }`}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}
