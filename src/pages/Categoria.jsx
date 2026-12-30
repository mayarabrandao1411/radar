import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import CardProduto from '../components/CardProduto'
import BlocoRedes from '../components/BlocoRedes'
import Rodape from '../components/Rodape'
import { useSite } from '../context/SiteContext'

const nomes = {
  beleza: 'Beleza',
  autocuidado: 'Autocuidado',
  treino: 'Treino',
  comida: 'Comida',
  roupas: 'Roupas',
}

export default function Categoria({ slug }) {
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('ativos')
  const { produtos } = useSite()

  const lista = produtos
    .filter((p) => p.categoria === slug)
    .filter((p) => filtro === 'todos' ? true : filtro === 'ativos' ? p.ativo : !p.ativo)
    .filter((p) =>
      busca.trim() === '' ||
      p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      p.resumo.toLowerCase().includes(busca.toLowerCase())
    )

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <div className="w-full bg-grafite">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
          <Link to="/" className="text-white/50 text-sm hover:text-white transition-colors">← Início</Link>
          <h1 className="text-white text-3xl sm:text-4xl font-bold mt-2">{nomes[slug]}</h1>
        </div>
      </div>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10">
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={`Buscar em ${nomes[slug]}...`}
            className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-laranja"
          />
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
          <p className="text-gray-400 py-16 text-sm">Nenhum achadinho encontrado.</p>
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
