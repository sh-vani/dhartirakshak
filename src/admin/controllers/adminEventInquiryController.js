import axios from 'axios'

import { BASE_URL } from '../../config.js'

const adminEventInquiry = {
  list: async (token) => {
    const res = await axios.get(`${BASE_URL}/api/admin/events/1/inquiries`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data
  },

  remove: async (token, id) => {
    const res = await axios.delete(`${BASE_URL}/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data
  }
}

export default adminEventInquiry



