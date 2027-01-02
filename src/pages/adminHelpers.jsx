import { useRef, useEffect, useState } from 'react'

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
      canvas.width = width; canvas.height = height
      canvas.getContext('2d').drawImage(img, 0, 0, width, height)
      callback(canvas.toDataURL('image/jpeg', 0.7))
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
}

export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

export function Campo({ label, value, onChange, required, placeholder, type = 'text', multiline }) {
  return (
    <div>
      {label && <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>}
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)}
          required={required} placeholder={placeholder} rows={3}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja resize-none" />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
          required={required} placeholder={placeholder}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja" />
      )}
    </div>
  )
}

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
                Remover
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

// Lista de URLs simples (vídeos)
export function CampoLista({ label, values = [], onChange, placeholder }) {
  function atualizar(i, val) {
    const novo = [...values]; novo[i] = val; onChange(novo)
  }
  function adicionar() { onChange([...values, '']) }
  function remover(i) { onChange(values.filter((_, idx) => idx !== i)) }
  function mover(i, dir) {
    const novo = [...values]
    const j = i + dir
    if (j < 0 || j >= novo.length) return
    ;[novo[i], novo[j]] = [novo[j], novo[i]]
    onChange(novo)
  }
  return (
    <div>
      {label && <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>}
      <div className="flex flex-col gap-2">
        {values.map((v, i) => (
          <div key={i} className="flex gap-1 items-center">
            <input type="text" value={v} onChange={(e) => atualizar(i, e.target.value)}
              placeholder={placeholder}
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-laranja" />
            <button type="button" onClick={() => mover(i, -1)} className="text-gray-400 hover:text-grafite px-1 text-lg">↑</button>
            <button type="button" onClick={() => mover(i, 1)} className="text-gray-400 hover:text-grafite px-1 text-lg">↓</button>
            <button type="button" onClick={() => remover(i)} className="text-red-400 hover:text-red-600 px-1 text-lg">×</button>
          </div>
        ))}
        <button type="button" onClick={adicionar}
          className="text-xs text-laranja hover:text-laranja-escuro font-medium text-left">
          + Adicionar
        </button>
      </div>
    </div>
  )
}

// Lista de imagens com upload + URL + preview + remover (fotos extras)
export function CampoListaImagens({ label, values = [], onChange }) {
  function atualizar(i, val) {
    const novo = [...values]; novo[i] = val; onChange(novo)
  }
  function adicionar() { onChange([...values, '']) }
  function remover(i) { onChange(values.filter((_, idx) => idx !== i)) }
  function mover(i, dir) {
    const novo = [...values]
    const j = i + dir
    if (j < 0 || j >= novo.length) return
    ;[novo[i], novo[j]] = [novo[j], novo[i]]
    onChange(novo)
  }
  return (
    <div>
      {label && <label className="text-xs font-medium text-gray-600 mb-2 block">{label}</label>}
      <div className="flex flex-col gap-3">
        {values.map((v, i) => (
          <ItemImagemLista key={i} value={v}
            onChange={(val) => atualizar(i, val)}
            onRemover={() => remover(i)}
            onSubir={() => mover(i, -1)}
            onDescer={() => mover(i, 1)} />
        ))}
        <button type="button" onClick={adicionar}
          className="text-xs text-laranja hover:text-laranja-escuro font-medium text-left">
          + Adicionar foto
        </button>
      </div>
    </div>
  )
}

function ItemImagemLista({ value, onChange, onRemover, onSubir, onDescer }) {
  const ref = useRef()
  const [modo, setModo] = useState(value && !value.startsWith('data:') ? 'url' : 'upload')

  function handleFile(e) {
    const file = e.target.files[0]; if (!file) return
    comprimirImagem(file, onChange)
    e.target.value = ''
  }

  return (
    <div className="border border-gray-200 rounded-xl p-3 flex flex-col gap-2">
      {/* Abas upload / URL */}
      <div className="flex gap-1">
        <button type="button" onClick={() => setModo('upload')}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
            modo === 'upload' ? 'bg-laranja text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}>
          Enviar arquivo
        </button>
        <button type="button" onClick={() => setModo('url')}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
            modo === 'url' ? 'bg-laranja text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}>
          Usar URL
        </button>
        <div className="flex gap-1 ml-auto">
          <button type="button" onClick={onSubir} className="text-gray-400 hover:text-grafite px-1 text-lg">↑</button>
          <button type="button" onClick={onDescer} className="text-gray-400 hover:text-grafite px-1 text-lg">↓</button>
          <button type="button" onClick={onRemover} className="text-red-400 hover:text-red-600 px-1 text-lg">×</button>
        </div>
      </div>

      {modo === 'upload' && (
        <button type="button" onClick={() => ref.current.click()}
          className="text-xs bg-gray-100 hover:bg-gray-200 text-grafite px-3 py-2 rounded-lg font-medium w-fit">
          Escolher da galeria
        </button>
      )}
      {modo === 'url' && (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)}
          placeholder="Cole a URL da imagem"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-laranja" />
      )}
      <input ref={ref} type="file" accept="image/*" onChange={handleFile} className="hidden" />

      {value && (
        <div className="flex items-start gap-3">
          <img src={value} alt="preview"
            className="w-20 h-20 object-contain bg-gray-50 rounded-lg border border-gray-200 flex-shrink-0"
            onError={(e) => { e.target.style.display = 'none' }} />
          <button type="button" onClick={() => onChange('')}
            className="text-xs bg-red-50 hover:bg-red-100 text-red-500 px-3 py-2 rounded-lg font-medium">
            Remover
          </button>
        </div>
      )}
    </div>
  )
}
