export type JobStatus = 'uploaded' | 'queued' | 'processing' | 'completed' | 'failed'

export interface Job {
  job_id: string
  job_type: 'image' | 'video'
  status: JobStatus
  progress: number
  total_frames: number
  current_frame: number
  output_format: string
  error: string
  metadata: Record<string, unknown>
  created_at: number
  updated_at: number
}

export type CharSet = 'classic' | 'high_density' | 'low_density' | 'blocks' | 'minimal' | 'letters' | 'numbers' | 'custom'

export type AspectRatio = 'original' | '16:9' | '9:16'

export interface ImageSettings {
  output_format: 'png' | 'jpg' | 'txt'
  cols: number
  char_set: CharSet
  custom_chars: string
  colored: boolean
  fg_hex: string
  bg_hex: string
  font_size: number
}

export interface VideoSettings {
  cols: number
  char_set: CharSet
  custom_chars: string
  colored: boolean
  fg_hex: string
  bg_hex: string
  font_size: number
  out_w: number
  out_h: number
  target_fps: number | null
  auto_crop: boolean
  scatter_intro: boolean
  intro_duration: number
  preserve_audio: boolean
}

export const DEFAULT_IMAGE_SETTINGS: ImageSettings = {
  output_format: 'png',
  cols: 120,
  char_set: 'classic',
  custom_chars: '',
  colored: false,
  fg_hex: '#F0F0F0',
  bg_hex: '#050505',
  font_size: 12,
}

export const DEFAULT_VIDEO_SETTINGS: VideoSettings = {
  cols: 135,
  char_set: 'classic',
  custom_chars: '',
  colored: false,
  fg_hex: '#F0F0F0',
  bg_hex: '#050505',
  font_size: 12,
  out_w: 1080,
  out_h: 1920,
  target_fps: null,
  auto_crop: true,
  scatter_intro: true,
  intro_duration: 2.5,
  preserve_audio: true,
}
