import { ArrowRight, Image, Play, Sparkles, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Page } from '../App'

const SAMPLE_FRAMES = [
  `
  .:-=+*#%@@@%#*+=-:.
 .:+#@@@@@@@@@@@@@@#+:.
.:*@@@@@@@@@@@@@@@@@@*:.
:+@@@@@@@@@@@@@@@@@@@@+:
-#@@@@@@@@@@@@@@@@@@@@#-
=@@@@@@@@@@@@@@@@@@@@@@=
+@@@@@@@@@@@@@@@@@@@@@@+
#@@@@@@@@@@@@@@@@@@@@@@#
%@@@@@@@@@@@@@@@@@@@@@@%
@@@@@@@@@@@@@@@@@@@@@@@@ `.trim(),
  `
  .:--==++**###%%@@@@
 .:=+*#%@@@@@@@@@@@@@
.:+#@@@@@@@@@@@@@@@@@
:+@@@@@@@@@@@@@@@@@@@
-#@@@@@@@@@@@@@@@@@@%
=@@@@@@@@@@@@@@@@@@@=
+@@@@@@@@@@@@@@@@@@@+
#@@@@@@@@@@@@@@@@@@@#
%@@@@@@@@@@@@@@@@@@@%
@@@@@@@@@@@@@@@@@@@@@ `.trim(),
  `
@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@@@%
@@@@@@@@@@@@@@@@@@@@%+
@@@@@@@@@@@@@@@@@@@%+:
@@@@@@@@@@@@@@@@@@%+:.
@@@@@@@@@@@@@@@@@%+:..
@@@@@@@@@@@@@@@@%+:...
@@@@@@@@@@@@@@@%*=:...
@@@@@@@@@@@@@@%#+:....
@@@@@@@@@@@@@%#+:..... `.trim(),
]

interface Props { onNavigate: (p: Page) => void }

export default function HomePage({ onNavigate }: Props) {
  const [frameIdx, setFrameIdx] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setFrameIdx((i) => (i + 1) % SAMPLE_FRAMES.length), 800)
    return () => clearInterval(t)
  }, [])

  const features = [
    { icon: <Image size={24} />, title: 'Image Converter', desc: 'PNG, JPG, WEBP → ASCII art PNG, JPG, or plain text.', page: 'image' as Page },
    { icon: <Play size={24} />, title: 'Video Converter', desc: 'MP4, MOV, AVI → full ASCII video with original audio.', page: 'video' as Page },
    { icon: <Sparkles size={24} />, title: 'ASCII Effects', desc: 'Scatter intro, eyes animation, coloured, density presets.', page: 'effects' as Page },
  ]

  return (
    <div>
      {/* Hero */}
      <section
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '6rem 1.5rem 4rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background glow */}
        <div
          style={{
            position: 'absolute',
            top: '20%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 600,
            height: 600,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(124,58,237,0.1)',
            border: '1px solid rgba(124,58,237,0.3)',
            borderRadius: 999,
            padding: '0.375rem 1rem',
            fontSize: '0.8rem',
            color: '#c4b5fd',
            marginBottom: '2rem',
            fontWeight: 600,
          }}
        >
          <Zap size={14} />
          Powered by OpenCV · FFmpeg · FastAPI
        </div>

        <h1
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 5rem)',
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: '1.5rem',
            maxWidth: 800,
          }}
        >
          Turn Your Media Into{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            ASCII Art.
          </span>
        </h1>

        <p
          style={{
            fontSize: '1.2rem',
            color: '#94a3b8',
            maxWidth: 600,
            lineHeight: 1.6,
            marginBottom: '2.5rem',
          }}
        >
          Transform ordinary images and videos into extraordinary character-based art.
          Full HD output. Original audio preserved. Download in seconds.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn-primary" style={{ fontSize: '1rem', padding: '0.75rem 2rem' }} onClick={() => onNavigate('image')}>
            Convert Image <ArrowRight size={18} />
          </button>
          <button className="btn-secondary" style={{ fontSize: '1rem', padding: '0.75rem 2rem' }} onClick={() => onNavigate('video')}>
            Convert Video <Play size={18} />
          </button>
        </div>

        {/* Animated ASCII preview */}
        <div
          style={{
            marginTop: '4rem',
            padding: '1.5rem',
            background: 'rgba(5,5,5,0.8)',
            borderRadius: '1rem',
            border: '1px solid rgba(42,42,58,0.6)',
            maxWidth: 400,
          }}
        >
          <div
            style={{
              fontSize: '0.65rem',
              lineHeight: 1.15,
              fontFamily: 'Courier New, monospace',
              color: '#a78bfa',
              whiteSpace: 'pre',
              textAlign: 'left',
              transition: 'opacity 0.3s',
            }}
          >
            {SAMPLE_FRAMES[frameIdx]}
          </div>
          <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.75rem', marginBottom: 0 }}>
            Live ASCII preview — 10 chars/px
          </p>
        </div>

        <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: '#475569' }}>
          Supports PNG · JPG · WEBP · BMP · MP4 · MOV · AVI · MKV · WEBM
        </p>
      </section>

      {/* Feature cards */}
      <section style={{ padding: '4rem 1.5rem', maxWidth: 1100, margin: '0 auto' }}>
        <h2
          style={{
            textAlign: 'center',
            fontSize: '2rem',
            fontWeight: 700,
            marginBottom: '0.75rem',
          }}
        >
          Everything you need
        </h2>
        <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '3rem' }}>
          A complete ASCII conversion toolkit in your browser.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px,1fr))', gap: '1.5rem' }}>
          {features.map((f) => (
            <div
              key={f.title}
              className="card"
              style={{ cursor: 'pointer', transition: 'border-color 0.2s' }}
              onClick={() => onNavigate(f.page)}
              onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = '#7c3aed')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = 'var(--color-border)')}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'rgba(124,58,237,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#c4b5fd',
                  marginBottom: '1rem',
                }}
              >
                {f.icon}
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{f.title}</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }}>{f.desc}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: '1rem', color: '#7c3aed', fontSize: '0.85rem', fontWeight: 600 }}>
                Get started <ArrowRight size={14} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
