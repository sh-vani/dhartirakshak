// src/controllers/adminEventsController.js
import axios from 'axios'
import { BASE_URL } from '../../config.js'

const adminEvents = {
  list: async (token) => {
    const res = await axios.get(`${BASE_URL}/api/admin/events`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data
  },
  create: async (token, values) => {
    try {
      const form = new FormData()
      Object.entries(values).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          form.append(k, v)
        }
      })
      const res = await axios.post(`${BASE_URL}/api/admin/events`, form, {
        headers: { Authorization: `Bearer ${token}` }
      })
      return res.data
    } catch (err) {
      const message = err?.response?.data?.message || 'Create failed'
      const errors = err?.response?.data?.errors
      const firstError = errors ? Object.values(errors)[0]?.[0] : null
      throw new Error(firstError || message)
    }
  },
  remove: async (token, id) => {
    const res = await axios.delete(`${BASE_URL}/api/admin/events/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data
  },
  activate: async (token, id) => {
    const res = await axios.post(`${BASE_URL}/api/admin/events/${id}/activate`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data
  },
  deactivate: async (token, id) => {
    const res = await axios.post(`${BASE_URL}/api/admin/events/${id}/deactivate`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data
  },
  update: async (token, id, values) => {
    const form = new FormData()
    const allowed = ['title', 'description', 'date', 'venue', 'poster']
    allowed.forEach((key) => {
      if (values[key] !== undefined && values[key] !== null) {
        form.append(key, values[key])
      }
    })
    const res = await axios.put(`${BASE_URL}/api/admin/events/${id}`, form, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data
  }
}

export default adminEvents