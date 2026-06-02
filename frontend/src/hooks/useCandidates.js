import { useCallback, useEffect, useState } from 'react'
import candidateService from '../services/candidateService'

export default function useCandidates(initialParams = {}) {
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async (params = initialParams) => {
    setLoading(true)
    setError(null)
    try {
      const data = await candidateService.getCandidates(params)
      setCandidates(data || [])
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [initialParams])

  useEffect(() => {
    load()
  }, [load])

  const create = async (payload) => {
    setLoading(true)
    try {
      const created = await candidateService.createCandidate(payload)
      setCandidates((prev) => [created, ...prev])
      return created
    } finally {
      setLoading(false)
    }
  }

  return { candidates, loading, error, load, create }
}
