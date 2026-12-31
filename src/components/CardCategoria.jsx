import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useSite } from '../context/SiteContext'

const cores = {
  beleza: 'bg-pink-100',
  autocuidado: 'bg-purple-100',
  treino: 'bg-blue-100',
  comida: 'bg-green-100',
  roupas: 'bg-yellow-100',
}

export default function CardCategoria({ slug, nome, total, isEditing, onChangeImagem }) {
  const { config } = useSite()
  const fileRef = useRef()
  const catConfig = config.categorias?.find((c) => c.slug === slug)
  const foto = catConfig?.imagem || ''

  function handleArquivo(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => onChangeImagem(slug, ev.target.result)
    reader.readAsDataURL(file)
  }

  const inner = (
    <>
      {foto && <div className="absolute inset-0 bg-black/40" />}
      {isEditing && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity cursor-pointer z-20"
          onClick={(e) => { e.preventDefault(); fileRef.current.click() }}
        >
          <span className="text-white text-xs font-semibold bg-black/60 px-3 py-1 rounded-full">Trocar foto</span>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleArquivo} />
        </div>
      )}
      <div className="relative z-10">
        <p className={`font-bold text-base leading-tight ${foto ? 'text-white' : 'text-grafite'}`}>{nome}</p>
        {total !== undefined && (
          <p className={`text-xs mt-0.5 ${foto ? 'text-white/80' : 'text-gray-500'}`}>{total} achadinhos</p>
        )}
      </div>
    </>
  )

  const cls = `relative rounded-2xl overflow-hidden h-32 flex items-end p-4 transition-transform ${cores[slug] || 'bg-gray-100'} ${isEditing ? 'ring-2 ring-laranja/40' : 'active:scale-95'}`
  const style = foto ? { backgroundImage: `url(${foto})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}

  if (isEditing) {
    return <div className={cls} style={style}>{inner}</div>
  }

  return (
    <Link to={`/categoria/${slug}`} className={cls} style={style}>
      {inner}
    </Link>
  )
}
