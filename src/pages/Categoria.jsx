import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header'
import CardProduto from '../components/CardProduto'
import BlocoRedes from '../components/BlocoRedes'
import Rodape from '../components/Rodape'
import { useSite } from '../context/SiteContext'

export default function Categoria() {
  const { slug } = useParams()
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('ativos')
  const { produtos, config } = useSite()

  const catConfig = config.categorias?.find((c) => c.slug === slug)
  const nomeCategoria = catConfig?.nome || slug.charAt(0).toUpperCase() + slug.slice(1)

  const lista = produtos
    .filter((p) => p.categoria === slug)
    .filter((p) => filtro === 'todos' ? true : filtro === 'ativos' ? p.ativo : !p.ativo)
    .filter((p) =>
      busca.trim() === '' ||
      p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      p.resumo?.toLowerCase().includes(busca.toLowerCase())
    )

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <div className="w-full bg-grafite"
        style={catConfig?.imagem ? { backgroundImage: `url(${catConfig.imagem})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}>
        <div className="w-full bg-black/50">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
            <Link to="/" className="text-white/50 text-sm hover:text-white transition-colors">← Início</Link>
            <h1 className="text-white text-3xl sm:text-4xl font-bold mt-2">{nomeCategoria}</h1>
          </div>
        </div>
      </div>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10">
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)}
            placeholder={`Buscar em ${nomeCategoria}...`}
            className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-laranja" />
          <div className="flex gap-2">
            {['todos', 'ativos', 'pausados'].map((f) => (
              <button key={f} onClick={() => setFiltro(f)}
                className={`text-sm px-4 py-2 rounded-xl font-medium transition-colors ${filtro === f ? 'bg-laranja text-white' : 'bg-gray-100 text-gray-500'}`}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {lista.length === 0 ? (
          <div className="flex flex-col items-center py-20 gap-4">
            <p className="text-gray-400 text-sm">Nenhum achadinho nesta categoria ainda.</p>
            <Link to="/" className="btn-laranja text-sm py-2.5 px-6">← Voltar ao início</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {lista.map((p) => <CardProduto key={p.id} produto={p} />)}
          </div>
        )}

        <BlocoRedes />
      </main>

      <Rodape />
    </div>
  )
}
