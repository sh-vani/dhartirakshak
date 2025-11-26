// src/pages/Directory.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import adminDirectory from '../controllers/adminDirectoryController.js';
import DataTable from '../components/DataTable.jsx';
import { toast } from 'react-toastify';

const Directory = () => {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [openCreate, setOpenCreate] = useState(false);
  const [createValues, setCreateValues] = useState({
    directory_subcategory_id: '',
    name: '',
    designation: '',
    email: '',
    landline: '',
    mobile: '',
    address: '',
    is_active: true
  });

  const [openEdit, setOpenEdit] = useState(false);
  const [editValues, setEditValues] = useState({
    id: null,
    directory_subcategory_id: '',
    name: '',
    designation: '',
    email: '',
    landline: '',
    mobile: '',
    address: '',
    is_active: true
  });

  // For dropdowns
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState([]);

  // Fetch all categories (for filtering subcategories)
  const fetchCategories = async () => {
    try {
      const res = await adminDirectory.listCategories(token);
      setCategories(res.data || []);
    } catch (e) {
      toast.error('Failed to load categories');
    }
  };

  // Fetch all subcategories
  const fetchSubcategories = async () => {
    try {
      const res = await adminDirectory.listSubcategories(token);
      setSubcategories(res.data || []);
      setFilteredSubcategories(res.data || []);
    } catch (e) {
      toast.error('Failed to load subcategories');
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminDirectory.list(token);
      setRows(res.data || []);
    } catch (e) {
      toast.error('Failed to load directory entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchSubcategories();
    fetchData();
  }, []);

  // Filter subcategories when category changes (in create/edit)
  const handleCategoryChange = (e, isCreate = true) => {
    const categoryId = e.target.value;
    const filtered = subcategories.filter(sub => sub.directory_category_id == categoryId);
    setFilteredSubcategories(filtered);
    if (isCreate) {
      setCreateValues(prev => ({ ...prev, directory_subcategory_id: '', directory_category_id: categoryId }));
    } else {
      setEditValues(prev => ({ ...prev, directory_subcategory_id: '', directory_category_id: categoryId }));
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this directory entry?')) return;
    try {
      await adminDirectory.remove(token, id);
      toast.success('Directory entry deleted');
      fetchData();
    } catch (e) {
      toast.error('Delete failed');
    }
  };

  const handleToggleStatus = async (row) => {
    try {
      await adminDirectory.toggleStatus(token, row.id);
      toast.success(`Entry ${!row.is_active ? 'activated' : 'deactivated'}`);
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
    if (!createValues.name.trim() || !createValues.directory_subcategory_id) {
      toast.error('Subcategory and Name are required');
      return;
    }
    try {
      await adminDirectory.create(token, createValues);
      toast.success('Directory entry created');
      setOpenCreate(false);
      setCreateValues({
        directory_subcategory_id: '',
        name: '',
        designation: '',
        email: '',
        landline: '',
        mobile: '',
        address: '',
        is_active: true
      });
      fetchData();
    } catch (e) {
      toast.error('Create failed');
    }
  };

  const handleEditOpen = (row) => {
    setEditValues({
      id: row.id,
      directory_subcategory_id: row.directory_subcategory_id,
      name: row.name,
      designation: row.designation || '',
      email: row.email || '',
      landline: row.landline || '',
      mobile: row.mobile || '',
      address: row.address || '',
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
    if (!editValues.name.trim() || !editValues.directory_subcategory_id) {
      toast.error('Subcategory and Name are required');
      return;
    }
    try {
      await adminDirectory.update(token, editValues.id, {
        directory_subcategory_id: editValues.directory_subcategory_id,
        name: editValues.name,
        designation: editValues.designation,
        email: editValues.email,
        landline: editValues.landline,
        mobile: editValues.mobile,
        address: editValues.address,
        is_active: editValues.is_active
      });
      toast.success('Directory entry updated');
      setOpenEdit(false);
      fetchData();
    } catch (e) {
      toast.error('Update failed');
    }
  };

  const getSubcategoryName = (subId) => {
    const sub = subcategories.find(s => s.id == subId);
    return sub ? sub.name : '—';
  };

  const columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: 'Name' },
    { key: 'designation', title: 'Designation' },
    { 
      key: 'directory_subcategory_id', 
      title: 'Subcategory',
      render: (val) => <span>{getSubcategoryName(val)}</span>
    },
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
        <h2 className="text-dark-green text-xl font-semibold">Directory Entries</h2>
        <button
          onClick={() => setOpenCreate(true)}
          className="px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm"
        >
          Create Entry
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
                Create Directory Entry
              </h3>
              <button
                onClick={() => setOpenCreate(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              <select
                onChange={(e) => handleCategoryChange(e, true)}
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                value={createValues.directory_category_id || ''}
              >
                <option value="">Select Category *</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              <select
                name="directory_subcategory_id"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                value={createValues.directory_subcategory_id}
                onChange={handleCreateChange}
                required
              >
                <option value="">Select Subcategory *</option>
                {filteredSubcategories.map(sub => (
                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                ))}
              </select>

              <input
                type="text"
                name="name"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Name *"
                value={createValues.name}
                onChange={handleCreateChange}
                required
              />
              <input
                type="text"
                name="designation"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Designation"
                value={createValues.designation}
                onChange={handleCreateChange}
              />
              <input
                type="email"
                name="email"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Email"
                value={createValues.email}
                onChange={handleCreateChange}
              />
              <input
                type="text"
                name="landline"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Landline"
                value={createValues.landline}
                onChange={handleCreateChange}
              />
              <input
                type="text"
                name="mobile"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Mobile"
                value={createValues.mobile}
                onChange={handleCreateChange}
              />
              <textarea
                name="address"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Address"
                value={createValues.address}
                onChange={handleCreateChange}
                rows="3"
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
                Update Directory Entry
              </h3>
              <button
                onClick={() => setOpenEdit(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              <select
                onChange={(e) => handleCategoryChange(e, false)}
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                value={editValues.directory_category_id || ''}
              >
                <option value="">Select Category *</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              <select
                name="directory_subcategory_id"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                value={editValues.directory_subcategory_id}
                onChange={handleEditChange}
                required
              >
                <option value="">Select Subcategory *</option>
                {filteredSubcategories.map(sub => (
                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                ))}
              </select>

              <input
                type="text"
                name="name"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Name *"
                value={editValues.name}
                onChange={handleEditChange}
                required
              />
              <input
                type="text"
                name="designation"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Designation"
                value={editValues.designation}
                onChange={handleEditChange}
              />
              <input
                type="email"
                name="email"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Email"
                value={editValues.email}
                onChange={handleEditChange}
              />
              <input
                type="text"
                name="landline"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Landline"
                value={editValues.landline}
                onChange={handleEditChange}
              />
              <input
                type="text"
                name="mobile"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Mobile"
                value={editValues.mobile}
                onChange={handleEditChange}
              />
              <textarea
                name="address"
                className="w-full border border-emerald-200 rounded-lg p-2 text-sm"
                placeholder="Address"
                value={editValues.address}
                onChange={handleEditChange}
                rows="3"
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

export default Directory;