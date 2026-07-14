import { CheckCircle, XCircle, X } from 'lucide-react'
import { useEffect } from 'react'

export const Toast = ({ message, type = 'success', onClose, duration = 4000 }) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration)
      return () => clearTimeout(timer)
    }
  }, [duration, onClose])

  const config = {
    success: {
      bg: 'bg-gradient-to-r from-green-500 to-emerald-600',
      icon: CheckCircle,
      shadow: 'shadow-green-500/30'
    },
    error: {
      bg: 'bg-gradient-to-r from-red-500 to-rose-600',
      icon: XCircle,
      shadow: 'shadow-red-500/30'
    }
  }

  const { bg, icon: Icon, shadow } = config[type] || config.success

  return (
    <div className={`fixed top-6 right-6 z-[100] flex items-center gap-3 ${bg} text-white 
                     px-5 py-3.5 rounded-2xl shadow-xl ${shadow} animate-slide-in 
                     backdrop-blur-sm max-w-sm`}>
      <Icon size={20} className="flex-shrink-0" />
      <span className="font-medium text-sm leading-tight">{message}</span>
      <button onClick={onClose} className="hover:bg-white/20 rounded-lg p-1.5 transition-colors flex-shrink-0 ml-1">
        <X size={14} />
      </button>
    </div>
  )
}
