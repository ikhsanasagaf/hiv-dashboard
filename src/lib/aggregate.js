import { DISTRICTS } from '../data/districts.js'
import { YEARS, getCases, hasYear } from '../data/hiv.js'

function byCasesThenName(a, b) {
  return b.cases - a.cases || a.name.localeCompare(b.name, 'id')
}

export function totalForYear(year) {
  return DISTRICTS.reduce((total, district) => total + getCases(district.code, year), 0)
}

export function rowsForYear(year) {
  const total = totalForYear(year)
  const previousYear = hasYear(year - 1) ? year - 1 : null

  const rows = DISTRICTS.map((district) => {
    const cases = getCases(district.code, year)
    const previousCases = previousYear === null ? null : getCases(district.code, previousYear)
    const change = previousCases === null ? null : cases - previousCases
    const changePct =
      previousCases === null || previousCases === 0 ? null : (change / previousCases) * 100

    return {
      ...district,
      cases,
      previousYear,
      previousCases,
      change,
      changePct,
    }
  }).sort(byCasesThenName)

  return rows.map((row, index) => ({
    ...row,
    rank: index + 1,
    share: total > 0 ? (row.cases / total) * 100 : 0,
  }))
}

export function districtMapForYear(year) {
  return new Map(rowsForYear(year).map((row) => [row.code, row]))
}

export function topDistricts(year, limit = 5) {
  return rowsForYear(year).slice(0, limit)
}

export function yearTotals() {
  return YEARS.map((year) => {
    const cases = totalForYear(year)
    const previous = hasYear(year - 1) ? totalForYear(year - 1) : null
    const change = previous === null ? null : cases - previous
    const changePct = previous === null || previous === 0 ? null : (change / previous) * 100

    return { year, cases, change, changePct }
  })
}

export function seriesForDistrict(code) {
  return YEARS.map((year) => ({ year, cases: getCases(code, year) }))
}

export function matrixRows() {
  return DISTRICTS.map((district) => {
    const values = YEARS.map((year) => getCases(district.code, year))
    const total = values.reduce((sum, value) => sum + value, 0)
    const latest = values[values.length - 1]
    const previous = values[values.length - 2]

    return {
      ...district,
      values,
      total,
      change: latest - previous,
    }
  })
}

export function countDistrictsWithCases(year) {
  return DISTRICTS.filter((district) => getCases(district.code, year) > 0).length
}
