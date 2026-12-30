import { useRef } from 'react'

export default function CardProduto({ produto, isEditing, onChange }) {
  const fileRef = useRef()

  function handleImagem(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => onChange('imagem', ev.target.result)
    reader.readAsDataURL(file)
  }

  if (isEditing) {
    return (
      <div className="card flex flex-col ring-2 ring-laranja/40 relative">
        <div className="relative group cursor-pointer" onClick={() => fileRef.current.click()}>
          <img
            src={produto.imagem}
            alt={produto.nome}
            className="w-full h-44 object-cover"
            onError={(e) => { e.target.src = 'https://placehold.co/400x300/f97316/ffffff?text=Foto' }}
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-white text-xs font-semibold bg-black/60 px-3 py-1 rounded-full">Trocar foto</span>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImagem} />
        </div>
        <div className="p-3 flex flex-col flex-1 gap-2">
          <input
            type="text"
            value={produto.nome}
            onChange={(e) => onChange('nome', e.target.value)}
            className="font-semibold text-grafite text-sm bg-yellow-50 border border-yellow-300 rounded px-1 outline-none focus:border-laranja"
          />
          <input
            type="text"
            value={produto.resumo}
            onChange={(e) => onChange('resumo', e.target.value)}
            className="text-xs text-gray-500 bg-yellow-50 border border-yellow-300 rounded px-1 outline-none focus:border-laranja"
          />
          <input
            type="url"
            value={produto.linkShopee}
            onChange={(e) => onChange('linkShopee', e.target.value)}
            placeholder="Link Shopee"
            className="text-xs text-laranja bg-yellow-50 border border-yellow-300 rounded px-1 outline-none focus:border-laranja"
          />
          <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer">
            <input type="checkbox" checked={produto.ativo} onChange={(e) => onChange('ativo', e.target.checked)} className="accent-laranja" />
            Ativo
          </label>
        </div>
        <span className="absolute top-2 left-2 text-xs bg-laranja text-white px-2 py-0.5 rounded-full font-semibold">editando</span>
      </div>
    )
  }

  return (
    <div className="card flex flex-col">
      <div className="relative">
        <img
          src={produto.imagem}
          alt={produto.nome}
          className="w-full h-44 object-cover"
          onError={(e) => { e.target.src = 'https://placehold.co/400x300/f97316/ffffff?text=Achadinho' }}
        />
        <span className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full ${produto.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
          {produto.ativo ? 'Ativo' : 'Pausado'}
        </span>
      </div>
      <div className="p-3 flex flex-col flex-1 gap-2">
        <p className="font-semibold text-grafite text-sm leading-snug">{produto.nome}</p>
        <p className="text-xs text-gray-500 flex-1">{produto.resumo}</p>
        {produto.ativo ? (
          <a href={produto.linkShopee} target="_blank" rel="noopener noreferrer"
            className="btn-laranja text-center text-sm w-full block">
            Ver na Shopee 🛍️
          </a>
        ) : (
          <button disabled className="bg-gray-100 text-gray-400 font-semibold py-3 px-6 rounded-xl text-sm w-full cursor-not-allowed">
            Link indisponível
          </button>
        )}
      </div>
    </div>
  )
}
