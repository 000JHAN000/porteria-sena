import { useState, useEffect, useCallback } from 'react'
import { userApi } from '../services/api'
import { formatError } from '../utils/formatError'

export const useUsers = (search = '') => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await userApi.getAll(search)
      setUsers(response.data)
    } catch (err) {
      setError(formatError(err))
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  return { users, loading, error, refetch: fetchUsers }
}

export const useCreateUser = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const createUser = async (data) => {
    setLoading(true)
    setError(null)
    try {
      const response = await userApi.create(data)
      return { success: true, data: response.data }
    } catch (err) {
      const message = formatError(err)
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }

  return { createUser, loading, error }
}
