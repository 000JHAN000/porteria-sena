import { useState } from 'react'
import { Save, User, CreditCard, Loader2, CheckCircle2, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DeviceForm } from '../components/DeviceForm'
import { Toast } from '../components/Toast'
import { useCreateUser } from '../hooks/useUsers'

export const UserRegister = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    document_id: ''
  })
  const [devices, setDevices] = useState([{ name: '', unique_code: '' }])
  const [toast, setToast] = useState(null)
  const [success, setSuccess] = useState(false)
  const { createUser, loading } = useCreateUser()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.full_name.trim() || !formData.document_id.trim()) {
      setToast({ message: 'Completa todos los campos del usuario', type: 'error' })
      return
    }

    const validDevices = devices.filter(d => d.name.trim() && d.unique_code.trim())
    if (validDevices.length === 0) {
      setToast({ message: 'Agrega al menos un dispositivo válido', type: 'error' })
      return
    }

    const result = await createUser({
      full_name: formData.full_name,
      document_id: formData.document_id,
      devices: validDevices
    })

    if (result.success) {
      setToast({ message: 'Usuario registrado exitosamente', type: 'success' })
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        setFormData({ full_name: '', document_id: '' })
        setDevices([{ name: '', unique_code: '' }])
      }, 2000)
    } else {
      setToast({ message: result.error, type: 'error' })
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-sena-green transition-colors mb-4">
          <ArrowLeft size={16} />
          Volver al inicio
        </Link>
        <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 rounded-xl">
            <User size={28} className="text-blue-600" />
          </div>
          Registrar Usuario
        </h1>
        <p className="text-gray-500 mt-2 ml-[52px]">Ingresa los datos del usuario y sus dispositivos tecnológicos.</p>
      </div>

      {/* Success overlay */}
      {success && (
        <div className="card mb-6 border-green-200 bg-green-50/80 animate-scale-in">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle2 size={32} className="text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-green-800 text-lg">¡Registro exitoso!</h3>
              <p className="text-green-600">El usuario y sus dispositivos han sido registrados correctamente.</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-8">
        {/* User info section */}
        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
            Información del usuario
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label flex items-center gap-2">
                <User size={14} className="text-sena-green" />
                Nombre completo
              </label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="Ej: Juan Pérez García"
                className="form-input"
                required
              />
            </div>
            <div>
              <label className="form-label flex items-center gap-2">
                <CreditCard size={14} className="text-sena-green" />
                Documento de identidad
              </label>
              <input
                type="text"
                value={formData.document_id}
                onChange={(e) => setFormData({ ...formData, document_id: e.target.value })}
                placeholder="Ej: 1234567890"
                className="form-input"
                required
              />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100"></div>

        {/* Devices section */}
        <DeviceForm devices={devices} onChange={setDevices} />

        {/* Submit */}
        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-400">
            {devices.filter(d => d.name.trim() && d.unique_code.trim()).length} dispositivo(s) válido(s)
          </p>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2 disabled:opacity-70 text-base px-8"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            Guardar usuario
          </button>
        </div>
      </form>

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
