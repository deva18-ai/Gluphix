import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../services/api'
import type { Job } from '../types'

/**
 * Polls GET /api/jobs/{jobId} every `intervalMs` until the job
 * reaches "completed" or "failed", then stops automatically.
 */
export function useJobPoller(jobId: string | null, intervalMs = 1500) {
  const [job, setJob] = useState<Job | null>(null)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!jobId) {
      stop()
      setJob(null)
      return
    }

    const poll = async () => {
      try {
        const { data } = await api.getJob(jobId)
        setJob(data)
        if (data.status === 'completed' || data.status === 'failed') {
          stop()
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Polling error'
        setError(msg)
        stop()
      }
    }

    poll()
    timerRef.current = setInterval(poll, intervalMs)

    return stop
  }, [jobId, intervalMs, stop])

  return { job, error, stop }
}
