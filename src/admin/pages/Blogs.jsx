import React, { useEffect, useState } from 'react';
import DataTable from '../components/DataTable.jsx';
import adminBlog from '../controllers/adminBlogController.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { BASE_URL } from '../../config.js';
import { toast } from 'react-toastify';

const Blogs = () => {
  const { token, user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewSrc, setPreviewSrc] = useState(null);
  const [viewBlog, setViewBlog] = useState(null);

  // Modals
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);

  // Categories
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  // Form states
  const initialFormState = {
    title: '',
    content: '',
    blog_category_id: '',
    is_published: 'false',
    excerpt: '',
    image: null,
    imagePreview: '',
    imageAlt: '' // Added for SEO
  };

  const [createValues, setCreateValues] = useState(initialFormState);
  const [editValues, setEditValues] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);

  // Build full image URL (handles stored paths from backend)
  const buildImageUrl = (img) => {
    if (!img) return '';
    if (typeof img !== 'string') return img; // already a blob/url or File/Blob
    const low = img.toLowerCase();

    // Already absolute or data/blob URL
    if (low.startsWith('http') || low.startsWith('data:') || low.startsWith('blob:')) {
      return img;
    }

    // If starts with slash, treat as root-relative on backend host
    if (low.startsWith('/')) {
      return `${BASE_URL}${img}`; // e.g. /blogs/xyz.jpg or /storage/xyz.jpg
    }

    // If path indicates public/blogs, return BASE_URL/blogs/...
    if (low.startsWith('blogs/')) {
      return `${BASE_URL}/public/${img}`;
    }

    // If path indicates storage/ (storage/app/public), return BASE_URL/storage/...
    if (low.startsWith('storage/')) {
      return `${BASE_URL}/${img}`;
    }

    // Default: assume it's a public path under BASE_URL
    return `${BASE_URL}/public/${img}`;
  };

  // === FETCH DATA ===
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminBlog.list(token);
      let data = [];
      if (Array.isArray(res?.data?.data)) {
        data = res.data.data;
      } else if (Array.isArray(res?.data)) {
        data = res.data;
      } else if (Array.isArray(res)) {
        data = res;
      }
      setRows(data);
    } catch (e) {
      setError('Failed to load blogs');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    setCategoriesLoading(true);
    try {
      const res = await adminBlog.listCategories(token);
      console.log('Category API response:', res);

      let cats = [];
      // Controller already returns res.data; support a few shapes
      if (Array.isArray(res)) {
        cats = res;
      } else if (Array.isArray(res.data)) {
        cats = res.data;
      } else if (Array.isArray(res.categories)) {
        cats = res.categories;
      } else if (Array.isArray(res?.data?.data)) {
        cats = res.data.data;
      }

      // Filter out any non-category objects and ensure each has id and name
      cats = cats.filter(cat => cat && cat.id && cat.name);

      setCategories(cats);
      console.log('Processed categories:', cats);
    } catch (e) {
      console.error('Failed to load categories', e);
      toast.error('Failed to load categories');
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchCategories();
  }, []);

  // === COLUMNS ===
  const columns = [
    { key: 'id', title: 'ID' },
    { key: 'title', title: 'Title' },
    {
      key: 'status',
      title: 'Status',
      render: (val) => (
        <span className={`px-3 py-1 rounded-full text-xs ${
          val === 'approved' ? 'bg-emerald-600 text-white' : 
          val === 'rejected' ? 'bg-rose-600 text-white' : 
          'bg-amber-500 text-white'
        }`}>
          {val.charAt(0).toUpperCase() + val.slice(1)}
        </span>
      )
    },
    { key: 'author', title: 'Author', render: (val, row) => row.author?.name || 'Admin' },
    { key: 'category', title: 'Category', render: (val, row) => row.category?.name || 'N/A' },
    {
      key: 'image',
      title: 'Image',
      render: (val, row) => {
        const src = row.image_url || val;
        return src ? (
          <button onClick={() => setPreviewSrc(buildImageUrl(src))} className="px-3 py-1 rounded-full text-xs bg-emerald-100 text-emerald-900 hover:bg-emerald-200">
            Preview
          </button>
        ) : '—';
      }
    },
    { key: 'created_at', title: 'Created' },
  ];

  // === ACTIONS ===
  const handleApprove = async (id) => {
    if (!confirm('Approve this blog?')) return;
    try {
      await adminBlog.approve(token, id);
      toast.success('Blog approved');
      fetchData();
    } catch (e) {
      toast.error('Approve failed');
    }
  };

  const handleReject = async (id) => {
    if (!confirm('Reject this blog?')) return;
    try {
      await adminBlog.reject(token, id);
      toast.success('Blog rejected');
      fetchData();
    } catch (e) {
      toast.error('Reject failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this blog?')) return;
    try {
      await adminBlog.remove(token, id);
      toast.success('Blog deleted');
      fetchData();
    } catch (e) {
      toast.error('Delete failed');
    }
  };

  const handleEditOpen = (row) => {
    const formData = {
      title: row.title || '',
      content: row.content || '',
      blog_category_id: (row.blog_category_id || row.category?.id || '').toString(),
      is_published: row.is_published ? 'true' : 'false',
      excerpt: row.excerpt || '',
      image: row.image || null,
      imagePreview: row.image_url || (row.image ? buildImageUrl(row.image) : ''),
      imageAlt: row.image_alt || '' // Added for SEO
    };
    setEditValues(formData);
    setEditingId(row.id);
    setOpenEdit(true);
  };

  // === FORM HANDLERS ===
  const handleCreateChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      const file = files?.[0];
      setCreateValues(prev => ({
        ...prev,
        image: file,
        imagePreview: file ? URL.createObjectURL(file) : ''
      }));
    } else {
      setCreateValues(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleEditChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      const file = files?.[0];
      setEditValues(prev => ({
        ...prev,
        image: file,
        imagePreview: file ? URL.createObjectURL(file) : prev.imagePreview
      }));
    } else {
      setEditValues(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (isEdit = false, e) => {
    e.preventDefault();
    const values = isEdit ? editValues : createValues;

    if (!values.title.trim() || !values.content.trim()) {
      toast.error('Title and Content are required');
      return;
    }

    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('content', values.content);
    if (values.blog_category_id) formData.append('blog_category_id', values.blog_category_id);
    // send as 0/1 like typical Laravel booleans
    formData.append('is_published', values.is_published === 'true' || values.is_published === true ? 1 : 0);
    if (values.excerpt) formData.append('excerpt', values.excerpt);
    if (values.image instanceof File) {
      formData.append('image', values.image);
    }
    // optional: associate current admin user if backend validates user_id
    if (user?.id) {
      formData.append('user_id', user.id);
    }
    // Add image alt text for SEO
    if (values.imageAlt) formData.append('image_alt', values.imageAlt);

    try {
      if (isEdit) {
        await adminBlog.update(token, editingId, formData);
        toast.success('Blog updated');
        setOpenEdit(false);
      } else {
        await adminBlog.create(token, formData);
        toast.success('Blog created');
        setOpenCreate(false);
        setCreateValues(initialFormState);
      }
      fetchData();
    } catch (err) {
      console.error(err);
      const apiMessage =
        err?.response?.data?.message ||
        (err?.response?.data?.errors && Object.values(err.response.data.errors)[0]?.[0]) ||
        err?.message ||
        (isEdit ? 'Update failed' : 'Create failed');
      toast.error(apiMessage);
    }
  };

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      if (createValues.imagePreview) URL.revokeObjectURL(createValues.imagePreview);
      if (editValues.imagePreview && editValues.imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(editValues.imagePreview);
      }
    };
  }, [createValues.imagePreview, editValues.imagePreview]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-dark-green text-xl font-semibold">Blogs</h2>
        <button 
          onClick={() => setOpenCreate(true)} 
          className="px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm"
        >
          Create Blog
        </button>
      </div>

      {error && <div className="text-red-700 bg-red-50 border border-red-200 p-3 rounded">{error}</div>}

      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        actions={(row) => (
          <div className="flex items-center gap-2">
            {row.status === 'pending' && (
              <>
                <button 
                  onClick={() => handleApprove(row.id)} 
                  className="px-3 py-1 rounded-full text-xs bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Approve
                </button>
                <button 
                  onClick={() => handleReject(row.id)} 
                  className="px-3 py-1 rounded-full text-xs bg-rose-600 text-white hover:bg-rose-700"
                >
                  Reject
                </button>
              </>
            )}
            <button 
              onClick={() => setViewBlog(row)} 
              className="px-3 py-1 rounded-full text-xs bg-blue-600 text-white hover:bg-blue-700"
            >
              View
            </button>
            <button 
              onClick={() => handleEditOpen(row)} 
              className="px-3 py-1 rounded-full text-xs bg-amber-500 text-white hover:bg-amber-600"
            >
              Edit
            </button>
            <button 
              onClick={() => handleDelete(row.id)} 
              className="px-3 py-1 rounded-full text-xs bg-rose-600 text-white hover:bg-rose-700"
            >
              Delete
            </button>
          </div>
        )}
      />

      {/* Image Preview Modal */}
      {previewSrc && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setPreviewSrc(null)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-dark-green text-lg font-semibold">Image Preview</h3>
              <button 
                onClick={() => setPreviewSrc(null)} 
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="text-center">
                <img 
                  src={previewSrc} 
                  alt="Blog preview" 
                  className="w-full h-auto rounded-xl max-h-[60vh] object-contain mx-auto" 
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 p-4 border-t border-gray-200">
              <button 
                onClick={() => setPreviewSrc(null)} 
                className="px-4 py-2 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE Modal */}
      {openCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpenCreate(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <h3 className="text-dark-green text-lg font-semibold">Create Blog</h3>
              <button 
                onClick={() => setOpenCreate(false)} 
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blog Title *</label>
                  <input 
                    className="w-full border border-emerald-200 rounded-lg p-2 text-sm" 
                    name="title" 
                    placeholder="Enter blog title" 
                    value={createValues.title} 
                    onChange={handleCreateChange} 
                    required 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
                  <textarea 
                    className="w-full border border-emerald-200 rounded-lg p-2 text-sm" 
                    name="content" 
                    placeholder="Write your blog content here" 
                    value={createValues.content} 
                    onChange={handleCreateChange} 
                    rows={4}
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  {categoriesLoading ? (
                    <div className="text-sm text-gray-500">Loading categories...</div>
                  ) : (
                    <select 
                      className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                      name="blog_category_id"
                      value={createValues.blog_category_id}
                      onChange={handleCreateChange}
                    >
                      <option value="">Select a category</option>
                      {categories.length > 0 ? (
                        categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))
                      ) : (
                        <option value="" disabled>No categories available</option>
                      )}
                    </select>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
                  <input 
                    className="w-full border border-emerald-200 rounded-lg p-2 text-sm" 
                    name="excerpt" 
                    placeholder="Brief summary of your blog" 
                    value={createValues.excerpt} 
                    onChange={handleCreateChange} 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Featured Image</label>
                  <div className="space-y-2">
                    <input 
                      type="file"
                      name="image"
                      accept="image/*"
                      className="w-full text-sm border border-emerald-200 rounded-lg p-2"
                      onChange={handleCreateChange}
                    />
                    {createValues.imagePreview && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500 mb-1">Image Preview:</p>
                        <div className="relative">
                          <img 
                            src={createValues.imagePreview} 
                            alt="Blog featured image preview" 
                            className="w-32 h-32 object-cover rounded-lg" 
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Image Alt Text (for SEO)</label>
                    <input 
                      className="w-full border border-emerald-200 rounded-lg p-2 text-sm" 
                      name="imageAlt" 
                      placeholder="Describe the image for accessibility and SEO" 
                      value={createValues.imageAlt} 
                      onChange={handleCreateChange} 
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Publish Status</label>
                  <select 
                    className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                    name="is_published"
                    value={createValues.is_published}
                    onChange={handleCreateChange}
                  >
                    <option value="true">Published</option>
                    <option value="false">Draft</option>
                  </select>
                </div>
              </form>
            </div>
            <div className="flex items-center justify-end gap-2 p-5 border-t border-gray-200">
              <button 
                type="button" 
                onClick={() => setOpenCreate(false)} 
                className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 hover:bg-emerald-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={(e) => handleSubmit(false, e)}
                className="px-4 py-2 rounded-full bg-emerald-700 text-white hover:bg-emerald-800 transition-colors"
              >
                Create Blog
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT Modal */}
      {openEdit && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpenEdit(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <h3 className="text-dark-green text-lg font-semibold">Edit Blog</h3>
              <button 
                onClick={() => setOpenEdit(false)} 
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blog Title *</label>
                  <input 
                    className="w-full border border-emerald-200 rounded-lg p-2 text-sm" 
                    name="title" 
                    placeholder="Enter blog title" 
                    value={editValues.title} 
                    onChange={handleEditChange} 
                    required 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
                  <textarea 
                    className="w-full border border-emerald-200 rounded-lg p-2 text-sm" 
                    name="content" 
                    placeholder="Write your blog content here" 
                    value={editValues.content} 
                    onChange={handleEditChange} 
                    rows={4}
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  {categoriesLoading ? (
                    <div className="text-sm text-gray-500">Loading categories...</div>
                  ) : (
                    <select 
                      className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                      name="blog_category_id"
                      value={editValues.blog_category_id}
                      onChange={handleEditChange}
                    >
                      <option value="">Select a category</option>
                      {categories.length > 0 ? (
                        categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))
                      ) : (
                        <option value="" disabled>No categories available</option>
                      )}
                    </select>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
                  <input 
                    className="w-full border border-emerald-200 rounded-lg p-2 text-sm" 
                    name="excerpt" 
                    placeholder="Brief summary of your blog" 
                    value={editValues.excerpt} 
                    onChange={handleEditChange} 
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Featured Image</label>
                  <div className="space-y-2">
                    <input 
                      type="file"
                      name="image"
                      accept="image/*"
                      className="w-full text-sm border border-emerald-200 rounded-lg p-2"
                      onChange={handleEditChange}
                    />
                    {(editValues.imagePreview || editValues.image) && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500 mb-1">Current Image:</p>
                        <div className="relative">
                          <img 
                            src={editValues.imagePreview || buildImageUrl(editValues.image)} 
                            alt="Blog featured image preview" 
                            className="w-32 h-32 object-cover rounded-lg" 
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="mt-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Image Alt Text (for SEO)</label>
                    <input 
                      className="w-full border border-emerald-200 rounded-lg p-2 text-sm" 
                      name="imageAlt" 
                      placeholder="Describe the image for accessibility and SEO" 
                      value={editValues.imageAlt} 
                      onChange={handleEditChange} 
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Publish Status</label>
                  <select 
                    className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                    name="is_published"
                    value={editValues.is_published}
                    onChange={handleEditChange}
                  >
                    <option value="true">Published</option>
                    <option value="false">Draft</option>
                  </select>
                </div>
              </form>
            </div>
            <div className="flex items-center justify-end gap-2 p-5 border-t border-gray-200">
              <button 
                type="button" 
                onClick={() => setOpenEdit(false)} 
                className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 hover:bg-emerald-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={(e) => handleSubmit(true, e)}
                className="px-4 py-2 rounded-full bg-emerald-700 text-white hover:bg-emerald-800 transition-colors"
              >
                Update Blog
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW Modal */}
      {viewBlog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setViewBlog(null)}>
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <h3 className="text-dark-green text-lg font-semibold">Blog Details</h3>
              <button 
                onClick={() => setViewBlog(null)} 
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm text-gray-700">
                    {/* Banner-style featured image (shows on top) */}
                    {((viewBlog.image_url) || (viewBlog.image)) && (
                      <div className="mb-4">
                        <img
                          src={viewBlog.image_url || buildImageUrl(viewBlog.image)}
                          alt={viewBlog.image_alt || viewBlog.title}
                          className="w-full h-48 md:h-64 object-cover rounded-xl border border-gray-200"
                        />
                      </div>
                    )}

                    <div>
                      <p className="text-xs uppercase text-gray-500 mb-1">Title</p>
                      <p className="text-base text-dark-green font-semibold">{viewBlog.title}</p>
                    </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs uppercase text-gray-500 mb-1">Status</p>
                  <p className="font-medium capitalize">{viewBlog.status}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-gray-500 mb-1">Category</p>
                  <p className="font-medium">{viewBlog.category?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-gray-500 mb-1">Author</p>
                  <p className="font-medium">{viewBlog.author?.name || 'Admin'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-gray-500 mb-1">Published</p>
                  <p className="font-medium">{viewBlog.is_published ? 'Yes' : 'No'}</p>
                </div>
              </div>
              {/* Image already shown as banner above */}
              {viewBlog.excerpt && (
                <div>
                  <p className="text-xs uppercase text-gray-500 mb-1">Excerpt</p>
                  <p className="whitespace-pre-wrap">{viewBlog.excerpt}</p>
                </div>
              )}
              <div>
                <p className="text-xs uppercase text-gray-500 mb-1">Content</p>
                <div className="prose prose-sm max-w-none whitespace-pre-wrap">{viewBlog.content}</div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 p-5 border-t border-gray-200">
              <button 
                onClick={() => setViewBlog(null)} 
                className="px-4 py-2 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blogs;