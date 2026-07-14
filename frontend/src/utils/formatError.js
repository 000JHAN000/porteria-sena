export const formatError = (error) => {
  if (!error) return 'Error desconocido'

  // Error con respuesta del backend
  if (error.response?.data?.detail) {
    const detail = error.response.data.detail

    // Si detail es string, devolverlo directamente
    if (typeof detail === 'string') return detail

    // Si detail es array de errores de validación (Pydantic/FastAPI)
    if (Array.isArray(detail)) {
      return detail
        .map((item) => {
          if (typeof item === 'string') return item
          if (item && typeof item === 'object') {
            return item.msg || JSON.stringify(item)
          }
          return String(item)
        })
        .join('\n')
    }

    // Si detail es objeto
    if (typeof detail === 'object') {
      return detail.msg || JSON.stringify(detail)
    }
  }

  // Error con mensaje directo
  if (error.message) return error.message

  return 'Error de conexión con el servidor'
}
