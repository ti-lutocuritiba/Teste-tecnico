import { useState } from 'react'
import cepService from '../services/cepService'

export default function useCep() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const lookup = async (cep) => {
    setLoading(true)
    setError(null)
    try {
      const res = await cepService.viaCep(cep)
      setData(res)
      return res
    } catch (err) {
      setError(err)
      return null
    } finally {
      setLoading(false)
    }
  }

  return { data, loading, error, lookup }
}
