type BadgeMarkProps = {
  id: string
  earned?: boolean
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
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
  switch (id) {
    case 'pathfinder':
      return (
        <>
          <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" {...stroke} />
          <circle cx="12" cy="11" r="1.8" {...stroke} />
        </>
      )
    case 'street_scout':
      return (
        <>
          <path d="M4 18 9 6h6l5 12" {...stroke} />
          <path d="M8 14h8" {...stroke} />
        </>
      )
    case 'barangay_walker':
      return (
        <>
          <circle cx="12" cy="6.5" r="2" {...stroke} />
          <path d="M9 21v-5l-2-3 3-3h4l3 3-2 3v5" {...stroke} />
        </>
      )
    case 'local_guide':
      return (
        <>
          <circle cx="12" cy="12" r="8" {...stroke} />
          <path d="m12 7 1.6 4.2L18 12l-4.4 1.2L12 17l-1.6-3.8L6 12l4.4-.8z" {...stroke} />
        </>
      )
    case 'place_keeper':
      return (
        <>
          <path d="M5 10.5 12 5l7 5.5V19H5z" {...stroke} />
          <path d="M10 19v-5h4v5" {...stroke} />
        </>
      )
    case 'map_hand':
      return (
        <>
          <path d="M4 7.5 9 5.5l6 2 5-2v13l-5 2-6-2-5 2z" {...stroke} />
          <path d="M9 5.5v13M15 7.5v13" {...stroke} />
        </>
      )
    case 'route_reader':
      return (
        <>
          <path d="M6 18c2-6 4-6 6-6s4 0 6-6" {...stroke} />
          <circle cx="6" cy="18" r="1.5" {...stroke} />
          <circle cx="18" cy="6" r="1.5" {...stroke} />
        </>
      )
    case 'area_regular':
      return (
        <>
          <circle cx="12" cy="12" r="3" {...stroke} />
          <path d="M12 4v2.2M12 17.8V20M4 12h2.2M17.8 12H20" {...stroke} />
        </>
      )
    case 'town_marker':
      return (
        <>
          <path d="M7 20V9l5-4 5 4v11" {...stroke} />
          <path d="M10 20v-5h4v5" {...stroke} />
        </>
      )
    case 'city_noter':
      return (
        <>
          <path d="M4 20V10h5v10M10 20V6h5v14M16 20v-8h4v8" {...stroke} />
        </>
      )
    case 'landmark_keeper':
      return (
        <>
          <path d="M12 3.8 14.2 9H20l-4.4 3.4 1.6 5.4L12 14.8 6.8 17.8l1.6-5.4L4 9h5.8z" {...stroke} />
        </>
      )
    case 'province_scout':
      return (
        <>
          <path d="M5 19V8l7-4 7 4v11" {...stroke} />
          <path d="M9 19v-6h6v6" {...stroke} />
        </>
      )
    case 'trail_mapper':
      return (
        <>
          <path d="M5 17c3-1 4-5 7-5s4 4 7 3" {...stroke} />
          <path d="M5 12c3-1 4-5 7-5s4 4 7 3" {...stroke} />
        </>
      )
    case 'region_watcher':
      return (
        <>
          <path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z" {...stroke} />
          <circle cx="12" cy="12" r="2.4" {...stroke} />
        </>
      )
    case 'island_guide':
      return (
        <>
          <path d="M4 16c2-1 3-4 8-4s6 3 8 4" {...stroke} />
          <path d="M8 16c.4-3 1.6-6 4-8 2.4 2 3.6 5 4 8" {...stroke} />
        </>
      )
    case 'archipelago_hand':
      return (
        <>
          <circle cx="7" cy="9" r="2.2" {...stroke} />
          <circle cx="16.5" cy="8" r="1.8" {...stroke} />
          <circle cx="12" cy="16" r="2.4" {...stroke} />
        </>
      )
    case 'map_steward':
      return (
        <>
          <path d="M12 3.5 19 6.2v5.3c0 4.2-2.8 7.2-7 8.5-4.2-1.3-7-4.3-7-8.5V6.2z" {...stroke} />
          <path d="m8.6 12 2.3 2.3 4.6-4.6" {...stroke} />
        </>
      )
    case 'field_captain':
      return (
        <>
          <path d="M6 19V8l6-3 6 3v11" {...stroke} />
          <path d="M9 12h6M9 15.5h6" {...stroke} />
        </>
      )
    case 'atlas_keeper':
      return (
        <>
          <path d="M6 5.5h9.5A2.5 2.5 0 0 1 18 8v11H8.5A2.5 2.5 0 0 1 6 16.5z" {...stroke} />
          <path d="M6 16.5A2.5 2.5 0 0 1 8.5 14H18" {...stroke} />
        </>
      )
    case 'tekateka_ace':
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
