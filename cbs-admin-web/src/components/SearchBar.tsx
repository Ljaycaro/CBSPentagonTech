import { useState } from 'react'

type Props = {
  placeholder?: string
  className?: string
  style?: React.CSSProperties
}

export const SearchBar = ({ placeholder = 'Search', className = '', style }: Props) => {
  const [value, setValue] = useState('')

  return (
    <div
      role="search"
      className={`d-flex align-items-center px-3 ${className}`}
      style={{
        background: '#f6f7f8',
        padding: '6px 12px',
        borderRadius: 999,
        width: 520,
        gap: 8,
        border: '1px solid #e1e4e8',
        ...style,

      }}
    >
      <i className="bi bi-search text-muted" aria-hidden style={{ fontSize: '1rem' }} />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="form-control border-0 bg-transparent p-0"
        style={{
          outline: 'none',
          boxShadow: 'none',
          minWidth: 0,
        }}
      />
    </div>
  )
}

