// src/controllers/employeeManagementController.js
import axios from 'axios'
import { BASE_URL } from '../../config.js'

const basePath = `${BASE_URL}/api/admin/employees`

const authHeaders = (token, isMultipart = false) => {
  const h = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json'
  }
  if (!isMultipart) h['Content-Type'] = 'application/json'
  return h
}

const adminEmployee = {
  // list with optional search (uses q query param to match backend)
  list: async (token, query = '') => {
    const params = {}
    if (query && query.trim() !== '') params.q = query.trim()
    const res = await axios.get(basePath, {
      headers: authHeaders(token),
      params
    })
    return res.data
  },

  // create: accepts FormData or plain object
  create: async (token, values) => {
    let form = values instanceof FormData ? values : new FormData()
    if (!(values instanceof FormData)) {
      Object.entries(values || {}).forEach(([k, v]) => {
        if (v !== undefined && v !== null) form.append(k, v)
      })
    }
    const res = await axios.post(basePath, form, {
      headers: authHeaders(token, true)
    })
    return res.data
  },

  // update: sends multipart with _method=PUT to support file uploads
  update: async (token, id, values) => {
    let form = values instanceof FormData ? values : new FormData()
    if (!(values instanceof FormData)) {
      Object.entries(values || {}).forEach(([k, v]) => {
        if (v !== undefined && v !== null) form.append(k, v)
      })
    }
    form.append('_method', 'PUT')
    const res = await axios.post(`${basePath}/${id}`, form, {
      headers: authHeaders(token, true)
    })
    return res.data
  },

  // delete
  remove: async (token, id) => {
    const res = await axios.delete(`${basePath}/${id}`, {
      headers: authHeaders(token)
    })
    return res.data
  },

  // activate / deactivate (if backend provides these)
  activate: async (token, id) => {
    const res = await axios.post(`${basePath}/${id}/activate`, {}, {
      headers: authHeaders(token)
    })
    return res.data
  },

  deactivate: async (token, id) => {
    const res = await axios.post(`${basePath}/${id}/deactivate`, {}, {
      headers: authHeaders(token)
    })
    return res.data
  },

  // fetch server-generated QR as arraybuffer (optional)
  fetchQr: async (token, id) => {
    const res = await axios.get(`${basePath}/${id}/qr`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'image/png' },
      responseType: 'arraybuffer'
    })
    return res
  },

  // fetch single employee (admin) convenience
  get: async (token, id) => {
    const res = await axios.get(`${BASE_URL}/api/employees/${id}`, {
      headers: authHeaders(token)
    })
    return res.data
  },

  // id-card data endpoint (returns JSON with qr_base64 if backend exposes /id-card)
  idCardData: async (token, id) => {
    const res = await axios.get(`${BASE_URL}/api/employees/${id}/id-card`, {
      headers: authHeaders(token)
    })
    return res.data
  }
}

export default adminEmployee
