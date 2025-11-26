import React, { forwardRef, useEffect, useMemo, useState } from 'react'
import QRCode from 'react-qr-code' // npm i react-qr-code

const IDCardPreview = forwardRef(({ employee = {}, baseVerifyUrl = '', useBackendQr, backendQrBlobUrl }, ref) => {
  const [objectUrl, setObjectUrl] = useState(null)
  const photoSource = employee?.photo

  useEffect(() => {
    if (photoSource instanceof File) {
      const url = URL.createObjectURL(photoSource)
      setObjectUrl(url)
      return () => URL.revokeObjectURL(url)
    }
    setObjectUrl(null)
    return undefined
  }, [photoSource])

  const photoUrl = useMemo(() => {
    if (photoSource instanceof File && objectUrl) return objectUrl
    if (typeof photoSource === 'string' && photoSource.trim() !== '') return photoSource
    if (employee?.photo_url) return employee.photo_url
    return null
  }, [photoSource, employee?.photo_url, objectUrl])

  const trimmedBase = baseVerifyUrl?.replace(/\/$/, '') || ''
  const defaultOrigin = typeof window !== 'undefined' ? window.location.origin : ''
  const verifyTarget = employee?.code ? `${trimmedBase}/${employee.code}` : trimmedBase || defaultOrigin
  const safeName = employee?.name || '—'
  const safeDesignation = employee?.designation || '—'
  const department = employee?.department || '—'

  const isActive = typeof employee?.is_active === 'boolean' 
  ? employee.is_active 
  : employee?.status === 'active'

  return (
    <div
      ref={ref}
      className="bg-white rounded-[24px] shadow-2xl border border-emerald-50 overflow-hidden text-gray-800"
      style={{ width: 340 }}
    >
      {/* Header */}
      <div className="relative bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-500 px-5 py-4 text-white">
        <div className="text-[11px] uppercase tracking-[0.35em] opacity-80">Employee ID</div>
        <div className="text-lg font-semibold">Dhartirakshak</div>
        <div className="text-xs opacity-80">{department}</div>
        <div className="absolute -top-6 right-6 w-16 h-16 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-[48px]" />
      </div>

      {/* Profile section */}
      <div className="px-5 py-4">
        <div className="flex gap-4 items-center">
          <div className="w-28 h-32 rounded-2xl border-4 border-white shadow-m overflow-hidden bg-gray-100">
            {photoUrl ? (
              <img src={photoUrl} alt="Employee" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Photo</div>
            )}
          </div>
          <div className="flex-1">
            <div className="text-xl font-semibold leading-tight">{safeName}</div>
            <div className="text-sm text-gray-500">{safeDesignation}</div>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-[11px] uppercase tracking-wide text-gray-500">ID</span>
              <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{employee?.code || '—'}</span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">



              <span
  className={`px-2 py-1 rounded-full font-medium ${
    isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
  }`}
>
  {isActive ? 'Active' : 'Inactive'}
</span>
                </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-emerald-100 to-transparent" />

      {/* Verification */}
      <div className="px-5 py-4 flex flex-col gap-3">
        <div className="text-[11px] uppercase tracking-[0.4em] text-gray-400">Verification</div>
        <div className="flex items-center gap-4">
          <div className="p-2 bg-white rounded-2xl shadow-inner border border-gray-100">
            {useBackendQr && backendQrBlobUrl ? (
              <img src={backendQrBlobUrl} alt="Employee QR code" className="w-28 h-28 object-contain" />
            ) : (
              <QRCode value={verifyTarget || 'https://dhartirakshak.com'} size={112} />
            )}
          </div>
          <div className="text-xs text-gray-500 space-y-2">
            <div>Scan this QR code to verify the authenticity of the ID card.</div>
            <div className="font-mono text-[11px] break-all bg-gray-50 p-2 rounded">{verifyTarget}</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-[10px] text-gray-500 text-center">
        Authorized by Dhartirakshak HR · This card is property of Dhartirakshak Media Pvt. Ltd.
      </div>
    </div>
  )
})

export default IDCardPreview
