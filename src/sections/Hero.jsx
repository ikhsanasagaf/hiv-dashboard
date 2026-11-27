import YearControl from '../components/YearControl'
import Stat from '../components/Stat'
import { TOTAL_DISTRICTS } from '../data/districts.js'
import { DATA_STATUS, LATEST_YEAR, YEARS } from '../data/hiv.js'
import { countDistrictsWithCases, yearTotals } from '../lib/aggregate.js'
import { formatNumber, formatPercent } from '../lib/format.js'

export default function Hero({ year, rows, onYearChange }) {
  const total = rows.reduce((sum, row) => sum + row.cases, 0)
  const withCases = countDistrictsWithCases(year)
  const top = rows[0]
  const current = yearTotals().find((entry) => entry.year === year)
  const change = current?.change
  const changePct = current?.changePct
  const hasPrevious = Number.isFinite(change) && Number.isFinite(changePct)

  const changeValue = hasPrevious
    ? `${changePct > 0 ? '+' : ''}${formatPercent(changePct)}`
    : 'Tidak ada'
  const changeNote = hasPrevious
    ? change === 0
      ? `sama dengan tahun ${year - 1}`
      : `${change > 0 ? 'naik' : 'turun'} dibanding tahun ${year - 1}`
    : 'belum ada pembanding'
  const changeTone = hasPrevious ? (change > 0 ? 'up' : change < 0 ? 'down' : 'default') : 'default'

  return (
    <section id="atas" aria-labelledby="hero-title" className="pb-10 pt-10 md:pb-14 md:pt-16">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-8">
          <p className="text-sm font-medium text-teal">Kabupaten Cilacap, Jawa Tengah</p>
          <h1
            id="hero-title"
            className="mt-3 max-w-3xl font-serif text-4xl leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl"
          >
            Sebaran HIV/AIDS di Kabupaten Cilacap
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Peta dan ringkasan kasus per kecamatan untuk membaca pola sebaran, tren tahunan, dan
            wilayah yang perlu perhatian.
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-clay" />
            <span className="font-semibold text-ink">Data simulasi</span>
            <span className="text-muted">bukan data resmi</span>
          </p>
        </div>

        <aside className="lg:col-span-4 lg:border-l lg:border-line lg:pl-8">
          <h2 className="text-sm font-semibold">Cakupan halaman</h2>
          <dl className="mt-4 text-sm">
            <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <dt className="text-muted">Wilayah</dt>
              <dd className="text-right font-medium">{TOTAL_DISTRICTS} kecamatan</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <dt className="text-muted">Periode</dt>
              <dd className="tabular text-right font-medium">
                {YEARS[0]}-{LATEST_YEAR}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <dt className="text-muted">Satuan</dt>
              <dd className="text-right font-medium">Jumlah kasus</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-muted">Sumber</dt>
              <dd className="text-right font-medium">{DATA_STATUS.label}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Angka kasus dibangkitkan untuk keperluan prototipe. Sebelum dipublikasikan, data perlu
            diganti dengan data resmi.
          </p>
        </aside>
      </div>

      <div className="mt-10 border-y border-line py-6 md:mt-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl tracking-tight">Ringkasan {year}</h2>
            <p className="mt-1 text-sm text-muted">
              Angka agregat dari {TOTAL_DISTRICTS} kecamatan pada tahun terpilih.
            </p>
          </div>
          <YearControl year={year} onChange={onYearChange} />
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
          <Stat label="Total kasus" value={formatNumber(total)} note={`kasus pada ${year}`} />
          <Stat
            label="Kecamatan dengan kasus"
            value={formatNumber(withCases)}
            note={`dari ${TOTAL_DISTRICTS} kecamatan`}
          />
          <Stat
            label="Kasus tertinggi"
            value={formatNumber(top?.cases ?? 0)}
            note={top ? top.name : 'Tidak ada data'}
          />
          <Stat
            label="Perubahan tahunan"
            value={changeValue}
            note={changeNote}
            tone={changeTone}
          />
        </dl>
      </div>
    </section>
  )
}
