import { AlertCircle, CheckCircle, Download, Image, RefreshCw } from 'lucide-react'
import { useCallback, useState } from 'react'
import DropZone from '../components/DropZone'
import ProgressBar from '../components/ProgressBar'
import SettingsPanel from '../components/SettingsPanel'
import StatusBadge from '../components/StatusBadge'
import { useJobPoller } from '../hooks/useJobPoller'
import { api } from '../services/api'
import { DEFAULT_IMAGE_SETTINGS, type ImageSettings } from '../types'

type Phase = 'idle' | 'uploading' | 'converting' | 'done' | 'error'

export default function ImageConverterPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [jobId, setJobId] = useState<string | null>(null)
  const [settings, setSettings] = useState<ImageSettings>(DEFAULT_IMAGE_SETTINGS)
  const [errorMsg, setErrorMsg] = useState('')
  const [outputUrl, setOutputUrl] = useState<string | null>(null)

  const { job } = useJobPoller(phase === 'converting' ? jobId : null)

  // When job finishes, switch phase
  if (job?.status === 'completed' && phase === 'converting') {
    setPhase('done')
    setOutputUrl(api.downloadUrl(job.job_id))
  }
  if (job?.status === 'failed' && phase === 'converting') {
    setPhase('error')
    setErrorMsg(job.error || 'Conversion failed.')
  }

  const handleFile = useCallback((f: File) => {
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setPhase('idle')
    setJobId(null)
    setOutputUrl(null)
    setErrorMsg('')
  }, [])

  const handleConvert = async () => {
    if (!file) return
    setPhase('uploading')
    setErrorMsg('')
    try {
      const { data: upload } = await api.upload(file, 'image')
      setJobId(upload.job_id)
      setPhase('converting')
      await api.convertImage(upload.job_id, settings)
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
    setOutputUrl(null)
    setErrorMsg('')
  }

  const progress = job?.progress ?? (phase === 'uploading' ? 10 : 0)

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '5rem 1.5rem 3rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          <span style={{ color: '#c4b5fd' }}>Image</span> Converter
        </h1>
        <p style={{ color: '#64748b' }}>Upload an image and convert it to ASCII art.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: file ? '1fr 320px' : '1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Upload zone or preview */}
          {!file ? (
            <DropZone
              accept=".png,.jpg,.jpeg,.webp,.bmp"
              label="Drop an image here or click to browse"
              hint="PNG · JPG · JPEG · WEBP · BMP  •  Max 50 MB"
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
                  <Image size={16} style={{ color: '#7c3aed' }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{file.name}</span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                {jobId && job && <StatusBadge status={job.status} />}
              </div>

              {/* Before / After */}
              <div style={{ display: 'grid', gridTemplateColumns: outputUrl ? '1fr 1fr' : '1fr', gap: 0 }}>
                <div style={{ padding: '1rem' }}>
                  <p className="label" style={{ marginBottom: 8 }}>Original</p>
                  <img
                    src={preview!}
                    alt="original"
                    style={{ width: '100%', borderRadius: 8, display: 'block' }}
                  />
                </div>
                {outputUrl && settings.output_format !== 'txt' && (
                  <div style={{ padding: '1rem', borderLeft: '1px solid var(--color-border)' }}>
                    <p className="label" style={{ marginBottom: 8 }}>ASCII Result</p>
                    <img
                      src={outputUrl + '?inline=1'}
                      alt="ascii result"
                      style={{ width: '100%', borderRadius: 8, display: 'block' }}
                      onError={(e) => {
                        // If inline preview fails, show placeholder
                        (e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Progress */}
          {(phase === 'uploading' || phase === 'converting') && (
            <div className="card">
              <ProgressBar
                progress={progress}
                label={phase === 'uploading' ? 'Uploading…' : 'Converting to ASCII…'}
              />
              {job && (
                <p style={{ marginTop: 8, fontSize: '0.8rem', color: '#64748b' }}>
                  Status: {job.status}
                </p>
              )}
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

          {/* Success + download */}
          {phase === 'done' && outputUrl && (
            <div
              className="card"
              style={{ borderColor: '#10b981', background: 'rgba(16,185,129,0.05)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1rem' }}>
                <CheckCircle size={20} style={{ color: '#10b981' }} />
                <span style={{ fontWeight: 600, color: '#6ee7b7' }}>Conversion complete!</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <a href={outputUrl} download className="btn-success">
                  <Download size={16} />
                  Download {settings.output_format.toUpperCase()}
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
                Convert to ASCII
              </button>
              <button className="btn-secondary" onClick={reset}>Change File</button>
            </div>
          )}
        </div>

        {/* Settings sidebar */}
        {file && (
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              Settings
            </h3>
            <SettingsPanel
              settings={settings}
              onChange={setSettings}
              mode="image"
            />
          </div>
        )}
      </div>
    </div>
  )
}
