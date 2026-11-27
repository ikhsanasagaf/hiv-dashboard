import { useMemo, useState } from 'react'
import SectionHeading from '../components/SectionHeading'
import { YEARS } from '../data/hiv.js'
import { matrixRows } from '../lib/aggregate.js'
import { formatNumber, formatSigned } from '../lib/format.js'

const MATRIX = matrixRows()
const LATEST_YEAR = YEARS[YEARS.length - 1]
const PREVIOUS_YEAR = YEARS[YEARS.length - 2]

function valueFor(row, key) {
  if (key === 'name') return row.name
  if (key === 'total') return row.total
  if (key === 'change') return row.change
  return row.values[YEARS.indexOf(Number(key))]
}

function csvCell(value) {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function downloadCsv() {
  const header = [
    'kode',
    'kecamatan',
    ...YEARS,
    'total',
    `perubahan_${LATEST_YEAR}_${PREVIOUS_YEAR}`,
    'sumber',
  ]
  const lines = [header.join(',')]

  MATRIX.forEach((row) => {
    lines.push(
      [
        row.code,
        row.name,
        ...row.values,
        row.total,
        row.change,
        'simulasi',
      ]
        .map(csvCell)
        .join(','),
    )
  })

  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'data-simulasi-hiv-cilacap.csv'
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function SortHeader({ label, sortKey, sort, onSort, align = 'right' }) {
  const isActive = sort.key === sortKey
  const ariaSort = isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
  const indicator = isActive ? (sort.direction === 'asc' ? '▲' : '▼') : '▲'

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className="border-b border-line p-0 text-xs font-semibold text-muted"
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`flex min-h-11 w-full items-center gap-1 px-3 ${
          align === 'right' ? 'justify-end text-right' : 'justify-start text-left'
        }`}
      >
        {label}
        <span
          aria-hidden="true"
          className={`text-[10px] ${isActive ? 'text-ink' : 'text-transparent'}`}
        >
          {indicator}
        </span>
      </button>
    </th>
  )
}

export default function DataSection({ year, selectedCode }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'total', direction: 'desc' })

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const rows = MATRIX.filter(
      (row) => row.name.toLowerCase().includes(needle) || row.code.includes(needle),
    )

    return [...rows].sort((a, b) => {
      const left = valueFor(a, sort.key)
      const right = valueFor(b, sort.key)
      const comparison =
        typeof left === 'string' ? left.localeCompare(right, 'id') : Number(left) - Number(right)
      return sort.direction === 'asc' ? comparison : -comparison
    })
  }, [query, sort])

  const toggleSort = (key) => {
    setSort((previous) => {
      if (previous.key === key) {
        return { key, direction: previous.direction === 'asc' ? 'desc' : 'asc' }
      }
      return { key, direction: key === 'name' ? 'asc' : 'desc' }
    })
  }

  const footerTotals = YEARS.map((columnYear, index) =>
    MATRIX.reduce((sum, row) => sum + row.values[index], 0),
  )
  const grandTotal = footerTotals.reduce((sum, value) => sum + value, 0)
  const totalChange = MATRIX.reduce((sum, row) => sum + row.change, 0)
  const yearColumnClass = (columnYear) =>
    columnYear === year ? 'bg-teal-soft/30' : undefined

  return (
    <section id="data" aria-labelledby="data-title" className="py-14 md:py-20">
      <SectionHeading
        id="data-title"
        index="03"
        title="Data per kecamatan"
        description="Tabel jumlah kasus simulasi untuk 24 kecamatan, 2021 sampai 2025. Gunakan pencarian dan urutkan kolom sesuai kebutuhan."
        aside={
          <button
            type="button"
            onClick={downloadCsv}
            className="h-11 w-fit rounded-[4px] border border-line px-4 text-sm font-medium hover:bg-teal-soft"
          >
            Unduh CSV
          </button>
        }
      />

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="w-full md:max-w-xs">
          <label htmlFor="cari-kecamatan" className="block text-sm font-medium">
            Cari kecamatan
          </label>
          <input
            id="cari-kecamatan"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nama atau kode, mis. Kroya"
            className="mt-1 h-11 w-full rounded-[4px] border border-line bg-paper px-3 text-sm text-ink placeholder:text-muted"
          />
        </div>
        <p className="text-sm text-muted">
          Menampilkan <span className="tabular font-medium text-ink">{filtered.length}</span> dari{' '}
          <span className="tabular">{MATRIX.length}</span> kecamatan
        </p>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-muted md:hidden">
        Geser tabel ke samping untuk melihat tahun 2023 sampai 2025, total, dan perubahan.
      </p>

      <div
        role="region"
        aria-label="Tabel data kasus per kecamatan, bisa digeser ke samping"
        tabIndex={0}
        className="mt-4 overflow-x-auto border border-line"
      >
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <caption className="sr-only">
            Jumlah kasus HIV/AIDS simulasi per kecamatan di Kabupaten Cilacap, tahun 2021 sampai
            2025, beserta total dan perubahan terakhir.
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                aria-sort={
                  sort.key === 'name'
                    ? sort.direction === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
                className="sticky left-0 z-10 border-b border-r border-line bg-paper p-0 text-left text-xs font-semibold text-muted"
              >
                <button
                  type="button"
                  onClick={() => toggleSort('name')}
                  className="flex min-h-11 w-full items-center gap-1 px-3 text-left"
                >
                  Kecamatan
                  <span
                    aria-hidden="true"
                    className={`text-[10px] ${
                      sort.key === 'name' ? 'text-ink' : 'text-transparent'
                    }`}
                  >
                    {sort.key === 'name' && sort.direction === 'asc' ? '▲' : '▼'}
                  </span>
                </button>
              </th>
              {YEARS.map((columnYear) => (
                <SortHeader
                  key={columnYear}
                  label={columnYear}
                  sortKey={String(columnYear)}
                  sort={sort}
                  onSort={toggleSort}
                />
              ))}
              <SortHeader label="Total" sortKey="total" sort={sort} onSort={toggleSort} />
              <SortHeader
                label={`Perubahan ${LATEST_YEAR}`}
                sortKey="change"
                sort={sort}
                onSort={toggleSort}
              />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={YEARS.length + 3} className="px-4 py-10 text-center">
                  <p className="text-sm text-muted">
                    Tidak ada kecamatan yang cocok dengan pencarian.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="mt-3 h-11 rounded-[4px] border border-line px-4 text-sm font-medium hover:bg-teal-soft"
                  >
                    Hapus pencarian
                  </button>
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const isSelected = row.code === selectedCode
                return (
                  <tr
                    key={row.code}
                    className={`border-b border-line/80 ${
                      isSelected ? 'bg-teal-soft/50' : 'hover:bg-teal-soft/25'
                    }`}
                  >
                    <th
                      scope="row"
                      className={`sticky left-0 z-10 border-r border-line px-3 py-2.5 text-left font-medium ${
                        isSelected ? 'bg-teal-soft' : 'bg-paper'
                      }`}
                    >
                      <span className="block">{row.name}</span>
                      <span className="tabular block text-xs font-normal text-muted">
                        {row.code}
                      </span>
                    </th>
                    {row.values.map((value, index) => (
                      <td
                        key={YEARS[index]}
                        className={`tabular px-3 py-2.5 text-right ${yearColumnClass(YEARS[index])}`}
                      >
                        {formatNumber(value)}
                      </td>
                    ))}
                    <td className="tabular px-3 py-2.5 text-right font-semibold">
                      {formatNumber(row.total)}
                    </td>
                    <td
                      className={`tabular px-3 py-2.5 text-right font-medium ${
                        row.change > 0
                          ? 'text-clay-dark'
                          : row.change < 0
                            ? 'text-teal'
                            : 'text-ink'
                      }`}
                    >
                      {formatSigned(row.change)}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-line font-semibold">
              <th scope="row" className="sticky left-0 z-10 border-r border-line bg-paper px-3 py-3 text-left">
                Total
              </th>
              {footerTotals.map((value, index) => (
                <td
                  key={YEARS[index]}
                  className={`tabular px-3 py-3 text-right ${yearColumnClass(YEARS[index])}`}
                >
                  {formatNumber(value)}
                </td>
              ))}
              <td className="tabular px-3 py-3 text-right">{formatNumber(grandTotal)}</td>
              <td className="tabular px-3 py-3 text-right">{formatSigned(totalChange)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted">
        Semua angka adalah simulasi. Berkas CSV memuat seluruh 24 kecamatan dan kolom{' '}
        <span className="font-medium">sumber</span> bernilai <span className="font-medium">simulasi</span>.
      </p>
    </section>
  )
}
