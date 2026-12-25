interface Props {
  progress: number   // 0–100
  label?: string
}

export default function ProgressBar({ progress, label }: Props) {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 6,
          fontSize: '0.8rem',
          color: '#94a3b8',
        }}
      >
        <span>{label ?? 'Processing…'}</span>
        <span>{progress}%</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
