import { ArrowRight, Eye, Layers, Palette, Shuffle, Type, Zap } from 'lucide-react'
import type { Page } from '../App'

interface Props { onNavigate: (p: Page) => void }

const effects = [
  {
    icon: <Type size={28} />,
    title: 'Classic ASCII',
    desc: 'The original " .:-=+*#%@" character set. Monochrome, timeless.',
    chars: ' .:-=+*#%@',
    gradient: 'linear-gradient(135deg, #7c3aed, #5b21b6)',
    page: 'image' as Page,
  },
  {
    icon: <Palette size={28} />,
    title: 'Colored ASCII',
    desc: 'Each character inherits the original pixel colour for vibrant results.',
    chars: 'RGB COLOUR',
    gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    page: 'image' as Page,
  },
  {
    icon: <Zap size={28} />,
    title: 'High-Density ASCII',
    desc: '70+ characters map every detail from shadows to highlights.',
    chars: ".'`^,:;Il!i><~",
    gradient: 'linear-gradient(135deg, #06b6d4, #0891b2)',
    page: 'image' as Page,
  },
  {
    icon: <Layers size={28} />,
    title: 'Low-Density ASCII',
    desc: 'Minimal five-character palette for bold, graphic results.',
    chars: ' .:+#@',
    gradient: 'linear-gradient(135deg, #10b981, #047857)',
    page: 'image' as Page,
  },
  {
    icon: <Shuffle size={28} />,
    title: 'Scatter-to-Image',
    desc: 'Characters start scattered and smoothly converge into the frame. Original animation from ASCII Eyes.',
    chars: 'ANIMATED INTRO',
    gradient: 'linear-gradient(135deg, #f97316, #dc2626)',
    page: 'video' as Page,
  },
  {
    icon: <Eye size={28} />,
    title: 'ASCII Eyes Animation',
    desc: 'The original ASCII Eyes effect — scatter intro + looping video ASCII with optional audio.',
    chars: ' .:-=+*#%@',
    gradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
    page: 'video' as Page,
  },
]

export default function EffectsPage({ onNavigate }: Props) {
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '5rem 1.5rem 3rem' }}>
      <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>
          ASCII <span style={{
            background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>Effects</span>
        </h1>
        <p style={{ color: '#64748b', fontSize: '1.1rem' }}>
          Choose a style that suits your content. All effects work on both images and videos.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px,1fr))', gap: '1.5rem' }}>
        {effects.map((e) => (
          <div
            key={e.title}
            className="card"
            style={{ cursor: 'pointer', transition: 'transform 0.2s, border-color 0.2s' }}
            onClick={() => onNavigate(e.page)}
            onMouseEnter={(el) => {
              el.currentTarget.style.transform = 'translateY(-4px)'
              el.currentTarget.style.borderColor = '#7c3aed'
            }}
            onMouseLeave={(el) => {
              el.currentTarget.style.transform = 'translateY(0)'
              el.currentTarget.style.borderColor = 'var(--color-border)'
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: e.gradient,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                marginBottom: '1.25rem',
              }}
            >
              {e.icon}
            </div>

            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{e.title}</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>{e.desc}</p>

            <div
              style={{
                fontFamily: 'Courier New, monospace',
                fontSize: '0.75rem',
                color: '#a78bfa',
                background: '#050505',
                borderRadius: 6,
                padding: '0.5rem 0.75rem',
                letterSpacing: 2,
                marginBottom: '1rem',
              }}
            >
              {e.chars}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                color: '#7c3aed',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              Try it now <ArrowRight size={14} />
            </div>
          </div>
        ))}
      </div>

      {/* Explanation of original Eyes effect */}
      <div
        className="card"
        style={{
          marginTop: '3rem',
          borderColor: '#7c3aed',
          background: 'rgba(124,58,237,0.05)',
        }}
      >
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <Eye size={24} style={{ color: '#c4b5fd', flexShrink: 0, marginTop: 2 }} />
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: '#c4b5fd' }}>
              About the Original ASCII Eyes Animation
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.7, margin: 0 }}>
              The original project by <strong style={{ color: '#e2e8f0' }}>Adarsh Raj (@houseofadarsh_)</strong>{' '}
              featured a floating always-on-top OpenCV window with a scatter-to-eyes intro animation,
              live audio playback via <code style={{ color: '#c4b5fd' }}>winsound</code>, and a full HD
              vertical MP4 renderer. That engine is preserved verbatim inside{' '}
              <code style={{ color: '#c4b5fd' }}>backend/converters/ascii_engine.py</code> and powers
              every conversion on this site. The Video Converter page exposes the same scatter intro,
              column count, and character set controls the original scripts used.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
