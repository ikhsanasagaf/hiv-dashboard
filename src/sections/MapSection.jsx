import { useEffect, useMemo, useRef, useState } from 'react'
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Line, LineChart, ResponsiveContainer, Tooltip } from 'recharts'
import SectionHeading from '../components/SectionHeading'
import YearControl from '../components/YearControl'
import ChartTooltip from '../components/ChartTooltip'
import { DISTRICTS } from '../data/districts.js'
import { matrixRows, seriesForDistrict } from '../lib/aggregate.js'
import { escapeHtml, formatNumber, formatPercent } from '../lib/format.js'
import { buildScale, colorFor } from '../lib/mapScale.js'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js'

const MAP_BOUNDS = [
  [-7.79, 108.54],
  [-7.13, 109.4],
]

const KNOWN_CODES = new Set(DISTRICTS.map((district) => district.code))

const MAX_CASES = Math.max(...matrixRows().flatMap((row) => row.values))

function MapController({ geo, selectedCode, reduceMotion }) {
  const map = useMap()
  const firstRun = useRef(true)

  useEffect(() => {
    if (!geo) return

    if (selectedCode) {
      const feature = geo.features.find((entry) => entry.properties?.code === selectedCode)
      if (!feature) return

      const bounds = L.geoJSON(feature).getBounds()
      if (!bounds.isValid()) return

      const options = { padding: [24, 24], maxZoom: 11 }
      if (reduceMotion) map.fitBounds(bounds, options)
      else map.flyToBounds(bounds, { ...options, duration: 0.6 })
      return
    }

    if (firstRun.current) {
      firstRun.current = false
      return
    }

    if (reduceMotion) map.fitBounds(MAP_BOUNDS, { padding: [16, 16] })
    else map.flyToBounds(MAP_BOUNDS, { padding: [16, 16], duration: 0.6 })
  }, [geo, map, reduceMotion, selectedCode])

  return null
}

function ChoroplethMap({ geo, byCode, classes, selectedCode, onSelect, year, reduceMotion }) {
  const styleFor = (feature) => {
    const code = feature.properties?.code
    const row = byCode.get(code)
    const isSelected = code === selectedCode

    return {
      color: isSelected ? '#B8542F' : '#F6F3EC',
      weight: isSelected ? 2.5 : 1.1,
      fillColor: colorFor(row?.cases ?? 0, classes),
      fillOpacity: isSelected ? 0.97 : 0.9,
    }
  }

  const onEachFeature = (feature, layer) => {
    const code = feature.properties?.code
    const row = byCode.get(code)
    if (!row) return

    layer.bindTooltip(
      `<strong>${escapeHtml(row.name)}</strong><br />${formatNumber(row.cases)} kasus (${formatPercent(row.share)})`,
      { className: 'hiv-tooltip', sticky: true },
    )
    layer.on('click', () => onSelect(code))
    layer.on('add', () => {
      const element = layer.getElement()
      if (!element) return
      element.setAttribute('tabindex', '0')
      element.setAttribute('role', 'button')
      element.setAttribute(
        'aria-label',
        `${row.name}, ${formatNumber(row.cases)} kasus pada ${year}. Tekan Enter untuk melihat rincian.`,
      )
      element.addEventListener('focus', () => layer.openTooltip())
      element.addEventListener('blur', () => layer.closeTooltip())
      element.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(code)
        }
      })
    })
  }

  return (
    <MapContainer
      bounds={MAP_BOUNDS}
      boundsOptions={{ padding: [16, 16] }}
      minZoom={8}
      maxZoom={11}
      scrollWheelZoom={false}
      className="h-[420px] w-full md:h-[560px]"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      <GeoJSON
        key={`${year}-${selectedCode ?? 'all'}-${classes.map((entry) => entry.color).join('')}`}
        data={geo}
        style={styleFor}
        onEachFeature={onEachFeature}
      />
      <MapController geo={geo} selectedCode={selectedCode} reduceMotion={reduceMotion} />
    </MapContainer>
  )
}

function MapLegend({ classes }) {
  return (
    <div className="border-t border-line px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-xs font-semibold text-ink">Jumlah kasus</p>
        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {classes.map((entry) => (
            <li
              key={`${entry.min}-${entry.max}`}
              className="flex items-center gap-1.5 text-xs text-muted"
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 border border-line"
                style={{ backgroundColor: entry.color }}
              />
              <span className="tabular">{entry.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function MapLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-[420px] flex-col items-center justify-center gap-3 bg-teal-soft/30 md:h-[560px]"
    >
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 animate-pulse bg-teal motion-reduce:animate-none"
      />
      <p className="text-sm text-muted">Memuat batas kecamatan...</p>
    </div>
  )
}

function MapError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex h-[420px] flex-col items-center justify-center gap-3 px-6 text-center md:h-[560px]"
    >
      <p className="font-semibold">Peta tidak dapat dimuat</p>
      <p className="max-w-sm text-sm leading-relaxed text-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-1 h-11 rounded-[4px] border border-line px-4 text-sm font-medium hover:bg-teal-soft"
      >
        Coba lagi
      </button>
    </div>
  )
}

function DistrictDetail({ row, year }) {
  const series = row ? seriesForDistrict(row.code) : []
  const seriesLabel = row
    ? `Tren kasus ${row.name} 2021 sampai 2025: ${series
        .map((entry) => `${entry.year} sebanyak ${entry.cases}`)
        .join(', ')}`
    : ''

  return (
    <section aria-labelledby="detail-title" className="border border-line p-5">
      <h3 id="detail-title" className="text-sm font-semibold">
        Kecamatan terpilih
      </h3>
      <div aria-live="polite" className="mt-3">
        {row ? (
          <>
            <p className="tabular text-xs text-muted">{row.code}</p>
            <p className="mt-1 font-serif text-2xl leading-tight">{row.name}</p>

            <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
              <span className="tabular text-4xl font-semibold">{formatNumber(row.cases)}</span>
              <span className="text-sm text-muted">kasus pada {year}</span>
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="border-t border-line pt-2">
                <dt className="text-muted">Peringkat</dt>
                <dd className="tabular mt-0.5 font-medium">{row.rank} dari 24</dd>
              </div>
              <div className="border-t border-line pt-2">
                <dt className="text-muted">Pangsa</dt>
                <dd className="tabular mt-0.5 font-medium">{formatPercent(row.share)}</dd>
              </div>
              <div className="border-t border-line pt-2">
                <dt className="text-muted">Perubahan</dt>
                <dd
                  className={`tabular mt-0.5 font-medium ${
                    row.change > 0 ? 'text-clay-dark' : row.change < 0 ? 'text-teal' : ''
                  }`}
                >
                  {row.change === null
                    ? '-'
                    : `${row.change > 0 ? '+' : ''}${formatNumber(row.change)} kasus`}
                </dd>
              </div>
              <div className="border-t border-line pt-2">
                <dt className="text-muted">Dibanding</dt>
                <dd className="tabular mt-0.5 font-medium">{row.previousYear ?? '-'}</dd>
              </div>
            </dl>

            <div className="mt-4 border-t border-line pt-3" role="img" aria-label={seriesLabel}>
              <div className="h-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={series}
                    margin={{ top: 6, right: 6, left: 6, bottom: 0 }}
                    accessibilityLayer
                  >
                    <Line
                      type="linear"
                      dataKey="cases"
                      name="Kasus"
                      stroke="#0E4F4A"
                      strokeWidth={2}
                      dot={{ r: 2, fill: '#0E4F4A' }}
                      isAnimationActive={false}
                    />
                    <Tooltip content={<ChartTooltip />} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-1 text-xs text-muted">Tren 2021 sampai 2025</p>
            </div>
          </>
        ) : (
          <>
            <p className="font-serif text-2xl leading-tight">Pilih kecamatan</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Klik wilayah pada peta atau pilih dari daftar di bawah untuk melihat rincian kasus,
              peringkat, dan tren.
            </p>
          </>
        )}
      </div>
    </section>
  )
}

function TopList({ rows, year, selectedCode, onSelect }) {
  return (
    <section aria-labelledby="top-title" className="border border-line p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="top-title" className="text-sm font-semibold">
          Lima tertinggi, {year}
        </h3>
        <span className="text-xs text-muted">kasus</span>
      </div>
      <ol className="mt-2 divide-y divide-line">
        {rows.map((row) => {
          const isSelected = row.code === selectedCode
          return (
            <li key={row.code}>
              <button
                type="button"
                onClick={() => onSelect(row.code)}
                aria-pressed={isSelected}
                className={`flex min-h-11 w-full items-center gap-3 py-2.5 text-left transition-colors ${
                  isSelected ? 'bg-teal-soft/70' : 'hover:bg-teal-soft/40'
                }`}
              >
                <span className="tabular w-5 shrink-0 text-xs text-muted">{row.rank}</span>
                <span
                  className={`min-w-0 flex-1 truncate text-sm ${
                    isSelected ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {row.name}
                </span>
                <span className="tabular shrink-0 text-sm font-semibold">
                  {formatNumber(row.cases)}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        Daftar ini bisa dipakai tanpa peta dan dijangkau dengan keyboard.
      </p>
    </section>
  )
}

export default function MapSection({ year, rows, selectedCode, onSelect, onYearChange }) {
  const [geo, setGeo] = useState(null)
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [attempt, setAttempt] = useState(0)
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    setErrorMessage('')

    fetch('/geojson/cilacap-kecamatan.geojson', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Berkas batas wilayah gagal dimuat (${response.status}).`)
        return response.json()
      })
      .then((data) => {
        if (!data || !Array.isArray(data.features)) {
          throw new Error('Struktur berkas batas wilayah tidak dikenali.')
        }

        const matched = data.features.filter((feature) =>
          KNOWN_CODES.has(feature.properties?.code),
        )
        if (matched.length !== DISTRICTS.length) {
          throw new Error(
            `Jumlah kecamatan pada berkas tidak sesuai (${matched.length} dari ${DISTRICTS.length}).`,
          )
        }

        setGeo(data)
        setStatus('ready')
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setErrorMessage(
          error instanceof TypeError
            ? 'Berkas batas wilayah tidak dapat dimuat. Periksa koneksi internet, lalu coba lagi.'
            : error.message || 'Terjadi kesalahan saat memuat batas wilayah.',
        )
        setStatus('error')
      })

    return () => controller.abort()
  }, [attempt])

  const byCode = useMemo(() => new Map(rows.map((row) => [row.code, row])), [rows])
  const classes = useMemo(() => buildScale(MAX_CASES), [])
  const selectedRow = selectedCode ? byCode.get(selectedCode) : null
  const topRows = rows.slice(0, 5)

  return (
    <section id="peta" aria-labelledby="peta-title" className="py-14 md:py-20">
      <SectionHeading
        id="peta-title"
        index="01"
        title="Peta sebaran"
        description="Warna menunjukkan jumlah kasus per kecamatan pada tahun terpilih. Pilih wilayah untuk melihat rincian."
        aside={<YearControl year={year} onChange={onYearChange} label="Tahun peta" />}
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
        <div>
          <div className="border border-line">
            <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-4 py-2">
              <p className="text-sm font-medium">
                Kasus per kecamatan, <span className="tabular">{year}</span>
              </p>
              {selectedCode ? (
                <button
                  type="button"
                  onClick={() => onSelect(null)}
                  className="h-11 shrink-0 rounded-[4px] border border-line px-3 text-xs font-medium hover:bg-teal-soft"
                >
                  Tampilkan semua
                </button>
              ) : null}
            </div>

            {status === 'loading' ? <MapLoading /> : null}
            {status === 'error' ? (
              <MapError message={errorMessage} onRetry={() => setAttempt((value) => value + 1)} />
            ) : null}
            {status === 'ready' && geo ? (
              <div
                role="region"
                aria-label={`Peta sebaran kasus HIV per kecamatan tahun ${year}`}
              >
                <ChoroplethMap
                  geo={geo}
                  byCode={byCode}
                  classes={classes}
                  selectedCode={selectedCode}
                  onSelect={onSelect}
                  year={year}
                  reduceMotion={reduceMotion}
                />
                <p className="sr-only">
                  Peta menampilkan 24 kecamatan. Gunakan daftar lima kecamatan tertinggi atau tabel
                  data untuk memilih wilayah tanpa menggunakan peta.
                </p>
              </div>
            ) : null}

            {status === 'ready' ? <MapLegend classes={classes} /> : null}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-muted">
            Angka simulasi. Warna makin gelap berarti jumlah kasus makin tinggi, dengan kelas warna
            yang sama untuk semua tahun. Peta bisa digeser dan diperbesar; gunakan daftar di samping
            sebagai alternatif tanpa peta.
          </p>
        </div>

        <div className="space-y-4">
          <DistrictDetail row={selectedRow} year={year} />
          <TopList
            rows={topRows}
            year={year}
            selectedCode={selectedCode}
            onSelect={onSelect}
          />
        </div>
      </div>
    </section>
  )
}
