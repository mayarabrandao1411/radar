import { useState } from 'react'

function getEmbedUrl(url) {
  if (!url) return null
  // YouTube
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`
  // TikTok — não tem embed simples, retorna link direto
  return null
}

function ModalDetalhes({ produto, onClose }) {
  const fotos = [produto.imagem, ...(produto.fotos || [])].filter(Boolean)
  const videos = (produto.videos || []).filter(Boolean)
  const [fotoIdx, setFotoIdx] = useState(0)

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4"
      onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between z-10">
          <h2 className="font-bold text-grafite text-base leading-snug pr-4">{produto.nome}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-grafite text-2xl leading-none w-8 h-8 flex items-center justify-center flex-shrink-0">×</button>
        </div>

        {/* Galeria de fotos */}
        {fotos.length > 0 && (
          <div>
            <div className="bg-gray-50 flex items-center justify-center">
              <img src={fotos[fotoIdx]} alt={produto.nome}
                className="w-full h-auto max-h-[80vh] object-contain mx-auto"
                onError={(e) => { e.target.src = 'https://placehold.co/600x400/f5f5f5/cccccc?text=Foto' }} />
            </div>
            {fotos.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto">
                {fotos.map((f, i) => (
                  <button key={i} onClick={() => setFotoIdx(i)}
                    className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-colors ${i === fotoIdx ? 'border-laranja' : 'border-transparent'}`}>
                    <img src={f} alt="" className="w-full h-full object-contain bg-gray-50"
                      onError={(e) => { e.target.src = 'https://placehold.co/56x56/f5f5f5/cccccc?text=?' }} />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="p-4 flex flex-col gap-4">
          <p className="text-sm text-gray-500">{produto.resumo}</p>

          {produto.descricao && (
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{produto.descricao}</p>
          )}

          {/* Vídeos */}
          {videos.length > 0 && (
            <div className="flex flex-col gap-3">
              {videos.map((v, i) => {
                const embed = getEmbedUrl(v)
                return embed ? (
                  <div key={i} className="aspect-video rounded-xl overflow-hidden bg-black">
                    <iframe src={embed} className="w-full h-full" allowFullScreen
                      title={`Video ${i + 1}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
                  </div>
                ) : (
                  <a key={i} href={v} target="_blank" rel="noopener noreferrer"
                    className="text-sm text-laranja underline break-all">
                    Ver vídeo {i + 1} →
                  </a>
                )
              })}
            </div>
          )}

          {produto.ativo && produto.linkShopee && (
            <a href={produto.linkShopee} target="_blank" rel="noopener noreferrer"
              className="btn-laranja text-center text-sm w-full block">
              Ver na Shopee 🛍️
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default function CardProduto({ produto, onEdit }) {
  const [modalAberto, setModalAberto] = useState(false)

  return (
    <>
      <div className="card flex flex-col cursor-pointer group break-inside-avoid mb-4" onClick={() => setModalAberto(true)}>
        <div className="relative bg-gray-50">
          <img src={produto.imagem} alt={produto.nome}
            className="w-full h-auto max-h-80 object-contain group-hover:scale-[1.02] transition-transform duration-300"
            onError={(e) => { e.target.src = 'https://placehold.co/400x400/f5f5f5/cccccc?text=Foto' }} />
          {!produto.ativo && (
            <span className="absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
              Pausado
            </span>
          )}
        </div>
        <div className="p-3 flex flex-col gap-2">
          <p className="font-semibold text-grafite text-sm leading-snug">{produto.nome}</p>
          <p className="text-xs text-gray-500 line-clamp-2">{produto.resumo}</p>
          <div className="flex gap-2 mt-1">
            {produto.ativo && produto.linkShopee ? (
              <a href={produto.linkShopee} target="_blank" rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="btn-laranja text-center text-sm flex-1 block">
                Ver na Shopee 🛍️
              </a>
            ) : (
              <button disabled className="bg-gray-100 text-gray-400 font-semibold py-3 px-6 rounded-xl text-sm flex-1 cursor-not-allowed">
                Link indisponível
              </button>
            )}
            {onEdit && (
              <button onClick={(e) => { e.stopPropagation(); onEdit() }}
                className="bg-laranja text-white text-xs font-semibold px-3 py-2 rounded-xl flex-shrink-0">
                Editar
              </button>
            )}
          </div>
        </div>
      </div>

      {modalAberto && <ModalDetalhes produto={produto} onClose={() => setModalAberto(false)} />}
    </>
  )
}
