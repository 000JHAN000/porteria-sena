import { useState } from 'react'
import {
  Shield,
  Lock,
  User,
  Loader2,
  ArrowRight,
  UserPlus,
  CreditCard,
  Phone,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react'
import { authApi, setAuthToken } from '../services/api'
import { formatError } from '../utils/formatError'

export const Login = () => {
  const [isRegister, setIsRegister] = useState(false)
  const [registerAccessVerified, setRegisterAccessVerified] = useState(false)
  const [accessCode, setAccessCode] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const [loginData, setLoginData] = useState({
    cedula: '',
    password: ''
  })

  const [registerData, setRegisterData] = useState({
    cedula: '',
    nombres: '',
    apellidos: '',
    telefono: '',
    password: '',
    confirmPassword: ''
  })

  const resetForms = () => {
    setLoginData({ cedula: '', password: '' })
    setRegisterData({
      cedula: '',
      nombres: '',
      apellidos: '',
      telefono: '',
      password: '',
      confirmPassword: ''
    })
    setAccessCode('')
    setRegisterAccessVerified(false)
    setError('')
    setSuccess('')
  }

  const switchMode = () => {
    setIsRegister(!isRegister)
    resetForms()
  }

  const handleVerifyAccessCode = (e) => {
    e.preventDefault()
    setError('')
    if (accessCode.trim() === '1288') {
      setRegisterAccessVerified(true)
    } else {
      setError('Código de acceso incorrecto')
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!loginData.cedula.trim() || !loginData.password) {
      setError('Ingresa tu cédula y contraseña')
      return
    }

    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('username', loginData.cedula)
      params.append('password', loginData.password)

      const response = await authApi.login(params)
      setAuthToken(response.data.access_token)
      window.location.href = '/'
    } catch (err) {
      setError(formatError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!registerData.cedula.trim()) {
      setError('Ingresa tu cédula')
      return
    }
    if (!registerData.nombres.trim() || !registerData.apellidos.trim()) {
      setError('Ingresa tus nombres y apellidos')
      return
    }
    if (!registerData.telefono.trim()) {
      setError('Ingresa tu teléfono')
      return
    }
    if (registerData.password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres')
      return
    }
    if (registerData.password !== registerData.confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    setLoading(true)
    try {
      await authApi.register({
        cedula: registerData.cedula,
        nombres: registerData.nombres,
        apellidos: registerData.apellidos,
        telefono: registerData.telefono,
        password: registerData.password
      })
      setSuccess('Cuenta creada correctamente. Ahora puedes iniciar sesión.')
      setIsRegister(false)
      setRegisterAccessVerified(false)
      setLoginData({ cedula: registerData.cedula, password: '' })
    } catch (err) {
      setError(formatError(err))
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "form-input pl-11"

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-green-50/50 p-4 animate-fade-in">
      <div className="max-w-md w-full space-y-6 card !p-8 animate-scale-in">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-sena-green to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/30">
            <Shield size={32} className="text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900">
              {isRegister ? 'Crear cuenta' : 'Iniciar Sesión'}
            </h2>
            <p className="mt-2 text-sm text-gray-500 font-medium">
              Sistema de Portería SENA
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex p-1 bg-gray-100 rounded-xl">
          <button
            type="button"
            onClick={() => !isRegister || switchMode()}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              !isRegister
                ? 'bg-white text-sena-green shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Ingresar
          </button>
          <button
            type="button"
            onClick={() => isRegister || switchMode()}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              isRegister
                ? 'bg-white text-sena-green shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Registrarse
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-100 text-center font-medium animate-slide-in">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 text-green-700 text-sm p-3 rounded-xl border border-green-100 text-center font-medium animate-slide-in flex items-center justify-center gap-2">
            <CheckCircle2 size={16} />
            {success}
          </div>
        )}

        {/* Login Form */}
        {!isRegister && (
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <CreditCard size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={loginData.cedula}
                onChange={(e) => setLoginData({ ...loginData, cedula: e.target.value })}
                className={inputClass}
                placeholder="Cédula de ciudadanía"
                required
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                className={`${inputClass} pr-11`}
                placeholder="Contraseña"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-sena-green transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  Ingresar al sistema
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        )}

        {/* Access Code Verification */}
        {isRegister && !registerAccessVerified && (
          <form onSubmit={handleVerifyAccessCode} className="space-y-5">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-gray-900">Acceso restringido</h3>
              <p className="text-sm text-gray-500">
                Ingresa el código de autorización para crear una cuenta.
              </p>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                type="password"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                className={inputClass}
                placeholder="Código de acceso"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full btn-primary flex items-center justify-center gap-2 py-3"
            >
              <ArrowRight size={18} />
              Verificar código
            </button>

            <button
              type="button"
              onClick={() => switchMode()}
              className="w-full text-center text-sm text-gray-500 hover:text-sena-green transition-colors"
            >
              Volver al inicio de sesión
            </button>
          </form>
        )}

        {/* Register Form */}
        {isRegister && registerAccessVerified && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <CreditCard size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={registerData.cedula}
                onChange={(e) => setRegisterData({ ...registerData, cedula: e.target.value })}
                className={inputClass}
                placeholder="Cédula de ciudadanía"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User size={18} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  value={registerData.nombres}
                  onChange={(e) => setRegisterData({ ...registerData, nombres: e.target.value })}
                  className={inputClass}
                  placeholder="Nombres"
                  required
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User size={18} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  value={registerData.apellidos}
                  onChange={(e) => setRegisterData({ ...registerData, apellidos: e.target.value })}
                  className={inputClass}
                  placeholder="Apellidos"
                  required
                />
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Phone size={18} className="text-gray-400" />
              </div>
              <input
                type="tel"
                value={registerData.telefono}
                onChange={(e) => setRegisterData({ ...registerData, telefono: e.target.value })}
                className={inputClass}
                placeholder="Teléfono"
                required
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={registerData.password}
                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                className={`${inputClass} pr-11`}
                placeholder="Contraseña"
                required
                minLength={4}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-sena-green transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={registerData.confirmPassword}
                onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                className={inputClass}
                placeholder="Confirmar contraseña"
                required
                minLength={4}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  <UserPlus size={18} />
                  Crear cuenta
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => { setRegisterAccessVerified(false); setAccessCode('') }}
              className="w-full text-center text-sm text-gray-500 hover:text-sena-green transition-colors"
            >
              Volver a ingresar código
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
