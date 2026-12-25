import { Upload } from 'lucide-react'
import { useRef, useState } from 'react'

interface Props {
  accept: string
  label: string
  hint: string
  onFile: (file: File) => void
  disabled?: boolean
}

export default function DropZone({ accept, label, hint, onFile, disabled }: Props) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handle = (file: File | undefined) => {
    if (file && !disabled) onFile(file)
  }

  return (
    <div
      className={`drop-zone${dragging ? ' drag-over' : ''}`}
      style={{ opacity: disabled ? 0.5 : 1, pointerEvents: disabled ? 'none' : 'auto' }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handle(e.dataTransfer.files[0])
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={(e) => handle(e.target.files?.[0])}
      />
      <Upload
        size={40}
        style={{ margin: '0 auto 1rem', display: 'block', color: '#7c3aed' }}
      />
      <p style={{ fontWeight: 600, marginBottom: '0.5rem', color: '#e2e8f0' }}>{label}</p>
      <p style={{ fontSize: '0.875rem', color: '#64748b' }}>{hint}</p>
    </div>
  )
}
