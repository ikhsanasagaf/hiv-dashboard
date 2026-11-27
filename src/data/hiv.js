import { DISTRICTS } from './districts.js'

export const YEARS = [2021, 2022, 2023, 2024, 2025]
export const LATEST_YEAR = YEARS[YEARS.length - 1]

// Bobot kasar untuk membentuk angka simulasi. Tidak mewakili populasi resmi.
const BASE_WEIGHT = {
  '33.01.01': 5,
  '33.01.02': 6,
  '33.01.03': 6,
  '33.01.04': 4,
  '33.01.05': 5,
  '33.01.06': 8,
  '33.01.07': 5,
  '33.01.08': 5,
  '33.01.09': 5,
  '33.01.10': 5,
  '33.01.11': 6,
  '33.01.12': 3,
  '33.01.13': 4,
  '33.01.14': 8,
  '33.01.15': 5,
  '33.01.16': 3,
  '33.01.17': 4,
  '33.01.18': 4,
  '33.01.19': 3,
  '33.01.20': 4,
  '33.01.21': 15,
  '33.01.22': 12,
  '33.01.23': 10,
  '33.01.24': 2,
}

const YEAR_FACTOR = {
  2021: 0.86,
  2022: 0.93,
  2023: 0.982,
  2024: 1.044,
  2025: 1.034,
}

function hashString(value) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function mulberry32(seed) {
  let value = seed
  return function random() {
    value |= 0
    value = (value + 0x6d2b79f5) | 0
    let result = Math.imul(value ^ (value >>> 15), 1 | value)
    result = (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

function simulatedCases(code, year) {
  const random = mulberry32(hashString(`${code}:${year}`))
  const variation = 0.86 + random() * 0.28
  return Math.max(1, Math.round(BASE_WEIGHT[code] * 2.9 * YEAR_FACTOR[year] * variation))
}

export const CASES = Object.freeze(
  DISTRICTS.flatMap((district) =>
    YEARS.map((year) =>
      Object.freeze({
        code: district.code,
        year,
        cases: simulatedCases(district.code, year),
      }),
    ),
  ),
)

const CASE_INDEX = new Map(CASES.map((row) => [`${row.code}:${row.year}`, row.cases]))

export const DATA_STATUS = {
  isSimulated: true,
  label: 'Simulasi',
  note: 'Angka pada dashboard ini adalah data simulasi untuk prototipe, bukan data resmi Dinas Kesehatan.',
}

export function getCases(code, year) {
  return CASE_INDEX.get(`${code}:${year}`) ?? 0
}

export function hasYear(year) {
  return YEARS.includes(year)
}
