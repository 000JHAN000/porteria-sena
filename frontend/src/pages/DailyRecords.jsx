import { useState, useMemo } from 'react'
import { Camera, LogOut, CheckCircle, Clock, Calendar, Loader2, X, ArrowLeft, User, Smartphone, Image } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SearchBar } from '../components/SearchBar'
import { CameraCapture } from '../components/CameraCapture'
import { Toast } from '../components/Toast'
import { useUsers } from '../hooks/useUsers'
import { useDailyRecords, useCreateDailyRecord, useRegisterExit } from '../hooks/useDailyRecords'

export const DailyRecords = () => {
  const today = useMemo(() => new Date().toISOString().split('T')[0], [])
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [showCamera, setShowCamera] = useState(false)
  const [toast, setToast] = useState(null)

  const { users, loading: loadingUsers } = useUsers(search)
  const { records, loading: loadingRecords, refetch } = useDailyRecords({ record_date: today, q: search })
  const { createRecord, loading: creating } = useCreateDailyRecord()
  const { registerExit, loading: exiting } = useRegisterExit()

  const currentDateTime = () => {
    const now = new Date()
    return {
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().split(' ')[0]
    }
  }

  const handleSelectUser = (user) => {
    setSelectedUser(user)
    setSelectedDevice(null)
  }

  const handleRegisterEntry = () => {
    if (!selectedDevice) {
      setToast({ message: 'Selecciona un dispositivo primero', type: 'error' })
      return
    }
    setShowCamera(true)
  }

  const handleCapture = async (file, preview) => {
    setShowCamera(false)
    const { date, time } = currentDateTime()
    const formData = new FormData()
    formData.append('device_id', selectedDevice.id)
    formData.append('entry_date', date)
    formData.append('entry_time', time)
    formData.append('photo', file)

    const result = await createRecord(formData)
    if (result.success) {
      setToast({ message: 'Entrada registrada correctamente', type: 'success' })
      setSelectedUser(null)
      setSelectedDevice(null)
      refetch()
    } else {
      setToast({ message: result.error, type: 'error' })
    }
  }

  const handleRegisterExit = async (record) => {
    const { date, time } = currentDateTime()
    const result = await registerExit(record.id, { exit_date: date, exit_time: time })
    if (result.success) {
      setToast({ message: 'Salida registrada correctamente', type: 'success' })
      refetch()
    } else {
      setToast({ message: result.error, type: 'error' })
    }
  }

  const formatTime = (timeStr) => {
    if (!timeStr) return '-'
    return timeStr.slice(0, 5)
  }

  const pendingCount = records.filter(r => !r.exit_time).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-sena-green transition-colors mb-4">
          <ArrowLeft size={16} />
          Volver al inicio
        </Link>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <div className="p-2.5 bg-green-50 rounded-xl">
                <Calendar size={28} className="text-sena-green" />
              </div>
              Registros del Día
            </h1>
            <p className="text-gray-500 mt-2 ml-[52px]">Busca el usuario, selecciona el dispositivo y registra entrada o salida.</p>
          </div>
          {pendingCount > 0 && (
            <div className="badge-warning text-sm px-4 py-2">
              <Clock size={16} />
              {pendingCount} salida(s) pendiente(s)
            </div>
          )}
        </div>
      </div>

      {/* Search & select card */}
      <div className="card space-y-6">
        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
            Buscar usuario
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Nombre o documento de identidad..."
            />
            <p className="text-sm text-gray-400 pb-2">
              {loadingUsers ? (
                <span className="flex items-center gap-2"><Loader2 className="animate-spin" size={14} /> Buscando...</span>
              ) : (
                `${users.length} usuario(s) encontrado(s)`
              )}
            </p>
          </div>
        </div>

        {/* User list */}
        {users.length > 0 && !selectedUser && (
          <div className="bg-gray-50/80 rounded-2xl border border-gray-100 max-h-72 overflow-y-auto">
            {users.map((user) => (
              <button
                key={user.id}
                onClick={() => handleSelectUser(user)}
                className="w-full text-left px-5 py-4 hover:bg-white border-b border-gray-100 last:border-0 transition-all duration-200 flex justify-between items-center group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-xl border border-gray-100 group-hover:border-sena-green/30 transition-colors">
                    <User size={18} className="text-gray-400 group-hover:text-sena-green transition-colors" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{user.full_name}</p>
                    <p className="text-sm text-gray-400">Doc: {user.document_id}</p>
                  </div>
                </div>
                <span className="badge-info">
                  <Smartphone size={12} />
                  {user.devices.length}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Selected user */}
        {selectedUser && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50/50 rounded-2xl p-5 border border-green-200/60 animate-scale-in">
            <div className="flex justify-between items-start mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-sena-green/10 rounded-xl">
                  <User size={22} className="text-sena-green" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{selectedUser.full_name}</h3>
                  <p className="text-gray-500 text-sm">Documento: {selectedUser.document_id}</p>
                </div>
              </div>
              <button
                onClick={() => { setSelectedUser(null); setSelectedDevice(null) }}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                Selecciona el dispositivo
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedUser.devices.map((device) => (
                  <button
                    key={device.id}
                    onClick={() => setSelectedDevice(device)}
                    className={`text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                      selectedDevice?.id === device.id
                        ? 'border-sena-green bg-white shadow-lg shadow-green-500/10 scale-[1.02]'
                        : 'border-gray-200 bg-white/60 hover:border-green-300 hover:bg-white hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Smartphone size={18} className={selectedDevice?.id === device.id ? 'text-sena-green' : 'text-gray-400'} />
                      <div>
                        <p className="font-semibold text-gray-900">{device.name}</p>
                        <p className="text-sm text-gray-400 font-mono">{device.unique_code}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {selectedDevice && (
              <div className="mt-5 pt-5 border-t border-green-200/60 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                <div className="flex-1 bg-white rounded-xl p-4 border border-gray-100">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Fecha y hora actual</p>
                  <p className="font-mono text-xl font-bold text-gray-900">
                    {currentDateTime().date} — {currentDateTime().time.slice(0, 5)}
                  </p>
                </div>
                <button
                  onClick={handleRegisterEntry}
                  disabled={creating}
                  className="btn-primary flex items-center justify-center gap-2 disabled:opacity-70 py-4 px-6"
                >
                  {creating ? <Loader2 className="animate-spin" size={20} /> : <Camera size={20} />}
                  Registrar entrada
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Records table */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar size={22} className="text-sena-green" />
            Registros de hoy
          </h2>
          <span className="badge-info text-sm">
            {today}
          </span>
        </div>

        {loadingRecords ? (
          <div className="text-center py-12">
            <Loader2 className="animate-spin mx-auto text-sena-green mb-3" size={32} />
            <p className="text-gray-400">Cargando registros...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12">
            <div className="p-4 bg-gray-50 rounded-full inline-block mb-4">
              <Calendar size={40} className="text-gray-300" />
            </div>
            <p className="text-gray-400 text-lg font-medium">No hay registros para el día de hoy</p>
            <p className="text-gray-300 text-sm mt-1">Los registros aparecerán aquí cuando se registren entradas</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-left" id="records-table">
              <thead>
                <tr className="border-b-2 border-gray-100">
                  <th className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Usuario</th>
                  <th className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Dispositivo</th>
                  <th className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Entrada</th>
                  <th className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Salida</th>
                  <th className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Foto</th>
                  <th className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50/80 transition-colors group">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 bg-gray-50 rounded-lg group-hover:bg-white transition-colors">
                          <User size={16} className="text-gray-400" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{record.device.user.full_name}</p>
                          <p className="text-xs text-gray-400">{record.device.user.document_id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-800 text-sm">{record.device.name}</p>
                      <p className="text-xs text-gray-400 font-mono">{record.device.unique_code}</p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-sena-green" />
                        <span className="font-mono text-sm font-semibold text-gray-700">{formatTime(record.entry_time)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {record.exit_time ? (
                        <div className="flex items-center gap-2">
                          <CheckCircle size={14} className="text-green-500" />
                          <span className="font-mono text-sm font-semibold text-gray-700">{formatTime(record.exit_time)}</span>
                        </div>
                      ) : (
                        <span className="badge-warning">
                          <Clock size={12} />
                          Pendiente
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {record.photos && record.photos.length > 0 ? (
                        <img
                          src={`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/${record.photos[0].photo_path}`}
                          alt="Foto del dispositivo"
                          className="w-14 h-14 object-cover rounded-xl border-2 border-gray-100 hover:border-sena-green hover:scale-110 transition-all duration-200 cursor-pointer shadow-sm"
                        />
                      ) : (
                        <div className="w-14 h-14 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center">
                          <Image size={18} className="text-gray-300" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {!record.exit_time && (
                        <button
                          onClick={() => handleRegisterExit(record)}
                          disabled={exiting}
                          className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-70 py-2 px-3"
                        >
                          {exiting ? (
                            <Loader2 className="animate-spin" size={14} />
                          ) : (
                            <LogOut size={14} />
                          )}
                          Registrar salida
                        </button>
                      )}
                      {record.exit_time && (
                        <span className="badge-success">
                          <CheckCircle size={12} />
                          Completado
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Camera modal */}
      {showCamera && (
        <CameraCapture
          onCapture={handleCapture}
          onCancel={() => setShowCamera(false)}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
