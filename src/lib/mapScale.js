import { formatNumber } from './format.js'

export const MAP_COLORS = ['#DCE9E3', '#B7D3C8', '#86B7AA', '#4E9488', '#0E4F4A']

const STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]

function stepFor(max) {
  return STEPS.find((step) => Math.ceil(max / step) <= MAP_COLORS.length) ?? 1000
}

export function buildScale(maxValue) {
  const max = Math.max(0, Math.ceil(Number(maxValue) || 0))
  if (max === 0) {
    return [{ min: 0, max: Number.POSITIVE_INFINITY, color: MAP_COLORS[0], label: '0' }]
  }

  const step = stepFor(max)
  const count = Math.max(1, Math.ceil(max / step))
  const classes = []

  for (let index = 0; index < count; index += 1) {
    const from = index === 0 ? 0 : index * step + 1
    const to = (index + 1) * step
    const isLast = index === count - 1
    classes.push({
      min: from,
      max: isLast ? Number.POSITIVE_INFINITY : to,
      color: MAP_COLORS[Math.min(index, MAP_COLORS.length - 1)],
      label: `${formatNumber(from)}-${formatNumber(to)}`,
    })
  }

  return classes
}

export function colorFor(value, classes) {
  const match = classes.find((entry) => value >= entry.min && value <= entry.max)
  return match ? match.color : classes[classes.length - 1]?.color ?? MAP_COLORS[0]
}
