import axios from 'axios';
import { BASE_URL } from '../../config.js';

const normalizeImagePath = (path) => {
  if (!path) return '';
  if (typeof path !== 'string') return path;
  
  // If already absolute URL (http/https), return as-is
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  // Clean leading slashes
  let cleanPath = path.replace(/^\/+/, '');

  // ✅ BANNER-STYLE: if path is like "banners/xyz.jpg" or "blogs/xyz.jpg"
  // → convert to BASE_URL/blogs/xyz.jpg or BASE_URL/banners/xyz.jpg
  if (cleanPath.startsWith('blogs/') || cleanPath.startsWith('blogs/')) {
    return `${BASE_URL}/public/${cleanPath}`;
  }

  // Legacy support: if starts with 'storage/' (old blogs)
  if (cleanPath.startsWith('storage/')) {
    return `${BASE_URL}/public/${cleanPath}`;
  }

  // If starts with 'public/', strip it
  if (cleanPath.startsWith('public/')) {
    cleanPath = cleanPath.replace(/^public\//, '');
  }

  // Fallback (shouldn't happen now)
  return `${BASE_URL}/storage/${cleanPath}`;
};

const normalizeBlog = (blog = {}) => {
  const imageSource = blog.image || blog.image_url || blog.featured_image || blog.media_url;
  return {
    ...blog,
    image: normalizeImagePath(imageSource)
  };
};

const applyNormalization = (payload) => {
  if (Array.isArray(payload)) {
    return payload.map(normalizeBlog);
  }
  if (Array.isArray(payload?.data)) {
    return {
      ...payload,
      data: payload.data.map(normalizeBlog)
    };
  }
  if (Array.isArray(payload?.data?.data)) {
    return {
      ...payload,
      data: {
        ...payload.data,
        data: payload.data.data.map(normalizeBlog)
      }
    };
  }
  return payload;
};

const ensureFormData = (values) => {
  if (values instanceof FormData) return values;
  const form = new FormData();
  Object.entries(values || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null) form.append(k, v);
  });
  return form;
};

const needsMultipart = (values) => {
  if (values instanceof FormData) return true;
  if (!values) return false;
  return values.image instanceof File;
};

const getHeaders = (token, { json = false } = {}) => {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json'
  };
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
};

const adminBlog = {
  // Get all blogs (admin)
  list: async (token) => {
    const res = await axios.get(`${BASE_URL}/api/admin/blogs`, {
      headers: getHeaders(token)
    });
    return applyNormalization(res.data);
  },

  // Get all blog categories (admin)
  listCategories: async (token) => {
    const res = await axios.get(`${BASE_URL}/api/admin/blog-categories`, {
      headers: getHeaders(token)
    });
    return res.data;
  },

  // Create new blog
  create: async (token, values) => {
    const isMultipart = needsMultipart(values);
    const payload = isMultipart ? ensureFormData(values) : values;
    const res = await axios.post(`${BASE_URL}/api/admin/blogs`, payload, {
      headers: getHeaders(token, { json: !isMultipart })
    });
    return res.data;
  },

  // Update existing blog
  update: async (token, id, values) => {
    const form = ensureFormData(values || {});
    if (!form.has('_method')) {
      form.append('_method', 'PUT');
    }
    const res = await axios.post(`${BASE_URL}/api/admin/blogs/${id}`, form, {
      headers: getHeaders(token)
    });
    return res.data;
  },

  // Approve blog
  approve: async (token, id) => {
    const res = await axios.post(`${BASE_URL}/api/admin/blogs/${id}/approve`, {}, {
      headers: getHeaders(token)
    });
    return res.data;
  },

  // Reject blog
  reject: async (token, id) => {
    const res = await axios.post(`${BASE_URL}/api/admin/blogs/${id}/reject`, {}, {
      headers: getHeaders(token)
    });
    return res.data;
  },

  // Delete blog
  remove: async (token, id) => {
    const res = await axios.delete(`${BASE_URL}/api/admin/blogs/${id}`, {
      headers: getHeaders(token)
    });
    return res.data;
  }
};

export default adminBlog;