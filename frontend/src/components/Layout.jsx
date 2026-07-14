import { Navbar } from './Navbar'
import { Shield } from 'lucide-react'

export const Layout = ({ children, onLogout }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onLogout={onLogout} />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {children}
      </main>
      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-100 py-6 mt-auto">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Shield size={16} className="text-sena-green" />
            <span>Sistema de Portería SENA © {new Date().getFullYear()}</span>
          </div>
          <p className="text-xs text-gray-400">
            Control de ingreso y salida de dispositivos tecnológicos
          </p>
        </div>
      </footer>
    </div>
  )
}
