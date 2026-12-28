import { useState } from 'react'

type PinPhotoProps = {
  src: string
  alt: string
  className: string
}

export function PinPhoto({ src, alt, className }: PinPhotoProps) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
    />
  )
}
