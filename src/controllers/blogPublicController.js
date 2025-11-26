
import axios from 'axios'
import { BASE_URL } from '../config.js'

const blogPublicController = {
  listBlog: async () => {
    const res = await axios.get(`${BASE_URL}/api/blogs`, {
      headers: {
        Accept: 'application/json'
      }
    })
    return res.data
  },
 
  getById: async (id) => {
    const res = await axios.get(`${BASE_URL}/api/blogs/${id}`, {
      headers: {
        Accept: 'application/json',
        
      }
    })
    return res.data
  },
 
}

export default blogPublicController
