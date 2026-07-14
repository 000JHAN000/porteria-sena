import { useRef, useState, useEffect } from 'react'
import { Camera, RefreshCw, Check, X, AlertCircle } from 'lucide-react'

export const CameraCapture = ({ onCapture, onCancel }) => {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [stream, setStream] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    startCamera()
    return () => {
      stopCamera()
    }
  }, [])

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
    } catch (err) {
      setError('No se pudo acceder a la cámara. Verifica los permisos del navegador.')
    }
  }

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
    }
  }

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const imageData = canvas.toDataURL('image/jpeg', 0.9)
    setPhoto(imageData)
    stopCamera()
  }

  const retakePhoto = () => {
    setPhoto(null)
    startCamera()
  }

  const confirmPhoto = () => {
    if (photo) {
      fetch(photo)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], `device_${Date.now()}.jpg`, { type: 'image/jpeg' })
          onCapture(file, photo)
        })
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-3">
            <div className="p-2 bg-sena-green/10 rounded-xl">
              <Camera size={20} className="text-sena-green" />
            </div>
            Capturar foto del dispositivo
          </h3>
          <button 
            onClick={() => { stopCamera(); onCancel(); }} 
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
          >
            <X size={22} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-4 flex items-center gap-3 border border-red-100">
              <AlertCircle size={20} />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <div className="relative bg-gray-900 rounded-2xl overflow-hidden aspect-video flex items-center justify-center shadow-inner">
            {!photo ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                {/* Viewfinder overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-4 left-4 w-12 h-12 border-l-2 border-t-2 border-white/50 rounded-tl-lg"></div>
                  <div className="absolute top-4 right-4 w-12 h-12 border-r-2 border-t-2 border-white/50 rounded-tr-lg"></div>
                  <div className="absolute bottom-4 left-4 w-12 h-12 border-l-2 border-b-2 border-white/50 rounded-bl-lg"></div>
                  <div className="absolute bottom-4 right-4 w-12 h-12 border-r-2 border-b-2 border-white/50 rounded-br-lg"></div>
                </div>
              </>
            ) : (
              <img src={photo} alt="Captura del dispositivo" className="w-full h-full object-contain" />
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          {/* Actions */}
          <div className="flex justify-center gap-4 mt-6">
            {!photo ? (
              <button 
                onClick={takePhoto} 
                className="btn-primary flex items-center gap-2 py-3 px-8 text-base"
                disabled={!!error}
              >
                <Camera size={20} />
                Tomar foto
              </button>
            ) : (
              <>
                <button onClick={retakePhoto} className="btn-secondary flex items-center gap-2 py-3 px-6">
                  <RefreshCw size={18} />
                  Volver a tomar
                </button>
                <button onClick={confirmPhoto} className="btn-primary flex items-center gap-2 py-3 px-6">
                  <Check size={18} />
                  Confirmar foto
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
