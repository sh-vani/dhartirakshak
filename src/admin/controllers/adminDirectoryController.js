// src/controllers/adminDirectoryController.js
import axios from 'axios';
import { BASE_URL } from '../../config.js';

const adminDirectory = {
  list: async (token) => {
    const res = await axios.get(`${BASE_URL}/api/admin/directories`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },

  // For dropdowns
  listCategories: async (token) => {
    const res = await axios.get(`${BASE_URL}/api/admin/directory-categories`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },

  listSubcategories: async (token) => {
    const res = await axios.get(`${BASE_URL}/api/admin/directory-subcategories`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },

  create: async (token, values) => {
    const res = await axios.post(`${BASE_URL}/api/admin/directories`, values, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },

  remove: async (token, id) => {
    const res = await axios.delete(`${BASE_URL}/api/admin/directories/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },

  update: async (token, id, values) => {
    const res = await axios.put(`${BASE_URL}/api/admin/directories/${id}`, values, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },

  toggleStatus: async (token, id) => {
    const res = await axios.patch(`${BASE_URL}/api/admin/directories/${id}/toggle-status`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  }
};

export default adminDirectory;