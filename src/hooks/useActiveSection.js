import { useEffect, useState } from 'react'

const HEADER_OFFSET = 96

export function useActiveSection(ids) {
  const [active, setActive] = useState('')

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      let current = ''

      ids.forEach((id) => {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= HEADER_OFFSET) {
          current = id
        }
      })

      setActive(current)
    }

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ids])

  return active
}
