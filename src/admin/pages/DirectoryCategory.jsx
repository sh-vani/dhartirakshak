// src/pages/DirectoryCategory.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import adminDirectoryCategory from '../controllers/adminDirectoryCategoryController.js';
import DataTable from '../components/DataTable.jsx';
import { toast } from 'react-toastify';

const DirectoryCategory = () => {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [openCreate, setOpenCreate] = useState(false);
  const [createValues, setCreateValues] = useState({ name: '', is_active: true });

  const [openEdit, setOpenEdit] = useState(false);
  const [editValues, setEditValues] = useState({ id: null, name: '', is_active: true });

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminDirectoryCategory.list(token);
      setRows(res.data || []);
    } catch (e) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await adminDirectoryCategory.remove(token, id);
      toast.success('Category deleted');
      fetchData();
    } catch (e) {
      toast.error('Delete failed');
    }
  };

  // ✅ Only send is_active for toggle (no name needed)
  const handleToggleStatus = async (row) => {
    try {
      await adminDirectoryCategory.toggleStatus(token, row.id, {
        is_active: !row.is_active
      });
      toast.success(`Category ${!row.is_active ? 'activated' : 'deactivated'}`);
      fetchData();
    } catch (e) {
      toast.error('Status update failed');
    }
  };

  const handleCreateChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCreateValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createValues.name.trim()) {
      toast.error('Name is required');
      return;
    }
    try {
      await adminDirectoryCategory.create(token, createValues);
      toast.success('Category created');
      setOpenCreate(false);
      setCreateValues({ name: '', is_active: true });
      fetchData();
    } catch (e) {
      toast.error('Create failed');
    }
  };

  const handleEditOpen = (row) => {
    setEditValues({
      id: row.id,
      name: row.name,
      is_active: !!row.is_active
    });
    setOpenEdit(true);
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editValues.name.trim()) {
      toast.error('Name is required');
      return;
    }
    try {
      await adminDirectoryCategory.update(token, editValues.id, {
        name: editValues.name,
        is_active: editValues.is_active
      });
      toast.success('Category updated');
      setOpenEdit(false);
      fetchData();
    } catch (e) {
      toast.error('Update failed');
    }
  };

  const columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: 'Name' },
    // ⚠️ slug हटा दिया गया — क्योंकि आपने कहा था: "slug nhi chiya"
    {
      key: 'is_active',
      title: 'Status',
      render: (val, row) => (
        <span
          onClick={() => handleToggleStatus(row)}
          className={`px-3 py-1 rounded-full text-xs cursor-pointer ${
            val
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-rose-500 text-white hover:bg-rose-600'
          }`}
        >
          {val ? 'Active' : 'Inactive'}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-dark-green text-xl font-semibold">Directory Categories</h2>
        <button
          onClick={() => setOpenCreate(true)}
          className="px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm"
        >
          Create Category
        </button>
      </div>

      {error && (
        <div className="text-red-700 bg-red-50 border border-red-200 p-3 rounded">
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        actions={(row) => (
          <div className="flex gap-2">
            <button
              onClick={() => handleEditOpen(row)}
              className="px-3 py-1 rounded-full text-xs bg-emerald-600 text-white hover:bg-emerald-700"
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

      {/* Create Modal */}
      {openCreate && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setOpenCreate(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className="text-dark-green text-lg font-semibold">
                Create Category
              </h3>
              <button
                onClick={() => setOpenCreate(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              <input
                type="text"
                name="name"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Category Name *"
                value={createValues.name}
                onChange={handleCreateChange}
                required
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={createValues.is_active}
                  onChange={handleCreateChange}
                />
                Active
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpenCreate(false)}
                  className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-emerald-700 text-white hover:bg-emerald-800"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {openEdit && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setOpenEdit(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className="text-dark-green text-lg font-semibold">
                Update Category
              </h3>
              <button
                onClick={() => setOpenEdit(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              <input
                type="text"
                name="name"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Category Name *"
                value={editValues.name}
                onChange={handleEditChange}
                required
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={editValues.is_active}
                  onChange={handleEditChange}
                />
                Active
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpenEdit(false)}
                  className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-emerald-700 text-white hover:bg-emerald-800"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DirectoryCategory;