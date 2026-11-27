import { Component, Suspense, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Loader() {
  return (
    <div className="loader3d" role="status" aria-label="Memuat 3D">
      <span className="loader-bowl">🍚</span>
      <span>Menyiapkan bowl…</span>
    </div>
  )
}

/**
 * Lazy-mounts a WebGL scene only when it scrolls near the viewport (keeps first
 * load light on mobile data), and pauses rendering when it scrolls away.
 * Falls back to a real product photo without WebGL.
 */
export function Lazy3D({
  className = '',
  fallback,
  render,
  eager = false,
}: {
  className?: string
  fallback: ReactNode
  render: (active: boolean) => ReactNode
  eager?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [supported] = useState(hasWebGL)

  useEffect(() => {
    const el = ref.current!
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        if (e.isIntersecting) setMounted(true)
      },
      { rootMargin: eager ? '400px' : '150px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [eager])

  return (
    <div ref={ref} className={`lazy3d ${className}`}>
      {supported && mounted ? (
        <Boundary fallback={fallback}>
          <Suspense fallback={<Loader />}>{render(visible)}</Suspense>
        </Boundary>
      ) : supported ? (
        <Loader />
      ) : (
        fallback
      )}
    </div>
  )
}
