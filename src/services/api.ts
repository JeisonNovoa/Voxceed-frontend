import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// Inyectar token automáticamente en cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('voxceed_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Redirigir a login si el token expira (token JWT inválido en una request
// que requería auth). NO redirigir si el 401 viene de los endpoints de
// autenticación mismos — ahí el componente debe mostrar el error en la UI.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status
    const requestUrl: string = error.config?.url ?? ''
    const isAuthEndpoint = requestUrl.includes('/auth/')

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('voxceed_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default api
