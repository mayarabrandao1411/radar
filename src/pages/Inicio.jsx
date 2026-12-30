import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import CardCategoria from '../components/CardCategoria'
import CardProduto from '../components/CardProduto'
import BlocoRedes from '../components/BlocoRedes'
import Rodape from '../components/Rodape'
import { useSite } from '../context/SiteContext'

const categorias = [
  { slug: 'beleza', nome: 'Beleza' },
  { slug: 'autocuidado', nome: 'Autocuidado' },
  { slug: 'treino', nome: 'Treino' },
  { slug: 'comida', nome: 'Comida' },
  { slug: 'roupas', nome: 'Roupas' },
]

export default function Inicio() {
  const [busca, setBusca] = useState('')
  const navigate = useNavigate()
  const { config, produtos, destaqueIds } = useSite()

  const destaques = destaqueIds
    .map((id) => produtos.find((p) => p.id === id && p.ativo))
    .filter(Boolean)

  const resultadosBusca = busca.trim()
    ? produtos.filter((p) =>
        p.ativo &&
        (p.nome.toLowerCase().includes(busca.toLowerCase()) ||
          p.resumo.toLowerCase().includes(busca.toLowerCase()))
      )
    : []

  function handleBusca(e) {
    e.preventDefault()
    const cat = categorias.find((c) => c.nome.toLowerCase().includes(busca.toLowerCase()))
    if (cat) navigate(`/${cat.slug}`)
  }

  const banner = config.banners?.[0]

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      {/* Banner hero */}
      <section
        className="w-full min-h-[280px] sm:min-h-[360px] flex items-end relative overflow-hidden"
        style={
          banner?.imagem
            ? { backgroundImage: `url(${banner.imagem})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { background: 'linear-gradient(135deg, #18181B 0%, #EA580C 100%)' }
        }
      >
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 pb-10 pt-16">
          <p className="text-white/60 text-sm font-medium mb-1 tracking-wide uppercase">{config.subtitulo}</p>
          <h1 className="text-white text-3xl sm:text-5xl font-bold leading-tight">
            {banner?.titulo || config.nome}
          </h1>
          {banner?.subtitulo && (
            <p className="text-white/80 text-base mt-2 max-w-lg">{banner.subtitulo}</p>
          )}
          <form onSubmit={handleBusca} className="flex gap-2 mt-6 max-w-lg">
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar achadinho..."
              className="flex-1 bg-white/95 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-laranja"
            />
            <button type="submit" className="btn-laranja px-6">Buscar</button>
          </form>
        </div>
      </section>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10">

        {resultadosBusca.length > 0 && (
          <section className="mb-12">
            <h2 className="font-bold text-grafite text-xl mb-5">Resultados para "{busca}"</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {resultadosBusca.map((p) => <CardProduto key={p.id} produto={p} />)}
            </div>
          </section>
        )}

        {busca.trim() === '' && (
          <>
            <section className="mb-12">
              <h2 className="font-bold text-grafite text-xl mb-5">Explorar por categoria</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {categorias.map((cat) => (
                  <CardCategoria
                    key={cat.slug}
                    slug={cat.slug}
                    nome={cat.nome}
                    total={produtos.filter((p) => p.categoria === cat.slug && p.ativo).length}
                  />
                ))}
              </div>
            </section>

            {destaques.length > 0 && (
              <section className="mb-12">
                <h2 className="font-bold text-grafite text-xl mb-5">Destaques da semana</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {destaques.map((p) => <CardProduto key={p.id} produto={p} />)}
                </div>
              </section>
            )}

            <BlocoRedes />
          </>
        )}
      </main>

      <Rodape />
    </div>
  )
}
