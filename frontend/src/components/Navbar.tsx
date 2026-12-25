import { Terminal } from 'lucide-react'
import type { Page } from '../App'

interface Props {
  current: Page
  onNavigate: (p: Page) => void
}

const links: { id: Page; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'image', label: 'Image Converter' },
  { id: 'video', label: 'Video Converter' },
  { id: 'effects', label: 'Effects' },
  { id: 'about', label: 'About' },
]

export default function Navbar({ current, onNavigate }: Props) {
  return (
    <nav
      className="glass fixed top-0 left-0 right-0 z-50"
      style={{ borderBottom: '1px solid rgba(42,42,58,0.6)' }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 60,
        }}
      >
        {/* Logo */}
        <button
          onClick={() => onNavigate('home')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Terminal size={18} color="white" />
          </div>
          <span
            style={{
              fontSize: '1.1rem',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #c4b5fd, #67e8f9)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            ASCII Studio
          </span>
        </button>

        {/* Links */}
        <div style={{ display: 'flex', gap: '0.25rem' }}>
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => onNavigate(l.id)}
              style={{
                background: current === l.id ? 'rgba(124,58,237,0.15)' : 'none',
                border: 'none',
                color: current === l.id ? '#c4b5fd' : '#94a3b8',
                padding: '0.5rem 1rem',
                borderRadius: 8,
                fontSize: '0.875rem',
                fontWeight: current === l.id ? 600 : 400,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  )
}
