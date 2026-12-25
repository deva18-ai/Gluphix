import type { CharSet, ImageSettings, VideoSettings } from '../types'

type AnySettings = ImageSettings | VideoSettings

interface Props<T extends AnySettings> {
  settings: T
  onChange: (s: T) => void
  mode: 'image' | 'video'
}

const CHAR_SETS: { value: CharSet; label: string }[] = [
  { value: 'classic',      label: 'Classic  ( .:-=+*#%@)' },
  { value: 'high_density', label: 'High Density (70+ chars)' },
  { value: 'low_density',  label: 'Low Density  ( .:+#@)' },
  { value: 'blocks',       label: 'Blocks  (░▒▓█)' },
  { value: 'minimal',      label: 'Minimal  ( .-+#)' },
  { value: 'letters',      label: 'Letters (A-Z)' },
  { value: 'numbers',      label: 'Numbers (1-9)' },
  { value: 'custom',       label: 'Custom…' },
]

export default function SettingsPanel<T extends AnySettings>({ settings, onChange, mode }: Props<T>) {
  const set = <K extends keyof T>(key: K, value: T[K]) =>
    onChange({ ...settings, [key]: value })

  const s = settings as ImageSettings & VideoSettings

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

      {/* Character Set */}
      <div>
        <label className="label">Character Set</label>
        <select
          className="select-field"
          value={s.char_set}
          onChange={(e) => set('char_set' as keyof T, e.target.value as T[keyof T])}
        >
          {CHAR_SETS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {s.char_set === 'custom' && (
        <div>
          <label className="label">Custom Characters</label>
          <input
            className="input-field"
            value={s.custom_chars}
            placeholder=" .:-=+*#%@"
            onChange={(e) => set('custom_chars' as keyof T, e.target.value as T[keyof T])}
          />
        </div>
      )}

      {/* Columns */}
      <div>
        <label className="label">
          Character Width: <span style={{ color: '#c4b5fd' }}>{s.cols} cols</span>
        </label>
        <input
          type="range"
          min={20}
          max={300}
          value={s.cols}
          style={{ width: '100%', accentColor: '#7c3aed' }}
          onChange={(e) => set('cols' as keyof T, Number(e.target.value) as T[keyof T])}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#64748b' }}>
          <span>20 (fast)</span><span>300 (sharp)</span>
        </div>
      </div>

      {/* Colour mode */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--color-surface-2)',
          borderRadius: 8,
          padding: '0.75rem 1rem',
        }}
      >
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Colored ASCII</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Use original pixel colours</div>
        </div>
        <label style={{ cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={s.colored}
            onChange={(e) => set('colored' as keyof T, e.target.checked as T[keyof T])}
            style={{ width: 18, height: 18, accentColor: '#7c3aed' }}
          />
        </label>
      </div>

      {/* Colours */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div>
          <label className="label">Foreground</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="color"
              value={s.fg_hex}
              onChange={(e) => set('fg_hex' as keyof T, e.target.value as T[keyof T])}
              style={{ width: 36, height: 36, border: 'none', borderRadius: 6, cursor: 'pointer', background: 'none' }}
            />
            <input
              className="input-field"
              value={s.fg_hex}
              onChange={(e) => set('fg_hex' as keyof T, e.target.value as T[keyof T])}
              style={{ flex: 1 }}
            />
          </div>
        </div>
        <div>
          <label className="label">Background</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="color"
              value={s.bg_hex}
              onChange={(e) => set('bg_hex' as keyof T, e.target.value as T[keyof T])}
              style={{ width: 36, height: 36, border: 'none', borderRadius: 6, cursor: 'pointer', background: 'none' }}
            />
            <input
              className="input-field"
              value={s.bg_hex}
              onChange={(e) => set('bg_hex' as keyof T, e.target.value as T[keyof T])}
              style={{ flex: 1 }}
            />
          </div>
        </div>
      </div>

      {/* Font size */}
      <div>
        <label className="label">Font Size: <span style={{ color: '#c4b5fd' }}>{s.font_size}px</span></label>
        <input
          type="range"
          min={8}
          max={24}
          value={s.font_size}
          style={{ width: '100%', accentColor: '#7c3aed' }}
          onChange={(e) => set('font_size' as keyof T, Number(e.target.value) as T[keyof T])}
        />
      </div>

      {/* Image-only: output format */}
      {mode === 'image' && (
        <div>
          <label className="label">Output Format</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['png', 'jpg', 'txt'] as const).map((f) => (
              <button
                key={f}
                onClick={() => set('output_format' as keyof T, f as T[keyof T])}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  borderRadius: 8,
                  border: (s as ImageSettings).output_format === f
                    ? '1px solid #7c3aed'
                    : '1px solid var(--color-border)',
                  background: (s as ImageSettings).output_format === f
                    ? 'rgba(124,58,237,0.15)'
                    : 'var(--color-surface)',
                  color: (s as ImageSettings).output_format === f ? '#c4b5fd' : '#94a3b8',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Video-only settings */}
      {mode === 'video' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">Output Width</label>
              <select
                className="select-field"
                value={s.out_w}
                onChange={(e) => set('out_w' as keyof T, Number(e.target.value) as T[keyof T])}
              >
                <option value={1080}>1080 (Full HD)</option>
                <option value={1920}>1920 (4K width)</option>
                <option value={720}>720</option>
                <option value={540}>540</option>
              </select>
            </div>
            <div>
              <label className="label">Output Height</label>
              <select
                className="select-field"
                value={s.out_h}
                onChange={(e) => set('out_h' as keyof T, Number(e.target.value) as T[keyof T])}
              >
                <option value={1920}>1920 (9:16 Reels)</option>
                <option value={1080}>1080 (16:9 HD)</option>
                <option value={720}>720</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Target FPS (blank = match source)</label>
            <input
              className="input-field"
              type="number"
              min={1}
              max={60}
              placeholder="Auto"
              value={s.target_fps ?? ''}
              onChange={(e) =>
                set('target_fps' as keyof T, (e.target.value ? Number(e.target.value) : null) as T[keyof T])
              }
            />
          </div>

          <div>
            <label className="label">Intro Duration: <span style={{ color: '#c4b5fd' }}>{s.intro_duration}s</span></label>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={s.intro_duration}
              style={{ width: '100%', accentColor: '#7c3aed' }}
              onChange={(e) => set('intro_duration' as keyof T, Number(e.target.value) as T[keyof T])}
            />
          </div>

          {(['auto_crop', 'scatter_intro', 'preserve_audio'] as const).map((key) => {
            const labels: Record<string, [string, string]> = {
              auto_crop:      ['Auto Crop Black Bars', 'Removes letterbox bars'],
              scatter_intro:  ['Scatter-to-Image Intro', 'Animated opening sequence'],
              preserve_audio: ['Preserve Audio', 'Merge original audio track'],
            }
            const [title, sub] = labels[key]
            return (
              <div
                key={key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--color-surface-2)',
                  borderRadius: 8,
                  padding: '0.75rem 1rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{sub}</div>
                </div>
                <input
                  type="checkbox"
                  checked={s[key] as boolean}
                  onChange={(e) => set(key as keyof T, e.target.checked as T[keyof T])}
                  style={{ width: 18, height: 18, accentColor: '#7c3aed', cursor: 'pointer' }}
                />
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
