import type { JobStatus } from '../types'

const config: Record<JobStatus, { color: string; bg: string; dot: string }> = {
  uploaded:   { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', dot: '#94a3b8' },
  queued:     { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)',  dot: '#fbbf24' },
  processing: { color: '#06b6d4', bg: 'rgba(6,182,212,0.1)',   dot: '#06b6d4' },
  completed:  { color: '#10b981', bg: 'rgba(16,185,129,0.1)',  dot: '#10b981' },
  failed:     { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   dot: '#ef4444' },
}

export default function StatusBadge({ status }: { status: JobStatus }) {
  const c = config[status]
  return (
    <span
      className="status-badge"
      style={{ color: c.color, backgroundColor: c.bg }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: c.dot,
          display: 'inline-block',
          animation: status === 'processing' ? 'pulse 1.5s infinite' : 'none',
        }}
      />
      {status}
    </span>
  )
}
