import { Component } from 'react'

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Kesalahan aplikasi:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-5 py-16">
          <p className="text-sm font-semibold text-clay-dark">Terjadi kesalahan</p>
          <h1 className="mt-2 font-serif text-4xl tracking-tight">
            Halaman tidak dapat ditampilkan
          </h1>
          <p className="mt-4 text-muted">
            Muat ulang halaman untuk mencoba lagi. Jika masalah berlanjut, periksa konsol peramban
            untuk detailnya.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 h-11 w-fit rounded-[4px] bg-teal px-5 text-sm font-semibold text-paper hover:bg-ink"
          >
            Muat ulang halaman
          </button>
        </main>
      )
    }

    return this.props.children
  }
}
