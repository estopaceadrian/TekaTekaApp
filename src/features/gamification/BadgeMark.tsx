type BadgeMarkProps = {
  id: string
  earned?: boolean
}

export function BadgeMark({ id, earned = true }: BadgeMarkProps) {
  return (
    <svg
      className={earned ? 'badge-mark' : 'badge-mark is-locked'}
      viewBox="0 0 24 24"
      width="22"
      height="22"
      aria-hidden="true"
    >
      {markFor(id)}
    </svg>
  )
}

function markFor(id: string) {
  const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  switch (id) {
    case 'first_pin':
      return (
        <>
          <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" {...stroke} />
          <circle cx="12" cy="11" r="1.8" {...stroke} />
        </>
      )
    case 'photo_proof':
      return (
        <>
          <rect x="3.5" y="7" width="17" height="12" rx="2" {...stroke} />
          <path d="M8 7 9.4 4.8h5.2L16 7" {...stroke} />
          <circle cx="12" cy="13" r="3" {...stroke} />
        </>
      )
    case 'map_contributor':
      return (
        <>
          <path d="M4 7.5 9 5.5l6 2 5-2v13l-5 2-6-2-5 2z" {...stroke} />
          <path d="M9 5.5v13M15 7.5v13" {...stroke} />
        </>
      )
    case 'trusted_reporter':
      return <path d="m12 3.8 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9l5-.7z" {...stroke} />
    case 'first_confirm':
      return (
        <>
          <path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z" {...stroke} />
          <circle cx="12" cy="12" r="2.4" {...stroke} />
        </>
      )
    case 'regular_confirmer':
      return <path d="M5 12.5 9.2 17 19 7" {...stroke} />
    case 'trusted_confirmer':
      return (
        <>
          <path d="M12 3.5 19 6.2v5.3c0 4.2-2.8 7.2-7 8.5-4.2-1.3-7-4.3-7-8.5V6.2z" {...stroke} />
          <path d="m8.6 12 2.3 2.3 4.6-4.6" {...stroke} />
        </>
      )
    case 'week_leader':
      return (
        <>
          <path d="M8 5h8v3.2c0 2.6-1.8 4.8-4 4.8s-4-2.2-4-4.8z" {...stroke} />
          <path d="M8 6.2H5.6A2.4 2.4 0 0 0 8 9.4M16 6.2h2.4A2.4 2.4 0 0 1 16 9.4" {...stroke} />
          <path d="M12 13v3.2M9 19.2h6" {...stroke} />
        </>
      )
    default:
      return <circle cx="12" cy="12" r="7" {...stroke} />
  }
}
