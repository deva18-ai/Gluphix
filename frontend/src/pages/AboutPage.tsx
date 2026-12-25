import { ExternalLink, Terminal } from 'lucide-react'

export default function AboutPage() {
  const stack = [
    { label: 'Frontend', items: ['React 19', 'TypeScript', 'Tailwind CSS v4', 'Vite 8', 'Axios'] },
    { label: 'Backend', items: ['Python 3.14', 'FastAPI', 'OpenCV', 'NumPy', 'Pillow', 'imageio-ffmpeg'] },
    { label: 'Processing', items: ['FFmpeg (audio merge)', 'libx264 (H.264 encoding)', 'PIL glyph bank rendering', 'Global contrast normalisation'] },
  ]

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '5rem 1.5rem 3rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 18,
            background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
          }}
        >
          <Terminal size={32} color="white" />
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>ASCII Studio</h1>
        <p style={{ color: '#64748b', fontSize: '1.1rem', maxWidth: 600, margin: '0 auto' }}>
          A full-stack web application for converting images and videos into ASCII art.
          Built on top of the original ASCII Eyes Animation project.
        </p>
      </div>

      {/* Origin story */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 700, marginBottom: '1rem' }}>Origin</h2>
        <p style={{ color: '#94a3b8', lineHeight: 1.8, marginBottom: '1rem' }}>
          ASCII Studio started as <strong style={{ color: '#e2e8f0' }}>ASCII Eyes Animation</strong> — a Python project by{' '}
          <strong style={{ color: '#e2e8f0' }}>Adarsh Raj (@houseofadarsh_)</strong> that converted videos into
          scatter-to-eyes ASCII animations and rendered them either as a live floating OpenCV window or
          a full-HD 1080×1920 MP4.
        </p>
        <p style={{ color: '#94a3b8', lineHeight: 1.8, margin: 0 }}>
          Every original algorithm — global contrast normalisation, PIL glyph bank rendering,
          black-bar auto-crop, FFmpeg audio merging, and the eased scatter-to-image particle system —
          is preserved verbatim in <code style={{ color: '#c4b5fd' }}>ascii_engine.py</code> and
          drives every conversion you do here.
        </p>
      </div>

      {/* Tech stack */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        {stack.map((s) => (
          <div key={s.label} className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '0.75rem', color: '#c4b5fd' }}>{s.label}</h3>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {s.items.map((i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', color: '#94a3b8' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#7c3aed', display: 'inline-block', flexShrink: 0 }} />
                  {i}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* API reference */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 700, marginBottom: '1rem' }}>API Endpoints</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            ['POST', '/api/upload',           'Upload an image or video'],
            ['POST', '/api/convert/image',    'Start image ASCII conversion'],
            ['POST', '/api/convert/video',    'Start video ASCII conversion (background)'],
            ['GET',  '/api/jobs/{job_id}',    'Poll job status and progress'],
            ['GET',  '/api/download/{job_id}','Download the converted output'],
            ['GET',  '/api/health',           'Health check'],
          ].map(([method, path, desc]) => (
            <div key={path} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span
                style={{
                  background: method === 'POST' ? 'rgba(124,58,237,0.15)' : 'rgba(16,185,129,0.15)',
                  color: method === 'POST' ? '#c4b5fd' : '#6ee7b7',
                  padding: '0.2rem 0.6rem',
                  borderRadius: 4,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  fontFamily: 'monospace',
                  flexShrink: 0,
                }}
              >
                {method}
              </span>
              <code style={{ color: '#67e8f9', fontSize: '0.875rem', flexShrink: 0 }}>{path}</code>
              <span style={{ color: '#64748b', fontSize: '0.875rem' }}>{desc}</span>
            </div>
          ))}
        </div>
        <a
          href="/docs"
          target="_blank"
          rel="noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: '1rem', color: '#7c3aed', fontSize: '0.875rem', fontWeight: 600 }}
        >
          Interactive API docs (FastAPI Swagger) <ExternalLink size={14} />
        </a>
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <a
          href="https://github.com/"
          target="_blank"
          rel="noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#64748b', fontSize: '0.875rem' }}
        >
          View source on GitHub
        </a>
      </div>
    </div>
  )
}
