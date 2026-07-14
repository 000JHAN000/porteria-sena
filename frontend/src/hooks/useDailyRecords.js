import { useState, useEffect, useCallback } from 'react'
import { dailyRecordApi } from '../services/api'
import { formatError } from '../utils/formatError'

export const useDailyRecords = (filters = {}) => {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchRecords = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await dailyRecordApi.getAll(filters)
      setRecords(response.data)
    } catch (err) {
      setError(formatError(err))
    } finally {
      setLoading(false)
    }
  }, [filters.q, filters.record_date, filters.only_active])

  useEffect(() => {
    fetchRecords()
  }, [fetchRecords])

  return { records, loading, error, refetch: fetchRecords }
}

export const useCreateDailyRecord = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const createRecord = async (formData) => {
    setLoading(true)
    setError(null)
    try {
      const response = await dailyRecordApi.create(formData)
      return { success: true, data: response.data }
    } catch (err) {
      const message = formatError(err)
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }

  return { createRecord, loading, error }
}

export const useRegisterExit = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const registerExit = async (id, data) => {
    setLoading(true)
    setError(null)
    try {
      const response = await dailyRecordApi.registerExit(id, data)
      return { success: true, data: response.data }
    } catch (err) {
      const message = formatError(err)
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }

  return { registerExit, loading, error }
}
