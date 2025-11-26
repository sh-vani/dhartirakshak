// src/controllers/eventsPublicController.js

import axios from 'axios'
import { BASE_URL } from '../config.js'

const eventsPublicController = {
  // ✅ Public: List all events
  list: async () => {
    const res = await axios.get(`${BASE_URL}/api/events`, {
      headers: {
        Accept: 'application/json'
      }
    })
    return res.data
  },

  // ✅ Public: Get single event by ID
  getById: async (id) => {
    const res = await axios.get(`${BASE_URL}/api/events/${id}`, {
      headers: {
        Accept: 'application/json'
      }
    })
    return res.data
  }
}

export default eventsPublicController