import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext.jsx'
import adminEventInquiry from '../controllers/adminEventInquiryController.js'
import DataTable from '../components/DataTable.jsx'
import { toast } from 'react-toastify'

const EventInquiries = () => {
  const { token } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [openInquiry, setOpenInquiry] = useState(null)

  const fetchInquiries = async () => {
    setLoading(true); setError('')
    try {
      const res = await adminEventInquiry.list(token)
      setRows(res?.data || res || [])
    } catch (e) {
      toast.error('Failed to load inquiries')
      setError('Could not fetch inquiries')
    }
    setLoading(false)
  }

  useEffect(() => { fetchInquiries() }, [])

  const handleDelete = async (row) => {
    const id = row.id || row._id
    try {
      await adminEventInquiry.remove(token, id)
      toast.success('Inquiry deleted')
      fetchInquiries()
    } catch {
      toast.error('Delete failed')
    }
  }

  const columns = useMemo(() => ([
    { key: 'id', title: 'ID' },
    { key: 'name', title: 'Name' },
    { key: 'email', title: 'Email' },
    { key: 'phone', title: 'Phone' },
    { key: 'message', title: 'Message', render: (val) => (
      <span className="truncate max-w-xs">{val}</span>
    ) },
    { key: 'created_at', title: 'Submitted At', render: (val) => val ? new Date(val).toLocaleString() : '-' },
  ]), [])

  return (
    <div className="space-y-4">
      <h2 className="text-dark-green text-xl font-semibold">Event Inquiries</h2>

      {error && <div className="text-red-700 bg-red-50 border border-red-200 p-3 rounded">{error}</div>}

      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        actions={(row) => (
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 rounded-full text-xs bg-blue-600 text-white" onClick={() => setOpenInquiry(row)}>View</button>
            <button className="px-3 py-1 rounded-full text-xs bg-rose-600 text-white" onClick={() => handleDelete(row)}>Delete</button>
          </div>
        )}
      />

      {openInquiry && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={() => setOpenInquiry(null)}>
          <div className="bg-white rounded-2xl p-5 max-w-lg w-[92%]" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-dark-green text-lg font-semibold mb-3">Inquiry Details</h3>
            <div className="space-y-2 text-sm text-gray-700">
              <p><strong>Name:</strong> {openInquiry.name}</p>
              <p><strong>Email:</strong> {openInquiry.email}</p>
              <p><strong>Phone:</strong> {openInquiry.phone}</p>
              <p><strong>Message:</strong> {openInquiry.message}</p>
              <p><strong>Submitted At:</strong> {new Date(openInquiry.created_at).toLocaleString()}</p>
            </div>
            <div className="text-right mt-4">
              <button onClick={() => setOpenInquiry(null)} className="px-4 py-2 rounded-full bg-emerald-600 text-white">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EventInquiries
