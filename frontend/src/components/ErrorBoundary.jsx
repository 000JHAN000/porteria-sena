import { Component } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-red-50/50 p-4">
          <div className="max-w-md w-full card !p-8 text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center">
              <AlertTriangle size={32} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Algo salió mal</h2>
              <p className="mt-2 text-sm text-gray-500">
                Ocurrió un error inesperado en la aplicación.
              </p>
            </div>
            {this.state.error && (
              <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl break-words text-left">
                {this.state.error.toString()}
              </div>
            )}
            <button
              onClick={() => window.location.reload()}
              className="w-full btn-danger flex items-center justify-center gap-2"
            >
              <RefreshCw size={18} />
              Recargar página
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
