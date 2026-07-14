import { Link } from 'react-router-dom'
import { UserPlus, ClipboardList, Users, LogOut, Shield, ArrowRight, Activity } from 'lucide-react'
import { useDailyRecords } from '../hooks/useDailyRecords'
import { useUsers } from '../hooks/useUsers'
import { useMemo } from 'react'

export const Home = () => {
  const today = useMemo(() => new Date().toISOString().split('T')[0], [])
  const { records } = useDailyRecords({ record_date: today })
  const { users } = useUsers()

  const totalEntries = records.length
  const pendingExits = records.filter(r => !r.exit_time).length
  const completedExits = records.filter(r => r.exit_time).length

  const stats = [
    { 
      label: 'Usuarios registrados', 
      value: users.length, 
      icon: Users, 
      gradient: 'from-violet-500 to-purple-600',
      shadow: 'shadow-violet-500/25',
      bg: 'bg-violet-50'
    },
    { 
      label: 'Entradas hoy', 
      value: totalEntries, 
      icon: Activity, 
      gradient: 'from-blue-500 to-cyan-500',
      shadow: 'shadow-blue-500/25',
      bg: 'bg-blue-50'
    },
    { 
      label: 'Salidas pendientes', 
      value: pendingExits, 
      icon: LogOut, 
      gradient: 'from-amber-500 to-orange-500',
      shadow: 'shadow-amber-500/25',
      bg: 'bg-amber-50'
    }
  ]

  const cards = [
    {
      title: 'Registrar Usuario',
      description: 'Crea un nuevo usuario y registra sus dispositivos tecnológicos para el control de portería.',
      icon: UserPlus,
      path: '/registro',
      gradient: 'from-blue-500 to-indigo-600',
      shadow: 'shadow-blue-500/20',
      iconBg: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Registros del Día',
      description: 'Gestiona las entradas y salidas del día con foto del dispositivo y búsqueda rápida.',
      icon: ClipboardList,
      path: '/registros',
      gradient: 'from-sena-green to-emerald-600',
      shadow: 'shadow-green-500/20',
      iconBg: 'bg-green-50 text-green-600'
    }
  ]

  return (
    <div className="space-y-10">
      {/* Hero section */}
      <div className="text-center space-y-4 py-4">
        <div className="inline-flex items-center gap-2 bg-sena-green/10 text-sena-green px-4 py-2 rounded-full text-sm font-semibold animate-fade-in">
          <Shield size={16} />
          Sistema activo
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
          Sistema de{' '}
          <span className="bg-gradient-to-r from-sena-green to-emerald-500 bg-clip-text text-transparent">
            Portería
          </span>
        </h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto leading-relaxed">
          Control de ingreso y salida de dispositivos tecnológicos para la portería del <strong className="text-gray-700">SENA</strong>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="card flex items-center gap-4 animate-scale-in" style={{ animationDelay: `${index * 100}ms` }}>
              <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${stat.gradient} shadow-lg ${stat.shadow}`}>
                <Icon size={24} className="text-white" />
              </div>
              <div>
                <p className="text-3xl font-extrabold text-gray-900">{stat.value}</p>
                <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Action cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card, index) => {
          const Icon = card.icon
          return (
            <Link
              key={index}
              to={card.path}
              className="card group hover:shadow-2xl hover:shadow-gray-300/40 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex items-start gap-5">
                <div className={`p-4 rounded-2xl ${card.iconBg} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={28} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-bold text-gray-900">{card.title}</h2>
                    <ArrowRight size={20} className="text-gray-300 group-hover:text-sena-green group-hover:translate-x-1 transition-all duration-300" />
                  </div>
                  <p className="text-gray-500 leading-relaxed">{card.description}</p>
                </div>
              </div>
              <div className={`h-1 bg-gradient-to-r ${card.gradient} rounded-full mt-5 w-0 group-hover:w-full transition-all duration-500`}></div>
            </Link>
          )
        })}
      </div>

      {/* Quick info */}
      {records.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Activity size={20} className="text-sena-green" />
            Resumen del día
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-gray-900">{totalEntries}</p>
              <p className="text-xs text-gray-500 font-medium">Total entradas</p>
            </div>
            <div className="bg-green-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{completedExits}</p>
              <p className="text-xs text-gray-500 font-medium">Salidas completadas</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-amber-600">{pendingExits}</p>
              <p className="text-xs text-gray-500 font-medium">Pendientes</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{users.length}</p>
              <p className="text-xs text-gray-500 font-medium">Usuarios totales</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
