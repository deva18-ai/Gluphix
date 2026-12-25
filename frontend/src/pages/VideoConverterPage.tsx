import { AlertCircle, CheckCircle, Download, RefreshCw, Video } from 'lucide-react'
import { useCallback, useState } from 'react'
import DropZone from '../components/DropZone'
import ProgressBar from '../components/ProgressBar'
import SettingsPanel from '../components/SettingsPanel'
import StatusBadge from '../components/StatusBadge'
import { useJobPoller } from '../hooks/useJobPoller'
import { api } from '../services/api'
import { DEFAULT_VIDEO_SETTINGS, type VideoSettings } from '../types'

type Phase = 'idle' | 'uploading' | 'converting' | 'done' | 'error'

export default function VideoConverterPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [jobId, setJobId] = useState<string | null>(null)
  const [settings, setSettings] = useState<VideoSettings>(DEFAULT_VIDEO_SETTINGS)
  const [errorMsg, setErrorMsg] = useState('')
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)

  const { job } = useJobPoller(phase === 'converting' ? jobId : null, 2000)

  if (job?.status === 'completed' && phase === 'converting') {
    setPhase('done')
    setDownloadUrl(api.downloadUrl(job.job_id))
  }
  if (job?.status === 'failed' && phase === 'converting') {
    setPhase('error')
    setErrorMsg(job.error || 'Video conversion failed.')
  }

  const handleFile = useCallback((f: File) => {
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setPhase('idle')
    setJobId(null)
    setDownloadUrl(null)
    setErrorMsg('')
  }, [])

  const handleConvert = async () => {
    if (!file) return
    setPhase('uploading')
    setErrorMsg('')
    try {
      const { data: upload } = await api.upload(file, 'video')
      setJobId(upload.job_id)
      setPhase('converting')
      await api.convertVideo(upload.job_id, settings)
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } }; message?: string })?.response?.data?.detail
        ?? (e instanceof Error ? e.message : 'Upload failed')
      setErrorMsg(msg)
      setPhase('error')
    }
  }

  const reset = () => {
    setPhase('idle')
    setFile(null)
    setPreview(null)
    setJobId(null)
    setDownloadUrl(null)
    setErrorMsg('')
  }

  const progress = job?.progress ?? (phase === 'uploading' ? 5 : 0)
  const frameInfo = job && job.total_frames > 0
    ? `Frame ${job.current_frame} / ${job.total_frames}`
    : ''

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '5rem 1.5rem 3rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          <span style={{ color: '#67e8f9' }}>Video</span> Converter
        </h1>
        <p style={{ color: '#64748b' }}>
          Upload a video and render every frame as ASCII art. Original audio is preserved.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: file ? '1fr 320px' : '1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {!file ? (
            <DropZone
              accept=".mp4,.mov,.avi,.mkv,.webm"
              label="Drop a video here or click to browse"
              hint="MP4 · MOV · AVI · MKV · WEBM  •  Max 2 GB"
              onFile={handleFile}
            />
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1rem',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Video size={16} style={{ color: '#06b6d4' }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{file.name}</span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    ({(file.size / 1024 / 1024).toFixed(1)} MB)
                  </span>
                </div>
                {jobId && job && <StatusBadge status={job.status} />}
              </div>

              <div style={{ padding: '1rem' }}>
                <p className="label" style={{ marginBottom: 8 }}>Original Video</p>
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                <video
                  src={preview!}
                  controls
                  style={{ width: '100%', borderRadius: 8, display: 'block', maxHeight: 360 }}
                />
              </div>

              {downloadUrl && phase === 'done' && (
                <div style={{ padding: '1rem', borderTop: '1px solid var(--color-border)' }}>
                  <p className="label" style={{ marginBottom: 8 }}>ASCII Video Preview</p>
                  {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                  <video
                    src={downloadUrl + '?stream=1'}
                    controls
                    style={{ width: '100%', borderRadius: 8, display: 'block', maxHeight: 360 }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Progress */}
          {(phase === 'uploading' || phase === 'converting') && (
            <div className="card">
              <ProgressBar
                progress={progress}
                label={phase === 'uploading' ? 'Uploading video…' : `Converting frames… ${frameInfo}`}
              />
              <p style={{ marginTop: 8, fontSize: '0.8rem', color: '#64748b' }}>
                Video conversion runs in the background. This may take a few minutes for long videos.
              </p>
            </div>
          )}

          {/* Error */}
          {phase === 'error' && (
            <div
              className="card"
              style={{ borderColor: '#ef4444', background: 'rgba(239,68,68,0.05)', display: 'flex', gap: 12, alignItems: 'flex-start' }}
            >
              <AlertCircle size={20} style={{ color: '#ef4444', flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ fontWeight: 600, marginBottom: 4, color: '#fca5a5' }}>Conversion failed</p>
                <p style={{ fontSize: '0.875rem', color: '#94a3b8', margin: 0 }}>{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Success */}
          {phase === 'done' && downloadUrl && (
            <div
              className="card"
              style={{ borderColor: '#10b981', background: 'rgba(16,185,129,0.05)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1rem' }}>
                <CheckCircle size={20} style={{ color: '#10b981' }} />
                <span style={{ fontWeight: 600, color: '#6ee7b7' }}>
                  Video conversion complete!{' '}
                  {typeof job?.metadata?.total_frames === 'number' && `(${job.metadata.total_frames} frames)`}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <a href={downloadUrl} download className="btn-success">
                  <Download size={16} />
                  Download MP4
                </a>
                <button className="btn-secondary" onClick={reset}>
                  <RefreshCw size={16} />
                  Convert Another
                </button>
              </div>
            </div>
          )}

          {/* Action row */}
          {file && phase === 'idle' && (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={handleConvert}>
                Convert to ASCII Video
              </button>
              <button className="btn-secondary" onClick={reset}>Change File</button>
            </div>
          )}
        </div>

        {/* Settings sidebar */}
        {file && (
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Settings</h3>
            <SettingsPanel
              settings={settings}
              onChange={setSettings}
              mode="video"
            />
          </div>
        )}
      </div>
    </div>
  )
}
