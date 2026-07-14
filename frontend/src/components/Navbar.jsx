import { Link, useLocation } from 'react-router-dom'
import { Home, UserPlus, ClipboardList, Menu, X, Shield, LogOut } from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { path: '/', label: 'Inicio', icon: Home },
  { path: '/registro', label: 'Registrar Usuario', icon: UserPlus },
  { path: '/registros', label: 'Registros del Día', icon: ClipboardList }
]

export const Navbar = ({ onLogout }) => {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav className="bg-gradient-to-r from-sena-green via-green-600 to-emerald-600 shadow-xl shadow-green-900/20 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-xl border border-white/30 group-hover:bg-white/30 transition-all duration-300 group-hover:scale-105">
              <Shield className="text-white" size={24} />
            </div>
            <div>
              <span className="text-white font-bold text-lg tracking-wide block leading-tight">
                Portería SENA
              </span>
              <span className="text-green-200 text-[10px] font-medium tracking-widest uppercase">
                Control de acceso
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-sena-green shadow-lg shadow-black/10 scale-[1.02]'
                      : 'text-white/90 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              )
            })}
            
            {/* Botón de Cerrar Sesión (Desktop) */}
            <button
              onClick={onLogout}
              className="ml-4 flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-red-100 hover:bg-red-500/20 hover:text-white transition-all duration-200 border border-transparent hover:border-red-500/30"
              title="Cerrar sesión"
            >
              <LogOut size={18} />
              Salir
            </button>
          </div>

          <button
            className="md:hidden text-white p-2 hover:bg-white/15 rounded-xl transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`md:hidden overflow-hidden transition-all duration-300 ${mobileOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="bg-green-700/50 backdrop-blur-sm px-4 pb-4 pt-2 space-y-1 border-t border-white/10">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-sena-green shadow-lg'
                    : 'text-white hover:bg-white/15'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            )
          })}
          
          {/* Botón de Cerrar Sesión (Mobile) */}
          <div className="pt-2 mt-2 border-t border-white/10">
            <button
              onClick={() => {
                setMobileOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-red-100 hover:bg-red-500/20 transition-all duration-200"
            >
              <LogOut size={18} />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
