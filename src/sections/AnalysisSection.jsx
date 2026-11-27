import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ChartTooltip from '../components/ChartTooltip'
import SectionHeading from '../components/SectionHeading'
import { yearTotals } from '../lib/aggregate.js'
import {
  formatChangeSentence,
  formatNumber,
  formatPercent,
  formatSigned,
} from '../lib/format.js'

const AXIS_TICK = { fill: '#5C6660', fontSize: 12 }
const AXIS_LINE = { stroke: '#D8D2C6' }

function ChartCard({ title, summary, children, className = '', height = 260 }) {
  return (
    <figure className={`border border-line p-4 sm:p-5 ${className}`}>
      <figcaption>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">{summary}</p>
      </figcaption>
      <div className="mt-4 min-w-0" style={{ height }}>
        {children}
      </div>
    </figure>
  )
}

export default function AnalysisSection({ year, rows, selectedCode }) {
  const totals = yearTotals()
  const current = totals.find((entry) => entry.year === year)
  const top = rows[0]
  const topFiveShare = rows.slice(0, 5).reduce((sum, row) => sum + row.share, 0)
  const first = totals[0]
  const last = totals[totals.length - 1]
  const topTen = rows.slice(0, 10)
  const changeData = totals.filter((entry) => entry.change !== null)

  const changeSentence = Number.isFinite(current?.change)
    ? formatChangeSentence(current.change, current.changePct, year - 1)
    : 'Belum ada tahun pembanding pada rentang data ini.'

  const insights = [
    `Kasus terbanyak pada ${year} berada di Kecamatan ${top.name}, yaitu ${formatNumber(top.cases)} kasus atau ${formatPercent(top.share)} dari total.`,
    Number.isFinite(current?.change)
      ? `Total kasus ${year} ${changeSentence}`
      : changeSentence,
    `Lima kecamatan tertinggi menyumbang ${formatPercent(topFiveShare)} dari seluruh kasus tahun ini.`,
  ]

  return (
    <section id="analisis" aria-labelledby="analisis-title" className="py-14 md:py-20">
      <SectionHeading
        id="analisis-title"
        index="02"
        title="Analisis"
        description="Tren total kasus, kecamatan dengan kasus tertinggi, dan perubahan antar tahun."
        aside={
          <p className="text-sm text-muted">
            Tahun terpilih: <span className="tabular font-medium text-ink">{year}</span>
          </p>
        }
      />

      <div className="mt-8 grid gap-4 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-8"
          title={`Tren total kasus, ${first.year} sampai ${last.year}`}
          summary={`Total kasus bergerak dari ${formatNumber(first.cases)} pada ${first.year} menjadi ${formatNumber(last.cases)} pada ${last.year}.`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={totals}
              margin={{ top: 8, right: 16, left: -8, bottom: 0 }}
              accessibilityLayer
            >
              <XAxis dataKey="year" tickLine={false} axisLine={AXIS_LINE} tick={AXIS_TICK} />
              <YAxis
                domain={[0, 'auto']}
                allowDecimals={false}
                width={44}
                tickLine={false}
                axisLine={false}
                tick={AXIS_TICK}
                tickFormatter={formatNumber}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#D8D2C6' }} />
              <ReferenceLine x={year} stroke="#B8542F" strokeDasharray="4 4" />
              <Line
                type="linear"
                dataKey="cases"
                name="Kasus"
                stroke="#0E4F4A"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#0E4F4A', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#B8542F', strokeWidth: 0 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <aside className="border border-line p-5 lg:col-span-4">
          <h3 className="font-serif text-xl tracking-tight">Catatan dari data</h3>
          <ul className="mt-4 space-y-3">
            {insights.map((text) => (
              <li key={text} className="flex gap-2.5 text-sm leading-relaxed">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-clay" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
            Catatan dihitung dari angka simulasi pada tahun terpilih, bukan kesimpulan kebijakan.
          </p>
        </aside>

        <ChartCard
          className="lg:col-span-7"
          height={300}
          title={`Sepuluh kecamatan tertinggi, ${year}`}
          summary={`Kecamatan ${top.name} mencatat kasus terbanyak pada tahun ini.`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topTen}
              layout="vertical"
              margin={{ top: 8, right: 44, left: 0, bottom: 4 }}
              accessibilityLayer
            >
              <XAxis
                type="number"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={AXIS_TICK}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={112}
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#17211F', fontSize: 12 }}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(220, 233, 227, 0.5)' }} />
              <Bar dataKey="cases" name="Kasus" barSize={14} isAnimationActive={false}>
                {topTen.map((row) => (
                  <Cell
                    key={row.code}
                    fill={row.code === selectedCode ? '#B8542F' : '#0E4F4A'}
                  />
                ))}
                <LabelList
                  dataKey="cases"
                  position="right"
                  formatter={formatNumber}
                  fill="#5C6660"
                  fontSize={11}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          height={300}
          title="Perubahan tahunan"
          summary="Selisih total kasus dibanding tahun sebelumnya. Nilai positif berarti kenaikan."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={changeData}
              margin={{ top: 8, right: 16, left: -8, bottom: 0 }}
              accessibilityLayer
            >
              <XAxis dataKey="year" tickLine={false} axisLine={AXIS_LINE} tick={AXIS_TICK} />
              <YAxis
                allowDecimals={false}
                width={44}
                tickLine={false}
                axisLine={false}
                tick={AXIS_TICK}
                tickFormatter={formatSigned}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(220, 233, 227, 0.5)' }} />
              <ReferenceLine y={0} stroke="#D8D2C6" />
              <Bar dataKey="change" name="Perubahan" isAnimationActive={false}>
                {changeData.map((entry) => (
                  <Cell key={entry.year} fill={entry.change >= 0 ? '#B8542F' : '#2F7A70'} />
                ))}
                <LabelList
                  dataKey="change"
                  position="top"
                  formatter={formatSigned}
                  fill="#5C6660"
                  fontSize={11}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  )
}
