import { Plus, Trash2, Smartphone, Hash } from 'lucide-react'

export const DeviceForm = ({ devices, onChange }) => {
  const addDevice = () => {
    onChange([...devices, { name: '', unique_code: '' }])
  }

  const removeDevice = (index) => {
    if (devices.length === 1) return
    const newDevices = devices.filter((_, i) => i !== index)
    onChange(newDevices)
  }

  const updateDevice = (index, field, value) => {
    const newDevices = devices.map((device, i) =>
      i === index ? { ...device, [field]: value } : device
    )
    onChange(newDevices)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
          Dispositivos tecnológicos
        </h3>
        <button
          type="button"
          onClick={addDevice}
          className="flex items-center gap-2 bg-sena-green/10 text-sena-green hover:bg-sena-green/20 
                     font-semibold text-sm px-4 py-2 rounded-xl transition-all duration-200 hover:scale-[1.02]"
        >
          <Plus size={18} />
          Agregar dispositivo
        </button>
      </div>

      <div className="space-y-3">
        {devices.map((device, index) => (
          <div
            key={index}
            className="bg-gray-50/80 rounded-xl p-5 border border-gray-100 hover:border-gray-200 
                       transition-all duration-200 animate-scale-in"
          >
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-semibold text-gray-400 flex items-center gap-2">
                <Smartphone size={14} className="text-gray-400" />
                Dispositivo {index + 1}
              </span>
              {devices.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeDevice(index)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="Eliminar dispositivo"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label flex items-center gap-1.5">
                  <Smartphone size={12} />
                  Nombre del dispositivo
                </label>
                <input
                  type="text"
                  value={device.name}
                  onChange={(e) => updateDevice(index, 'name', e.target.value)}
                  placeholder="Ej: Portátil HP, Tablet Samsung..."
                  className="form-input"
                  required
                />
              </div>
              <div>
                <label className="form-label flex items-center gap-1.5">
                  <Hash size={12} />
                  Código único
                </label>
                <input
                  type="text"
                  value={device.unique_code}
                  onChange={(e) => updateDevice(index, 'unique_code', e.target.value)}
                  placeholder="Ej: SN-123456789"
                  className="form-input"
                  required
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
