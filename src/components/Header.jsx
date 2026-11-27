import { useEffect, useRef, useState } from 'react'

const NAV_ITEMS = [
  { id: 'peta', label: 'Peta' },
  { id: 'analisis', label: 'Analisis' },
  { id: 'data', label: 'Data' },
  { id: 'edukasi', label: 'Edukasi' },
]

export default function Header({ activeSection }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-6 px-5 md:px-8">
        <a href="#atas" className="flex shrink-0 items-baseline gap-2">
          <span className="font-serif text-xl font-semibold tracking-tight">SIG HIV/AIDS</span>
          <span className="text-sm font-medium text-teal">Cilacap</span>
          <span className="sr-only">, kembali ke atas</span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden h-16 items-stretch lg:flex">
          <ul className="flex h-16 items-stretch gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <li key={item.id} className="flex">
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex items-center border-b-2 px-1 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-teal text-ink'
                        : 'border-transparent text-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="menu-mobile"
          aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-line text-ink hover:bg-teal-soft lg:hidden"
        >
          {menuOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          )}
        </button>
      </div>

      {menuOpen ? (
        <nav
          id="menu-mobile"
          aria-label="Navigasi utama seluler"
          className="border-t border-line bg-paper px-5 pb-5 pt-3 lg:hidden"
        >
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={closeMenu}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex h-11 items-center border-b border-line text-sm font-medium ${
                      isActive ? 'text-teal' : 'text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  )
}
