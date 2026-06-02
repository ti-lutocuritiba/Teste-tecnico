import api from './api'

const login = async (credentials) => {
  try {
    const res = await api.post('/auth/login', credentials)
    return res.data
  } catch (error) {
    console.error("[authService] Login request failed:", error)
    console.error("[authService] Error response:", error.response)
    console.error("[authService] Error will be thrown")
    throw error
  }
}

const register = async (payload) => {
  const res = await api.post('/auth/register', payload)
  return res.data
}

const getProfile = async () => {
  const res = await api.get('/user/me')
  return res.data.user
}

export default {
  login,
  register,
  getProfile,
}
