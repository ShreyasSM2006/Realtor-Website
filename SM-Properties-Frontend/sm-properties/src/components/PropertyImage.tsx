import { useEffect, useRef, useState } from 'react'

// Refined architectural fallback rendered if any external image fails to load
const FALLBACK_SVG =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e9e3d9"/>
          <stop offset="100%" stop-color="#d5cbbd"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#bg)"/>
      <g fill="none" stroke="#a48662" stroke-width="1.5" opacity="0.55">
        <rect x="260" y="190" width="280" height="220"/>
        <path d="M235 205 L400 120 L565 205"/>
        <rect x="315" y="255" width="55" height="70"/>
        <rect x="430" y="255" width="55" height="70"/>
        <rect x="372" y="330" width="56" height="80"/>
        <line x1="210" y1="410" x2="590" y2="410"/>
      </g>
      <text x="400" y="468" text-anchor="middle" fill="#24231f" font-family="Georgia, serif" font-size="22" letter-spacing="4" opacity="0.72">SM PROPERTIES</text>
      <text x="400" y="494" text-anchor="middle" fill="#77766e" font-family="sans-serif" font-size="11" letter-spacing="3">CURATED RESIDENCE</text>
    </svg>`
  )

type PropertyImageProps = {
  src: string
  alt: string
  className?: string
  aspectRatio?: string
  priority?: boolean
}

export function PropertyImage({
  src,
  alt,
  className = '',
  aspectRatio,
  priority = false
}: PropertyImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true)
    } else {
      setLoaded(false)
    }
  }, [src])

  const activeSrc = failed ? FALLBACK_SVG : src

  return (
    <div
      className={`smart-img-wrap ${loaded || failed ? 'is-ready' : 'is-loading'} ${className}`}
      style={aspectRatio ? { aspectRatio } : undefined}
    >
      {!loaded && !failed && <span className="smart-img-skeleton" aria-hidden="true" />}
      <img
        ref={imgRef}
        src={activeSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true)
          setLoaded(true)
        }}
        className={`smart-img ${loaded || failed ? 'is-visible' : ''}`}
      />
    </div>
  )
}
