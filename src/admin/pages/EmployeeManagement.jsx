

// import React, { useEffect, useState, useRef } from 'react'
// import DataTable from '../components/DataTable.jsx'
// import adminEmployee from '../controllers/employeeManagementController.js'
// import { useAuth } from '../../contexts/AuthContext.jsx'
// import { toast } from 'react-toastify'
// import FileDropzone from '../components/FileDropzone.jsx'
// import IDCardPreview from '../components/IDCardPreview.jsx'

// const Employees = () => {
//   const { token } = useAuth()
//   const [rows, setRows] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState('')
//   const [previewSrc, setPreviewSrc] = useState(null)

//   const [openCreate, setOpenCreate] = useState(false)
//   const [openUpdate, setOpenUpdate] = useState(null)
//   const [openIdCardPreview, setOpenIdCardPreview] = useState(null)

//   const [searchQuery, setSearchQuery] = useState('')
//   const searchDebounceRef = useRef(null)

//   const [createValues, setCreateValues] = useState({
//     name: '',
//     designation: '',
//     email: '',
//     phone: '',
//     department: '',
//     status: 'active',
//     password: '',
//     photo: null
//   })

//   const [updateValues, setUpdateValues] = useState({
//     name: '',
//     designation: '',
//     email: '',
//     phone: '',
//     department: '',
//     status: 'active',
//     password: '',
//     photo: null,
//     code: ''
//   })

//   const cardRef = useRef()

//   const fetchData = async (query = '') => {
//     setLoading(true)
//     setError('')
//     try {
//       const res = await adminEmployee.list(token, query)
//       const data = res?.data?.data ? res.data.data : (res?.data || res)
//       setRows(Array.isArray(data) ? data : (data.data || []))
//     } catch (e) {
//       setError('Failed to load employees')
//       toast.error('Failed to load employees')
//     } finally {
//       setLoading(false)
//     }
//   }

//   useEffect(() => {
//     fetchData('')
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [])

//   useEffect(() => {
//     if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)
//     searchDebounceRef.current = setTimeout(() => {
//       fetchData(searchQuery)
//     }, 300)
//     return () => clearTimeout(searchDebounceRef.current)
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [searchQuery])

//   const handleActivate = async (id) => {
//     try {
//       await adminEmployee.activate(token, id)
//       toast.success('Employee activated')
//       fetchData(searchQuery)
//     } catch (e) {
//       toast.error('Activate failed')
//     }
//   }

//   const handleDeactivate = async (id) => {
//     try {
//       await adminEmployee.deactivate(token, id)
//       toast.success('Employee deactivated')
//       fetchData(searchQuery)
//     } catch (e) {
//       toast.error('Deactivate failed')
//     }
//   }

//   const columns = [
//     { key: 'id', title: 'ID' },
//     { key: 'name', title: 'Name' },
//     { key: 'designation', title: 'Designation' },
//     { key: 'department', title: 'Department' },
//     {
//       key: 'is_active',
//       title: 'Status',
//       render: (val, row) => {
//         const active = typeof val === 'boolean' ? val : row.status === 'active'
//         return (
//           <span
//             className={`px-3 py-1 rounded-full text-xs font-medium ${
//               active ? 'bg-emerald-600 text-white' : 'bg-rose-500 text-white'
//             }`}
//           >
//             {active ? 'Active' : 'Inactive'}
//           </span>
//         )
//       }
//     },
//     {
//       key: 'photo',
//       title: 'Photo',
//       render: (val) => (
//         val ? (
//           <button onClick={() => setPreviewSrc(val)} className="px-3 py-1 rounded-full text-xs bg-emerald-100 text-emerald-900 hover:bg-emerald-200">
//             Preview
//           </button>
//         ) : (
//           <span className="text-gray-400 text-xs">No Photo</span>
//         )
//       )
//     },
//     { key: 'created_at', title: 'Created' }
//   ]

//   // === Create Handlers ===
//   const handleCreateChange = (e) => {
//     const { name, value, files, checked } = e.target
//     if (name === 'status') {
//       const newStatus = checked ? 'active' : 'inactive';
//       setCreateValues(v => ({ ...v, status: newStatus }))
//     } else if (files) {
//       setCreateValues(v => ({ ...v, [name]: files[0] }))
//     } else {
//       setCreateValues(v => ({ ...v, [name]: value }))
//     }
//   }

//   const handleCreateFile = (file) => {
//     setCreateValues(v => ({ ...v, photo: file }))
//   }

//   const handleCreateSubmit = async (e) => {
//     e.preventDefault()
//     if (!createValues.name || !createValues.designation) {
//       toast.error('Name and Designation are required')
//       return
//     }
//     try {
//       const form = new FormData()
//       Object.entries(createValues).forEach(([k, v]) => {
//         if (v !== undefined && v !== null && v !== '') {
//           form.append(k, v)
//         }
//       })
//       const res = await adminEmployee.create(token, form)
//       toast.success('Employee created')
//       setOpenCreate(false)
//       setCreateValues({
//         name: '',
//         designation: '',
//         email: '',
//         phone: '',
//         department: '',
//         status: 'active',
//         password: '',
//         photo: null
//       })
//       fetchData(searchQuery)
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Create failed')
//     }
//   }

//   // === Update Handlers ===
//   const handleOpenUpdate = (row) => {
//     setUpdateValues({
//       name: row.name || '',
//       designation: row.designation || '',
//       email: row.email || '',
//       phone: row.phone || '',
//       department: row.department || '',
//       status: row.status || 'active',
//       password: '',
//       photo: null,
//       code: row.code || ''
//     })
//     setOpenUpdate({ id: row.id, currentPhoto: row.photo })
//   }

//   const handleUpdateChange = (e) => {
//     const { name, value, files, checked } = e.target;
//     if (name === 'status') {
//       const newStatus = checked ? 'active' : 'inactive';
//       setUpdateValues(v => ({ ...v, status: newStatus }));
//     } else if (files) {
//       setUpdateValues(v => ({ ...v, [name]: files[0] }));
//     } else {
//       setUpdateValues(v => ({ ...v, [name]: value }));
//     }
//   };

//   const handleUpdateFile = (file) => {
//     setUpdateValues(v => ({ ...v, photo: file }))
//   }

//   const handleUpdateSubmit = async (e) => {
//     e.preventDefault()
//     if (!updateValues.name || !updateValues.designation) {
//       toast.error('Name and Designation are required')
//       return
//     }
//     try {
//       const form = new FormData()
//       Object.entries(updateValues).forEach(([k, v]) => {
//         if (v !== undefined && v !== null && v !== '') {
//           form.append(k, v)
//         }
//       })
//       await adminEmployee.update(token, openUpdate.id, form)
//       toast.success('Employee updated')
//       setOpenUpdate(null)
//       setUpdateValues({
//         name: '',
//         designation: '',
//         email: '',
//         phone: '',
//         department: '',
//         status: 'active',
//         password: '',
//         photo: null,
//         code: ''
//       })
//       fetchData(searchQuery)
//     } catch (err) {
//       toast.error(err.response?.data?.message || 'Update failed')
//     }
//   }

//   // === Delete ===
//   const handleDelete = async (id) => {
//     if (!confirm('Delete this employee? This cannot be undone.')) return
//     try {
//       await adminEmployee.remove(token, id)
//       toast.success('Employee deleted')
//       fetchData(searchQuery)
//     } catch (e) {
//       toast.error('Delete failed')
//     }
//   }

//   // ✅ Handle "Preview" button → show ID Card
//   const handlePreview = (row) => {
//     setOpenIdCardPreview(row)
//   }

//   const handlePrint = (side = 'front') => {
//     if (!cardRef.current) return
    
//     // Create a temporary container for the print content
//     const printContainer = document.createElement('div');
//     printContainer.style.position = 'absolute';
//     printContainer.style.left = '-9999px';
//     printContainer.style.width = '340px';
//     document.body.appendChild(printContainer);
    
//     // Clone the ID card
//     const clonedCard = cardRef.current.cloneNode(true);
    
//     // Add print-specific styles
//     const style = document.createElement('style');
//     style.innerHTML = `
//       @media print {
//         @page {
//           size: 85.6mm 53.98mm; /* Credit card size */
//           margin: 0;
//         }
        
//         body {
//           margin: 0;
//           padding: 0;
//         }
        
//         .id-card-container {
//           width: 85.6mm !important;
//           height: 53.98mm !important;
//           overflow: hidden;
//           position: relative;
//         }
        
//         .id-card-front, .id-card-back {
//           width: 100%;
//           height: 100%;
//           position: absolute;
//           top: 0;
//           left: 0;
//         }
        
//         .id-card-back {
//           display: none;
//         }
        
//         /* Front side styles */
//         .print-front .id-card-front {
//           display: block !important;
//         }
        
//         .print-front .id-card-back {
//           display: none !important;
//         }
        
//         /* Back side styles */
//         .print-back .id-card-front {
//           display: none !important;
//         }
        
//         .print-back .id-card-back {
//           display: block !important;
//         }
        
//         /* Ensure proper scaling */
//         .id-card-container {
//           transform: scale(1);
//           transform-origin: top left;
//         }
//       }
//     `;
    
//     // Add the class for front or back
//     if (side === 'front') {
//       clonedCard.classList.add('print-front');
//     } else {
//       clonedCard.classList.add('print-back');
//     }
    
//     printContainer.appendChild(clonedCard);
//     printContainer.appendChild(style);
    
//     // Open print dialog
//     const w = window.open('', '_blank');
//     w.document.write(`
//       <html>
//         <head>
//           <title>ID Card - ${side === 'front' ? 'Front' : 'Back'}</title>
//         </head>
//         <body>${printContainer.innerHTML}</body>
//       </html>
//     `);
//     w.document.close();
//     w.focus();
    
//     // Wait for content to load before printing
//     setTimeout(() => {
//       w.print();
//       w.close();
//       document.body.removeChild(printContainer);
//     }, 300);
//   }

//   return (
//     <div className="space-y-4">
//       {/* Header + search */}
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
//         <h2 className="text-dark-green text-xl font-semibold">Employee Management</h2>
//         <div className="flex items-center gap-3">
//           <input
//             type="text"
//             placeholder="Search by name or designation..."
//             className="border border-emerald-200 rounded-lg px-3 py-2 text-sm w-64"
//             value={searchQuery}
//             onChange={(e) => setSearchQuery(e.target.value)}
//           />
//           <button onClick={() => setOpenCreate(true)} className="px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm whitespace-nowrap">
//             Add Employee
//           </button>
//           <button onClick={() => fetchData('')} className="px-3 py-2 rounded bg-gray-100">Clear Search</button>
//         </div>
//       </div>

//       {error && <div className="text-red-700 bg-red-50 border border-red-200 p-3 rounded">{error}</div>}

//       {/* Table with scrollbar */}
//       <div className="overflow-x-auto overflow-y-auto max-h-[70vh] border border-gray-200 rounded-lg">
//         <DataTable
//           columns={columns}
//           data={rows}
//           loading={loading}
//           actions={(row) => (
//             <div className="flex items-center gap-2 flex-nowrap">
//               <button
//                 onClick={() => handleActivate(row.id)}
//                 className="px-3 py-1 rounded-full text-xs bg-emerald-600 text-white hover:bg-emerald-700 whitespace-nowrap"
//               >
//                 Activate
//               </button>
//               <button
//                 onClick={() => handleDeactivate(row.id)}
//                 className="px-3 py-1 rounded-full text-xs bg-amber-500 text-white hover:bg-amber-600 whitespace-nowrap"
//               >
//                 Deactivate
//               </button>
//               <button
//                 onClick={() => handlePreview(row)}
//                 className="px-3 py-1 rounded-full text-xs bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
//               >
//                 Preview
//               </button>
//               <button
//                 onClick={() => handleOpenUpdate(row)}
//                 className="px-3 py-1 rounded-full text-xs bg-slate-600 text-white hover:bg-slate-700 whitespace-nowrap"
//               >
//                 Edit
//               </button>
//               <button
//                 onClick={() => handleDelete(row.id)}
//                 className="px-3 py-1 rounded-full text-xs bg-rose-600 text-white hover:bg-rose-700 whitespace-nowrap"
//               >
//                 Delete
//               </button>
//             </div>
//           )}
//         />
//       </div>

//       {/* Photo preview */}
//       {previewSrc && (
//         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setPreviewSrc(null)}>
//           <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
//             <div className="flex items-center justify-between p-4 border-b">
//               <h3 className="text-dark-green text-lg font-semibold">Employee Photo</h3>
//               <button onClick={() => setPreviewSrc(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
//             </div>
//             <div className="flex-1 overflow-y-auto p-4">
//               <img src={previewSrc} alt="Employee" className="w-full h-auto rounded-xl max-h-[60vh] object-contain mx-auto" />
//             </div>
//             <div className="flex items-center justify-end gap-2 p-4 border-t">
//               <button onClick={() => setPreviewSrc(null)} className="px-4 py-2 rounded-full bg-emerald-600 text-white">Close</button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ID Card Preview Modal */}
//       {openIdCardPreview && (
//         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpenIdCardPreview(null)}>
//           <div className="bg-white rounded-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
//             <div className="flex items-center justify-between p-4 border-b">
//               <h3 className="text-dark-green text-lg font-semibold">ID Card</h3>
//               <button onClick={() => setOpenIdCardPreview(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
//             </div>
//             <div className="p-5 flex justify-center">
//               <div ref={cardRef} className="w-full max-w-[280px]">
//                 <IDCardPreview
//                   employee={openIdCardPreview}
//                   baseVerifyUrl={`${window.location.origin}/api/employee/verify`}
//                   useBackendQr={false}
//                   backendQrBlobUrl={null}
//                 />
//               </div>
//             </div>
//             <div className="flex justify-center gap-2 p-4 border-t">
//               <button onClick={() => handlePrint('front')} className="px-4 py-2 bg-emerald-700 text-white rounded">Print Front</button>
//               <button onClick={() => handlePrint('back')} className="px-4 py-2 bg-emerald-700 text-white rounded">Print Back</button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Create Modal */}
//       {openCreate && (
//         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpenCreate(false)}>
//           <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex" onClick={(e) => e.stopPropagation()}>
//             <div className="flex-1 overflow-y-auto p-5">
//               <div className="flex items-center justify-between mb-4">
//                 <h3 className="text-dark-green text-lg font-semibold">Add New Employee</h3>
//                 <button onClick={() => setOpenCreate(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
//               </div>

//               <form onSubmit={handleCreateSubmit} className="space-y-3">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   <input name="name" placeholder="Full Name *" className="w-full border rounded p-2" value={createValues.name} onChange={handleCreateChange} required />
//                   <input name="designation" placeholder="Designation *" className="w-full border rounded p-2" value={createValues.designation} onChange={handleCreateChange} required />
//                 </div>

//                 <input name="department" placeholder="Department" className="w-full border rounded p-2" value={createValues.department} onChange={handleCreateChange} />

//                 <div className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     id="statusCreate"
//                     name="status"
//                     checked={createValues.status === 'active'}
//                     onChange={handleCreateChange}
//                   />
//                   <label htmlFor="statusCreate" className="text-sm">Active</label>
//                 </div>

//                 <input name="password" placeholder="Password" type="password" className="w-full border rounded p-2" value={createValues.password} onChange={handleCreateChange} />

//                 <FileDropzone label="Employee Photo" accept="image/*" value={createValues.photo} onChange={handleCreateFile} heightClass="h-32" />

//                 <div className="flex items-center justify-end gap-2 pt-3">
//                   <button type="button" onClick={() => setOpenCreate(false)} className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900">Cancel</button>
//                   <button type="submit" className="px-4 py-2 rounded-full bg-emerald-700 text-white">Create</button>
//                 </div>
//               </form>
//             </div>

//             <div className="w-[280px] border-l p-5 bg-gray-50">
//               <h4 className="font-semibold mb-3">ID Card Preview</h4>
//               <div ref={cardRef}>
//                 <IDCardPreview
//                   employee={createValues}
//                   baseVerifyUrl={`${window.location.origin}/api/employee/verify`}
//                   useBackendQr={false}
//                   backendQrBlobUrl={null}
//                 />
//               </div>
//               <div className="mt-3 flex gap-2">
//                 <button onClick={() => handlePrint('front')} className="flex-1 px-3 py-2 bg-emerald-700 text-white rounded">Print Front</button>
//                 <button onClick={() => handlePrint('back')} className="flex-1 px-3 py-2 bg-emerald-700 text-white rounded">Print Back</button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Update Modal */}
//       {openUpdate && (
//         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpenUpdate(null)}>
//           <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex" onClick={(e) => e.stopPropagation()}>
//             <div className="flex-1 overflow-y-auto p-5">
//               <div className="flex items-center justify-between mb-4">
//                 <h3 className="text-dark-green text-lg font-semibold">Update Employee</h3>
//                 <button onClick={() => setOpenUpdate(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
//               </div>

//               <form onSubmit={handleUpdateSubmit} className="space-y-3">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   <input name="name" placeholder="Full Name *" className="w-full border rounded p-2" value={updateValues.name} onChange={handleUpdateChange} required />
//                   <input name="designation" placeholder="Designation *" className="w-full border rounded p-2" value={updateValues.designation} onChange={handleUpdateChange} required />
//                 </div>

//                 <input name="department" placeholder="Department" className="w-full border rounded p-2" value={updateValues.department} onChange={handleUpdateChange} />

//                 <div className="flex items-center gap-2">
//                   <input
//                     type="checkbox"
//                     id="statusUpdate"
//                     name="status"
//                     checked={updateValues.status === 'active'}
//                     onChange={handleUpdateChange}
//                   />
//                   <label htmlFor="statusUpdate" className="text-sm">Active</label>
//                 </div>

//                 <input name="password" placeholder="New Password (leave blank to keep current)" type="password" className="w-full border rounded p-2" value={updateValues.password} onChange={handleUpdateChange} />

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">Current Photo</label>
//                     {openUpdate.currentPhoto ? (
//                       <img src={openUpdate.currentPhoto} alt="Current" className="h-32 rounded-lg mx-auto border border-gray-200" />
//                     ) : <div className="h-32 bg-gray-50 rounded flex items-center justify-center text-sm text-gray-400">No photo</div>}
//                   </div>
//                   <div>
//                     <FileDropzone label="New Photo" accept="image/*" value={updateValues.photo} onChange={handleUpdateFile} heightClass="h-32" />
//                   </div>
//                 </div>

//                 <div className="flex items-center justify-end gap-2 pt-3">
//                   <button type="button" onClick={() => setOpenUpdate(null)} className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900">Cancel</button>
//                   <button type="submit" className="px-4 py-2 rounded-full bg-blue-600 text-white">Update</button>
//                 </div>
//               </form>
//             </div>

//             <div className="w-[280px] border-l p-5 bg-gray-50">
//               <h4 className="font-semibold mb-3">ID Card Preview</h4>
//               <div ref={cardRef}>
//                 <IDCardPreview
//                   employee={updateValues}
//                   baseVerifyUrl={`${window.location.origin}/api/employee/verify`}
//                   useBackendQr={false}
//                   backendQrBlobUrl={null}
//                 />
//               </div>
//               <div className="mt-3 flex gap-2">
//                 <button onClick={() => handlePrint('front')} className="flex-1 px-3 py-2 bg-emerald-700 text-white rounded">Print Front</button>
//                 <button onClick={() => handlePrint('back')} className="flex-1 px-3 py-2 bg-emerald-700 text-white rounded">Print Back</button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }

// export default Employees

import React, { useEffect, useState, useRef } from 'react'
import DataTable from '../components/DataTable.jsx'
import adminEmployee from '../controllers/employeeManagementController.js'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { toast } from 'react-toastify'
import FileDropzone from '../components/FileDropzone.jsx'
import IDCardPreview from '../components/IDCardPreview.jsx'

const Employees = () => {
  const { token } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [previewSrc, setPreviewSrc] = useState(null)

  const [openCreate, setOpenCreate] = useState(false)
  const [openUpdate, setOpenUpdate] = useState(null)
  const [openIdCardPreview, setOpenIdCardPreview] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')
  const searchDebounceRef = useRef(null)

  const [createValues, setCreateValues] = useState({
    name: '',
    designation: '',
    email: '',
    phone: '',
    department: '',
    status: 'active',
    password: '',
    photo: null
  })

  const [updateValues, setUpdateValues] = useState({
    name: '',
    designation: '',
    email: '',
    phone: '',
    department: '',
    status: 'active',
    password: '',
    photo: null,
    code: ''
  })

  const cardRef = useRef()

  const fetchData = async (query = '') => {
    setLoading(true)
    setError('')
    try {
      const res = await adminEmployee.list(token, query)
      const data = res?.data?.data ? res.data.data : (res?.data || res)
      setRows(Array.isArray(data) ? data : (data.data || []))
    } catch (e) {
      setError('Failed to load employees')
      toast.error('Failed to load employees')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current)
    searchDebounceRef.current = setTimeout(() => {
      fetchData(searchQuery)
    }, 300)
    return () => clearTimeout(searchDebounceRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery])

  const handleActivate = async (id) => {
    try {
      await adminEmployee.activate(token, id)
      toast.success('Employee activated')
      fetchData(searchQuery)
    } catch (e) {
      toast.error('Activate failed')
    }
  }

  const handleDeactivate = async (id) => {
    try {
      await adminEmployee.deactivate(token, id)
      toast.success('Employee deactivated')
      fetchData(searchQuery)
    } catch (e) {
      toast.error('Deactivate failed')
    }
  }

  const columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: 'Name' },
    { key: 'designation', title: 'Designation' },
    { key: 'department', title: 'Department' },
    {
      key: 'is_active',
      title: 'Status',
      render: (val, row) => {
        const active = typeof val === 'boolean' ? val : row.status === 'active'
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              active ? 'bg-emerald-600 text-white' : 'bg-rose-500 text-white'
            }`}
          >
            {active ? 'Active' : 'Inactive'}
          </span>
        )
      }
    },
    {
      key: 'photo',
      title: 'Photo',
      render: (val) => (
        val ? (
          <button onClick={() => setPreviewSrc(val)} className="px-3 py-1 rounded-full text-xs bg-emerald-100 text-emerald-900 hover:bg-emerald-200">
            Preview
          </button>
        ) : (
          <span className="text-gray-400 text-xs">No Photo</span>
        )
      )
    },
    { key: 'created_at', title: 'Created' }
  ]

  // === Create Handlers ===
  const handleCreateChange = (e) => {
    const { name, value, files, checked } = e.target
    if (name === 'status') {
      const newStatus = checked ? 'active' : 'inactive';
      setCreateValues(v => ({ ...v, status: newStatus }))
    } else if (files) {
      setCreateValues(v => ({ ...v, [name]: files[0] }))
    } else {
      setCreateValues(v => ({ ...v, [name]: value }))
    }
  }

  const handleCreateFile = (file) => {
    setCreateValues(v => ({ ...v, photo: file }))
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    if (!createValues.name || !createValues.designation) {
      toast.error('Name and Designation are required')
      return
    }
    try {
      const form = new FormData()
      Object.entries(createValues).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          form.append(k, v)
        }
      })
      const res = await adminEmployee.create(token, form)
      toast.success('Employee created')
      setOpenCreate(false)
      setCreateValues({
        name: '',
        designation: '',
        email: '',
        phone: '',
        department: '',
        status: 'active',
        password: '',
        photo: null
      })
      fetchData(searchQuery)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Create failed')
    }
  }

  // === Update Handlers ===
  const handleOpenUpdate = (row) => {
    setUpdateValues({
      name: row.name || '',
      designation: row.designation || '',
      email: row.email || '',
      phone: row.phone || '',
      department: row.department || '',
      status: row.status || 'active',
      password: '',
      photo: null,
      code: row.code || ''
    })
    setOpenUpdate({ id: row.id, currentPhoto: row.photo })
  }

  const handleUpdateChange = (e) => {
    const { name, value, files, checked } = e.target;
    if (name === 'status') {
      const newStatus = checked ? 'active' : 'inactive';
      setUpdateValues(v => ({ ...v, status: newStatus }));
    } else if (files) {
      setUpdateValues(v => ({ ...v, [name]: files[0] }));
    } else {
      setUpdateValues(v => ({ ...v, [name]: value }));
    }
  };

  const handleUpdateFile = (file) => {
    setUpdateValues(v => ({ ...v, photo: file }))
  }

  const handleUpdateSubmit = async (e) => {
    e.preventDefault()
    if (!updateValues.name || !updateValues.designation) {
      toast.error('Name and Designation are required')
      return
    }
    try {
      const form = new FormData()
      Object.entries(updateValues).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          form.append(k, v)
        }
      })
      await adminEmployee.update(token, openUpdate.id, form)
      toast.success('Employee updated')
      setOpenUpdate(null)
      setUpdateValues({
        name: '',
        designation: '',
        email: '',
        phone: '',
        department: '',
        status: 'active',
        password: '',
        photo: null,
        code: ''
      })
      fetchData(searchQuery)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    }
  }

  // === Delete ===
  const handleDelete = async (id) => {
    if (!confirm('Delete this employee? This cannot be undone.')) return
    try {
      await adminEmployee.remove(token, id)
      toast.success('Employee deleted')
      fetchData(searchQuery)
    } catch (e) {
      toast.error('Delete failed')
    }
  }

  // ✅ Handle "Preview" button → show ID Card
  const handlePreview = (row) => {
    setOpenIdCardPreview(row)
  }

 const handlePrint = () => {
  if (!cardRef.current) return
  
  // Create a temporary container for the print content
  const printContainer = document.createElement('div');
  printContainer.style.position = 'absolute';
  printContainer.style.left = '-9999px';
  printContainer.style.width = '100%';
  document.body.appendChild(printContainer);
  
  // Create a print page container
  const printPage = document.createElement('div');
  printPage.className = 'print-page';
  
  // Clone the ID card for front side
  const frontCard = cardRef.current.cloneNode(true);
  frontCard.classList.add('print-front');
  
  // Clone the ID card for back side
  const backCard = cardRef.current.cloneNode(true);
  backCard.classList.add('print-back');
  
  // Add print-specific styles
  const style = document.createElement('style');
  style.innerHTML = `
    @media print {
      @page {
        size: A4;
        margin: 10mm;
      }
      
      body {
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      
      .print-page {
        display: flex;
        flex-direction: column;
        gap: 20mm;
        width: 100%;
        height: 100%;
        align-items: center;
      }
      
      .print-page > div {
        width: 85.6mm;
        height: 53.98mm;
        page-break-inside: avoid;
      }
      
      .id-card-container {
        width: 85.6mm !important;
        height: 53.98mm !important;
        overflow: hidden;
        position: relative;
      }
      
      /* Front side styles */
      .print-front .id-card-back {
        display: none !important;
      }
      
      /* Back side styles */
      .print-back .id-card-front {
        display: none !important;
      }
      
      .print-back .id-card-back {
        display: block !important;
      }
      
      /* Ensure proper scaling */
      .id-card-container {
        transform: scale(1);
        transform-origin: top left;
      }
      
      /* Ensure QR code is visible */
      .print-front svg, .print-back svg {
        display: block !important;
      }
    }
    
    @media screen {
      .print-page {
        display: flex;
        flex-direction: column;
        gap: 20mm;
        width: 100%;
        height: 100%;
        padding: 20px;
        box-sizing: border-box;
      }
      
      .print-page > div {
        width: 85.6mm;
        height: 53.98mm;
        margin: 0 auto;
        box-shadow: 0 4px 8px rgba(0,0,0,0.1);
      }
    }
  `;
  
  // Add both cards to the print page
  printPage.appendChild(frontCard);
  printPage.appendChild(backCard);
  
  printContainer.appendChild(style);
  printContainer.appendChild(printPage);
  
  // Open print dialog
  const w = window.open('', '_blank');
  w.document.write(`
    <html>
      <head>
        <title>ID Card - Both Sides</title>
      </head>
      <body>${printContainer.innerHTML}</body>
    </html>
  `);
  w.document.close();
  w.focus();
  
  // Wait for content to load before printing
  setTimeout(() => {
    w.print();
    w.close();
    document.body.removeChild(printContainer);
  }, 500);
}
 
  return (
    <div className="space-y-4">
      {/* Header + search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-dark-green text-xl font-semibold">Employee Management</h2>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search by name or designation..."
            className="border border-emerald-200 rounded-lg px-3 py-2 text-sm w-64"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button onClick={() => setOpenCreate(true)} className="px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm whitespace-nowrap">
            Add Employee
          </button>
          <button onClick={() => fetchData('')} className="px-3 py-2 rounded bg-gray-100">Clear Search</button>
        </div>
      </div>

      {error && <div className="text-red-700 bg-red-50 border border-red-200 p-3 rounded">{error}</div>}

      {/* Table with scrollbar */}
      <div className="overflow-x-auto overflow-y-auto max-h-[70vh] border border-gray-200 rounded-lg">
        <DataTable
          columns={columns}
          data={rows}
          loading={loading}
          actions={(row) => (
            <div className="flex items-center gap-2 flex-nowrap">
              <button
                onClick={() => handleActivate(row.id)}
                className="px-3 py-1 rounded-full text-xs bg-emerald-600 text-white hover:bg-emerald-700 whitespace-nowrap"
              >
                Activate
              </button>
              <button
                onClick={() => handleDeactivate(row.id)}
                className="px-3 py-1 rounded-full text-xs bg-amber-500 text-white hover:bg-amber-600 whitespace-nowrap"
              >
                Deactivate
              </button>
              <button
                onClick={() => handlePreview(row)}
                className="px-3 py-1 rounded-full text-xs bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
              >
                Preview
              </button>
              <button
                onClick={() => handleOpenUpdate(row)}
                className="px-3 py-1 rounded-full text-xs bg-slate-600 text-white hover:bg-slate-700 whitespace-nowrap"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(row.id)}
                className="px-3 py-1 rounded-full text-xs bg-rose-600 text-white hover:bg-rose-700 whitespace-nowrap"
              >
                Delete
              </button>
            </div>
          )}
        />
      </div>

      {/* Photo preview */}
      {previewSrc && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setPreviewSrc(null)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-dark-green text-lg font-semibold">Employee Photo</h3>
              <button onClick={() => setPreviewSrc(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <img src={previewSrc} alt="Employee" className="w-full h-auto rounded-xl max-h-[60vh] object-contain mx-auto" />
            </div>
            <div className="flex items-center justify-end gap-2 p-4 border-t">
              <button onClick={() => setPreviewSrc(null)} className="px-4 py-2 rounded-full bg-emerald-600 text-white">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ID Card Preview Modal */}
      {openIdCardPreview && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpenIdCardPreview(null)}>
          <div className="bg-white rounded-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-dark-green text-lg font-semibold">ID Card</h3>
              <button onClick={() => setOpenIdCardPreview(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
            </div>
            <div className="p-5 flex justify-center">
              <div ref={cardRef} className="w-full max-w-[280px]">
                <IDCardPreview
                  employee={openIdCardPreview}
                  baseVerifyUrl={`${window.location.origin}/api/employee/verify`}
                  useBackendQr={false}
                  backendQrBlobUrl={null}
                />
              </div>
            </div>
            <div className="flex justify-center gap-2 p-4 border-t">
              <button onClick={() => handlePrint()} className="px-4 py-2 bg-emerald-700 text-white rounded">Print ID Card</button>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {openCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpenCreate(false)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex" onClick={(e) => e.stopPropagation()}>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-dark-green text-lg font-semibold">Add New Employee</h3>
                <button onClick={() => setOpenCreate(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input name="name" placeholder="Full Name *" className="w-full border rounded p-2" value={createValues.name} onChange={handleCreateChange} required />
                  <input name="designation" placeholder="Designation *" className="w-full border rounded p-2" value={createValues.designation} onChange={handleCreateChange} required />
                </div>

                <input name="department" placeholder="Department" className="w-full border rounded p-2" value={createValues.department} onChange={handleCreateChange} />

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="statusCreate"
                    name="status"
                    checked={createValues.status === 'active'}
                    onChange={handleCreateChange}
                  />
                  <label htmlFor="statusCreate" className="text-sm">Active</label>
                </div>

                <input name="password" placeholder="Password" type="password" className="w-full border rounded p-2" value={createValues.password} onChange={handleCreateChange} />

                <FileDropzone label="Employee Photo" accept="image/*" value={createValues.photo} onChange={handleCreateFile} heightClass="h-32" />

                <div className="flex items-center justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setOpenCreate(false)} className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900">Cancel</button>
                  <button type="submit" className="px-4 py-2 rounded-full bg-emerald-700 text-white">Create</button>
                </div>
              </form>
            </div>

            <div className="w-[280px] border-l p-5 bg-gray-50">
              <h4 className="font-semibold mb-3">ID Card Preview</h4>
              <div ref={cardRef}>
                <IDCardPreview
                  employee={createValues}
                  baseVerifyUrl={`${window.location.origin}/api/employee/verify`}
                  useBackendQr={false}
                  backendQrBlobUrl={null}
                />
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => handlePrint()} className="flex-1 px-3 py-2 bg-emerald-700 text-white rounded">Print ID Card</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Modal */}
      {openUpdate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpenUpdate(null)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex" onClick={(e) => e.stopPropagation()}>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-dark-green text-lg font-semibold">Update Employee</h3>
                <button onClick={() => setOpenUpdate(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
              </div>

              <form onSubmit={handleUpdateSubmit} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input name="name" placeholder="Full Name *" className="w-full border rounded p-2" value={updateValues.name} onChange={handleUpdateChange} required />
                  <input name="designation" placeholder="Designation *" className="w-full border rounded p-2" value={updateValues.designation} onChange={handleUpdateChange} required />
                </div>

                <input name="department" placeholder="Department" className="w-full border rounded p-2" value={updateValues.department} onChange={handleUpdateChange} />

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="statusUpdate"
                    name="status"
                    checked={updateValues.status === 'active'}
                    onChange={handleUpdateChange}
                  />
                  <label htmlFor="statusUpdate" className="text-sm">Active</label>
                </div>

                <input name="password" placeholder="New Password (leave blank to keep current)" type="password" className="w-full border rounded p-2" value={updateValues.password} onChange={handleUpdateChange} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Current Photo</label>
                    {openUpdate.currentPhoto ? (
                      <img src={openUpdate.currentPhoto} alt="Current" className="h-32 rounded-lg mx-auto border border-gray-200" />
                    ) : <div className="h-32 bg-gray-50 rounded flex items-center justify-center text-sm text-gray-400">No photo</div>}
                  </div>
                  <div>
                    <FileDropzone label="New Photo" accept="image/*" value={updateValues.photo} onChange={handleUpdateFile} heightClass="h-32" />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setOpenUpdate(null)} className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900">Cancel</button>
                  <button type="submit" className="px-4 py-2 rounded-full bg-blue-600 text-white">Update</button>
                </div>
              </form>
            </div>

            <div className="w-[280px] border-l p-5 bg-gray-50">
              <h4 className="font-semibold mb-3">ID Card Preview</h4>
              <div ref={cardRef}>
                <IDCardPreview
                  employee={updateValues}
                  baseVerifyUrl={`${window.location.origin}/api/employee/verify`}
                  useBackendQr={false}
                  backendQrBlobUrl={null}
                />
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => handlePrint()} className="flex-1 px-3 py-2 bg-emerald-700 text-white rounded">Print ID Card</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Employees