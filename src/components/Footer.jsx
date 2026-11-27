export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto w-full max-w-[1240px] px-5 py-10 md:px-8 md:py-12">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="font-serif text-xl font-semibold tracking-tight">SIG HIV/AIDS</span>
              <span className="text-sm font-medium text-teal">Cilacap</span>
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
              Prototipe dashboard informasi HIV/AIDS Kabupaten Cilacap. Seluruh angka kasus adalah
              data simulasi, bukan data resmi Dinas Kesehatan.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Sebelum dipublikasikan, angka perlu diganti dengan data resmi dan ditinjau oleh
              pengelola program.
            </p>
          </div>

          <div className="lg:justify-self-end">
            <h2 className="text-sm font-semibold">Sumber dan atribusi</h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              <li>
                Batas kecamatan:{' '}
                <a
                  href="https://github.com/cahyadsn/wilayah_boundaries"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-teal underline decoration-line underline-offset-2 hover:decoration-teal"
                >
                  cahyadsn/wilayah_boundaries
                </a>{' '}
                (MIT), berdasarkan Kepmendagri 300.2.2-2430 Tahun 2025.
              </li>
              <li>
                Peta dasar:{' '}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-teal underline decoration-line underline-offset-2 hover:decoration-teal"
                >
                  OpenStreetMap
                </a>{' '}
                contributors.
              </li>
              <li>
                Data kasus: simulasi internal prototipe, dibuat untuk menguji tampilan dan alur
                informasi.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-line pt-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Prototipe 2026. Tidak terhubung ke sistem Dinas Kesehatan.</p>
          <a href="#atas" className="font-medium text-teal hover:underline">
            Kembali ke atas
          </a>
        </div>
      </div>
    </footer>
  )
}
