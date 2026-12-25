import axios from 'axios'
import type { ImageSettings, Job, VideoSettings } from '../types'

const BASE = '/api'

export const api = {
  health: () => axios.get(`${BASE}/health`),

  upload: (file: File, mediaType: 'image' | 'video') => {
    const form = new FormData()
    form.append('file', file)
    form.append('media_type', mediaType)
    return axios.post<{
      job_id: string
      original_filename: string
      stored_filename: string
      media_type: string
      file_size: number
    }>(`${BASE}/upload`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  convertImage: (jobId: string, settings: ImageSettings) =>
    axios.post(`${BASE}/convert/image`, { job_id: jobId, ...settings }),

  convertVideo: (jobId: string, settings: VideoSettings) =>
    axios.post(`${BASE}/convert/video`, { job_id: jobId, ...settings }),

  getJob: (jobId: string) => axios.get<Job>(`${BASE}/jobs/${jobId}`),

  downloadUrl: (jobId: string) => `${BASE}/download/${jobId}`,
}
