// src/controllers/adminDirectorySubcategoryController.js
import axios from 'axios';
import { BASE_URL } from '../../config.js';

const adminDirectorySubcategory = {
  list: async (token) => {
    const res = await axios.get(`${BASE_URL}/api/admin/directory-subcategories`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },



 
    listCategories: async (token) => {
    const res = await axios.get(`${BASE_URL}/api/admin/directory-categories`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },




  create: async (token, values) => {
    const res = await axios.post(`${BASE_URL}/api/admin/directory-subcategories`, values, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },

  remove: async (token, id) => {
    const res = await axios.delete(`${BASE_URL}/api/admin/directory-subcategories/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },

  update: async (token, id, values) => {
    const res = await axios.put(`${BASE_URL}/api/admin/directory-subcategories/${id}`, values, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  },

  toggleStatus: async (token, id) => {
    const res = await axios.patch(`${BASE_URL}/api/admin/directory-subcategories/${id}/toggle-status`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  }
};

export default adminDirectorySubcategory;