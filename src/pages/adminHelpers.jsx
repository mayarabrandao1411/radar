import { useRef, useCallback, useEffect, useState } from 'react'

// Comprime imagem para max 800px e qualidade 0.7 antes de salvar
export function comprimirImagem(file, callback) {
  const reader = new FileReader()
  reader.onload = (ev) => {
    const img = new Image()
    img.onload = () => {
      const MAX = 800
      let { width, height } = img
      if (width > MAX || height > MAX) {
        if (width > height) { height = Math.round((height * MAX) / width); width = MAX }
        else { width = Math.round((width * MAX) / height); height = MAX }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d').drawImage(img, 0, 0, width, height)
      callback(canvas.toDataURL('image/jpeg', 0.7))
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
}

// Hook de debounce: retorna valor atrasado
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

// Campo de texto com label
export function Campo({ label, value, onChange, required, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        required={required} placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja" />
    </div>
  )
}

// Campo de imagem: URL ou upload com compressão, botão Remover
export function CampoImagem({ label, value, onChange, preview }) {
  const ref = useRef()
  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    comprimirImagem(file, onChange)
    e.target.value = ''
  }
  return (
    <div>
      {label && <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>}
      <div className="flex gap-2 items-start">
        <div className="flex-1 flex flex-col gap-2">
          <input type="text" value={value} onChange={(e) => onChange(e.target.value)}
            placeholder="Cole uma URL ou faça upload"
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja" />
          <div className="flex gap-2">
            <button type="button" onClick={() => ref.current.click()}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-grafite px-3 py-2 rounded-lg font-medium">
              Trocar foto
            </button>
            {value && (
              <button type="button" onClick={() => onChange('')}
                className="text-xs bg-red-50 hover:bg-red-100 text-red-500 px-3 py-2 rounded-lg font-medium">
                Remover foto
              </button>
            )}
          </div>
          <input ref={ref} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </div>
        {preview && value && (
          <img src={value} alt="preview" className="w-20 h-20 object-cover rounded-xl border border-gray-200 flex-shrink-0"
            onError={(e) => { e.target.style.display = 'none' }} />
        )}
      </div>
    </div>
  )
}
