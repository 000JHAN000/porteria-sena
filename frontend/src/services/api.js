import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export default api

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('access_token', token)
  } else {
    localStorage.removeItem('access_token')
  }
}

export const removeAuthToken = () => {
  localStorage.removeItem('access_token')
}

export const authApi = {
  login: (data) => api.post('/auth/login', data, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  }),
  register: (data) => api.post('/auth/register', data)
}

export const userApi = {
  getAll: (query = '') => api.get(`/users/?q=${encodeURIComponent(query)}`),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users/', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
}

export const deviceApi = {
  getByUser: (userId) => api.get(`/devices/user/${userId}`),
  create: (userId, data) => api.post(`/devices/user/${userId}`, data),
  update: (id, data) => api.put(`/devices/${id}`, data),
  delete: (id) => api.delete(`/devices/${id}`)
}

export const dailyRecordApi = {
  getAll: (params = {}) => api.get('/daily-records/', { params }),
  getById: (id) => api.get(`/daily-records/${id}`),
  create: (formData) => api.post('/daily-records/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  registerExit: (id, data) => api.put(`/daily-records/${id}/exit`, data)
}
