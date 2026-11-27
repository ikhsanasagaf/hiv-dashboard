const numberFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
const decimalFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function formatNumber(value) {
  return numberFormatter.format(Number.isFinite(value) ? value : 0)
}

export function formatPercent(value) {
  if (!Number.isFinite(value)) return '0,0%'
  return `${decimalFormatter.format(value)}%`
}

export function formatSigned(value) {
  if (!Number.isFinite(value) || value === 0) return '0'
  return `${value > 0 ? '+' : '-'}${numberFormatter.format(Math.abs(value))}`
}

export function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  )
}

export function formatChangeSentence(change, changePct, comparisonYear) {
  if (!Number.isFinite(change) || !Number.isFinite(changePct)) {
    return `Belum ada pembanding untuk tahun sebelumnya.`
  }
  if (change === 0) return `sama dengan tahun ${comparisonYear}.`
  const direction = change > 0 ? 'naik' : 'turun'
  return `${direction} ${formatPercent(Math.abs(changePct))} dibanding tahun ${comparisonYear}.`
}
