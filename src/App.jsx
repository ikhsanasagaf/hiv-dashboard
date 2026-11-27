import { useCallback, useMemo, useRef, useState } from 'react'
import AppErrorBoundary from './components/AppErrorBoundary'
import Footer from './components/Footer'
import Header from './components/Header'
import { LATEST_YEAR } from './data/hiv.js'
import { useActiveSection } from './hooks/useActiveSection.js'
import { rowsForYear } from './lib/aggregate.js'
import AnalysisSection from './sections/AnalysisSection'
import DataSection from './sections/DataSection'
import EducationSection from './sections/EducationSection'
import Hero from './sections/Hero'
import MapSection from './sections/MapSection'

const NAV_IDS = ['peta', 'analisis', 'data', 'edukasi']

export default function App() {
  const [year, setYear] = useState(LATEST_YEAR)
  const [selectedCode, setSelectedCode] = useState(null)
  const mainRef = useRef(null)
  const activeSection = useActiveSection(NAV_IDS)
  const rows = useMemo(() => rowsForYear(year), [year])

  const handleSelect = useCallback((code) => {
    if (code === null) {
      setSelectedCode(null)
      return
    }
    setSelectedCode((previous) => (previous === code ? null : code))
  }, [])

  return (
    <AppErrorBoundary>
      <a
        href="#konten"
        className="skip-link"
        onClick={() => {
          window.requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }))
        }}
      >
        Lewati ke konten utama
      </a>
      <Header activeSection={activeSection} />

      <main id="konten" ref={mainRef} tabIndex={-1}>
        <div className="mx-auto w-full max-w-[1240px] px-5 md:px-8">
          <Hero year={year} rows={rows} onYearChange={setYear} />
          <MapSection
            year={year}
            rows={rows}
            selectedCode={selectedCode}
            onSelect={handleSelect}
            onYearChange={setYear}
          />
          <AnalysisSection year={year} rows={rows} selectedCode={selectedCode} />
          <DataSection year={year} selectedCode={selectedCode} />
          <EducationSection />
        </div>
      </main>

      <Footer />
    </AppErrorBoundary>
  )
}
