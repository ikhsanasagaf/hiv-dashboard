export default function Stat({ label, value, note, tone = 'default' }) {
  const toneClass =
    tone === 'up' ? 'text-clay-dark' : tone === 'down' ? 'text-teal' : 'text-ink'

  return (
    <div className="border-t border-line pt-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-2">
        <span className={`tabular block text-3xl font-semibold sm:text-4xl ${toneClass}`}>
          {value}
        </span>
        {note ? (
          <span className="mt-1 block text-sm leading-snug font-normal text-muted">{note}</span>
        ) : null}
      </dd>
    </div>
  )
}
