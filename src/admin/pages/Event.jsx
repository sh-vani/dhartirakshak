// src/pages/admin/Event.js
import React, { useEffect, useState } from 'react'
import DataTable from '../components/DataTable.jsx'
import adminEvents from '../controllers/adminEventController.js'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { toast } from 'react-toastify'
import FileDropzone from '../components/FileDropzone.jsx'
import { BASE_URL } from '../../config.js' // ✅ Import BASE_URL

const Event = () => {
  const { token } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openCreate, setOpenCreate] = useState(false)
  const [openUpdate, setOpenUpdate] = useState(null)
  const [openDescription, setOpenDescription] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [createValues, setCreateValues] = useState({ title: '', description: '', date: '', venue: '', poster: null })
  const [updateValues, setUpdateValues] = useState({ title: '', description: '', date: '', venue: '', poster: null })
  const [posterPreviewUrl, setPosterPreviewUrl] = useState(null)
  const [createPosterPreviewUrl, setCreatePosterPreviewUrl] = useState(null)

  // ✅ Helper to get full poster URL
  const getPosterUrl = (path) => {
    if (!path) return null
    // If already a full URL (e.g., from preview), return as-is
    if (path.startsWith('http')) return path
    // Otherwise, prepend BASE_URL + /storage/
    return `${BASE_URL}/public/${path}`
  }

  const fetchData = async () => {
    setLoading(true); setError('')
    try {
      const res = await adminEvents.list(token)
      const data = res?.data || []

      // ✅ Normalize poster paths to full URLs
      const normalizedData = data.map(event => ({
        ...event,
        poster: event.poster ? getPosterUrl(event.poster) : null
      }))

      setRows(normalizedData)
    } catch (e) {
      setError('Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    return () => {
      if (posterPreviewUrl) URL.revokeObjectURL(posterPreviewUrl)
      if (createPosterPreviewUrl) URL.revokeObjectURL(createPosterPreviewUrl)
    }
  }, [posterPreviewUrl, createPosterPreviewUrl])

  useEffect(() => {
    if (updateValues.poster) {
      if (posterPreviewUrl) URL.revokeObjectURL(posterPreviewUrl)
      setPosterPreviewUrl(URL.createObjectURL(updateValues.poster))
    } else if (posterPreviewUrl) {
      URL.revokeObjectURL(posterPreviewUrl)
      setPosterPreviewUrl(null)
    }
  }, [updateValues.poster])

  useEffect(() => {
    if (createValues.poster) {
      if (createPosterPreviewUrl) URL.revokeObjectURL(createPosterPreviewUrl)
      setCreatePosterPreviewUrl(URL.createObjectURL(createValues.poster))
    } else if (createPosterPreviewUrl) {
      URL.revokeObjectURL(createPosterPreviewUrl)
      setCreatePosterPreviewUrl(null)
    }
  }, [createValues.poster])

  const columns = [
    { key: 'id', title: 'ID' },
    { key: 'title', title: 'Title' },
    { key: 'venue', title: 'Venue' },
    { key: 'date', title: 'Date' },
    { key: 'description', title: 'Description', render: (val, row) => (
      <div className="max-w-xs">
        {val && val.length > 50 ? (
          <div>
            <p className="text-sm text-gray-700 line-clamp-2">{val.substring(0, 50)}...</p>
            <button onClick={() => setOpenDescription(row)} className="text-xs text-blue-600 hover:text-blue-800 underline">Read more</button>
          </div>
        ) : (
          <span className="text-sm text-gray-700">{val || '-'}</span>
        )}
      </div>
    ) },
    { 
      key: 'poster', 
      title: 'Poster', 
      render: (val) => (
        val ? (
          <button 
            onClick={() => setImagePreview(val)} 
            className="px-3 py-1 rounded-full text-xs bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
          >
            Preview
          </button>
        ) : (
          <span className="text-gray-400 text-xs">No image</span>
        )
      ) 
    },
    { key: 'is_active', title: 'Status', render: (val) => (
      <span className={`px-3 py-1 rounded-full text-xs ${val ? 'bg-emerald-600 text-white' : 'bg-rose-500 text-white'}`}>{val ? 'Active' : 'Inactive'}</span>
    ) },
  ]

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return
    try {
      await adminEvents.remove(token, id)
      toast.success('Event deleted')
      fetchData()
    } catch (e) {
      toast.error('Delete failed')
    }
  }

  const handleActivate = async (id) => {
    try {
      await adminEvents.activate(token, id)
      toast.success('Activated')
      fetchData()
    } catch (e) {
      toast.error('Activate failed')
    }
  }

  const handleDeactivate = async (id) => {
    try {
      await adminEvents.deactivate(token, id)
      toast.success('Deactivated')
      fetchData()
    } catch (e) {
      toast.error('Deactivate failed')
    }
  }

  const handleCreateChange = (e) => {
    const { name, value, files } = e.target
    if (files) {
      setCreateValues(v => ({ ...v, [name]: files[0] }))
    } else {
      setCreateValues(v => ({ ...v, [name]: value }))
    }
  }

  const handleOpenUpdate = (row) => {
    if (posterPreviewUrl) {
      URL.revokeObjectURL(posterPreviewUrl)
      setPosterPreviewUrl(null)
    }
    setUpdateValues({
      title: row.title || '',
      description: row.description || '',
      date: row.date || '',
      venue: row.venue || '',
      poster: null
    })
    setOpenUpdate({ id: row.id, currentPoster: row.poster })
  }

  const handleUpdateChange = (e) => {
    const { name, value, files } = e.target
    if (files) {
      setUpdateValues(v => ({ ...v, [name]: files[0] }))
    } else {
      setUpdateValues(v => ({ ...v, [name]: value }))
    }
  }

  const handleUpdateSubmit = async (e) => {
    e.preventDefault()
    if (!updateValues.title) {
      toast.error('Title is required')
      return
    }
    try {
      await adminEvents.update(token, openUpdate.id, updateValues)
      toast.success('Event updated')
      setOpenUpdate(null)
      setUpdateValues({ title: '', description: '', date: '', venue: '', poster: null })
      if (posterPreviewUrl) { URL.revokeObjectURL(posterPreviewUrl); setPosterPreviewUrl(null) }
      fetchData()
    } catch (e) {
      toast.error(e.message || 'Update failed')
    }
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    if (!createValues.title || !createValues.poster) {
      toast.error('Title and Poster are required')
      return
    }
    try {
      await adminEvents.create(token, createValues)
      toast.success('Event created')
      setOpenCreate(false)
      setCreateValues({ title: '', description: '', date: '', venue: '', poster: null })
      if (createPosterPreviewUrl) { URL.revokeObjectURL(createPosterPreviewUrl); setCreatePosterPreviewUrl(null) }
      fetchData()
    } catch (e) {
      toast.error(e.message || 'Create failed')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-dark-green text-xl font-semibold">Events</h2>
        <button onClick={() => setOpenCreate(true)} className="px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm">Create Event</button>
      </div>

      {error && <div className="text-red-700 bg-red-50 border border-red-200 p-3 rounded">{error}</div>}

      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        actions={(row) => (
          <div className="flex items-center gap-2">
            <button onClick={() => handleOpenUpdate(row)} className="px-3 py-1 rounded-full text-xs bg-blue-600 text-white hover:bg-blue-700">Update</button>
            {row.is_active ? (
              <button onClick={() => handleDeactivate(row.id)} className="px-3 py-1 rounded-full text-xs bg-amber-500 text-white hover:bg-amber-600">Deactivate</button>
            ) : (
              <button onClick={() => handleActivate(row.id)} className="px-3 py-1 rounded-full text-xs bg-emerald-600 text-white hover:bg-emerald-700">Activate</button>
            )}
            <button onClick={() => handleDelete(row.id)} className="px-3 py-1 rounded-full text-xs bg-rose-600 text-white hover:bg-rose-700">Delete</button>
          </div>
        )}
      />

      {/* Create Modal */}
      {openCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={() => {
          setOpenCreate(false)
          if (createPosterPreviewUrl) { URL.revokeObjectURL(createPosterPreviewUrl); setCreatePosterPreviewUrl(null) }
        }}>
          <div className="bg-white rounded-2xl p-5 max-w-xl w-[92%]" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-dark-green text-lg font-semibold mb-3">Create Event</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <input className="w-full border border-emerald-200 rounded-lg p-2 text-sm" name="title" placeholder="Event Title" value={createValues.title} onChange={handleCreateChange} required />
              <textarea className="w-full border border-emerald-200 rounded-lg p-2 text-sm" name="description" placeholder="Event description" value={createValues.description} onChange={handleCreateChange} rows={3} />
              <input className="w-full border border-emerald-200 rounded-lg p-2 text-sm" name="date" type="date" value={createValues.date} onChange={handleCreateChange} required />
              <input className="w-full border border-emerald-200 rounded-lg p-2 text-sm" name="venue" placeholder="Event Venue" value={createValues.venue} onChange={handleCreateChange} required />
              
              {createPosterPreviewUrl && (
                <div className="mb-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">Poster Preview</label>
                  <div className="text-center">
                    <img src={createPosterPreviewUrl} alt="Preview" className="h-10 w-full object-cover rounded-M mx-auto border border-gray-200" />
                  </div>
                </div>
              )}
              
              <FileDropzone 
                label={createPosterPreviewUrl ? "Change Poster" : "Poster"} 
                accept="image/*" 
                value={createValues.poster} 
                onChange={(file) => setCreateValues(v => ({ ...v, poster: file }))} 
                required 
                heightClass="h-20" 
              />
              
              <div className="flex items-center justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => {
                    setOpenCreate(false)
                    if (createPosterPreviewUrl) { URL.revokeObjectURL(createPosterPreviewUrl); setCreatePosterPreviewUrl(null) }
                  }} 
                  className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-full bg-emerald-700 text-white">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Modal */}
      {openUpdate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={() => {
          setOpenUpdate(null)
          if (posterPreviewUrl) { URL.revokeObjectURL(posterPreviewUrl); setPosterPreviewUrl(null) }
        }}>
          <div className="bg-white rounded-2xl p-5 max-w-2xl w-[92%] max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-dark-green text-lg font-semibold mb-3">Update Event</h3>
            <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {openUpdate.currentPoster && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Poster</label>
                  <div className="text-center">
                    <img src={openUpdate.currentPoster} alt="Current" className="h-50 rounded-lg mx-auto border border-gray-200" />
                  </div>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Poster</label>
                {posterPreviewUrl && (
                  <div className="mb-2">
                    <img src={posterPreviewUrl} alt="New Preview" className="h-32 w-full object-cover rounded-lg mx-auto border border-gray-200" />
                  </div>
                )}
                <FileDropzone 
                  label={posterPreviewUrl ? "Change Poster" : "Choose Poster"} 
                  accept="image/*" 
                  value={updateValues.poster} 
                  onChange={(file) => setUpdateValues(v => ({ ...v, poster: file }))} 
                  heightClass="h-32" 
                />
              </div>
            </div>
            <form onSubmit={handleUpdateSubmit} className="space-y-3">
              <input className="w-full border border-emerald-200 rounded-lg p-2 text-sm" name="title" placeholder="Event Title" value={updateValues.title} onChange={handleUpdateChange} required />
              <textarea className="w-full border border-emerald-200 rounded-lg p-2 text-sm" name="description" placeholder="Event description" value={updateValues.description} onChange={handleUpdateChange} rows={3} />
              <input className="w-full border border-emerald-200 rounded-lg p-2 text-sm" name="date" type="date" value={updateValues.date} onChange={handleUpdateChange} required />
              <input className="w-full border border-emerald-200 rounded-lg p-2 text-sm" name="venue" placeholder="Event Venue" value={updateValues.venue} onChange={handleUpdateChange} required />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="button" onClick={() => {
                  setOpenUpdate(null)
                  if (posterPreviewUrl) { URL.revokeObjectURL(posterPreviewUrl); setPosterPreviewUrl(null) }
                }} className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-full bg-blue-600 text-white">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Description Modal */}
      {openDescription && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpenDescription(null)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <h3 className="text-dark-green text-lg font-semibold">Event Details</h3>
              <button onClick={() => setOpenDescription(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="space-y-4">
                {openDescription.poster && (
                  <div className="text-center">
                    <img src={openDescription.poster} alt={openDescription.title || 'event'} className="w-full max-w-md h-auto rounded-lg mx-auto" />
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Title</label><p className="text-sm text-gray-900 break-words">{openDescription.title || '-'}</p></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Venue</label><p className="text-sm text-gray-900 break-words">{openDescription.venue || '-'}</p></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label><p className="text-sm text-gray-900">{openDescription.date || '-'}</p></div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <div className="text-sm text-gray-900 whitespace-pre-wrap break-words max-h-60 overflow-y-auto bg-gray-50 p-3 rounded-lg">
                      {openDescription.description || '-'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <span className={`px-2 py-1 rounded-full text-xs ${openDescription.is_active ? 'bg-emerald-600 text-white' : 'bg-rose-500 text-white'}`}>{openDescription.is_active ? 'Active' : 'Inactive'}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 p-5 border-t border-gray-200">
              <button onClick={() => setOpenDescription(null)} className="px-4 py-2 rounded-full bg-emerald-600 text-white hover:bg-emerald-700">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {imagePreview && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setImagePreview(null)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
          
            <div className="flex-1 overflow-y-auto p-4">
              <div className="text-center">
                <img 
                  src={imagePreview} 
                  alt="Event Poster" 
                  className="w-full h-auto rounded-xl max-h-[60vh] object-contain mx-auto" 
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 p-4 border-t border-gray-200">
              <button 
                onClick={() => setImagePreview(null)} 
                className="px-4 py-2 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Event