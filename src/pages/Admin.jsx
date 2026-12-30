/**
 * ADMIN — /admin
 * Senha via VITE_ADMIN_PASS no .env. Para segurança real use Supabase Auth + RLS.
 */
import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useSite } from '../context/SiteContext'
import CardProduto from '../components/CardProduto'
import CardCategoria from '../components/CardCategoria'
import BlocoRedes from '../components/BlocoRedes'
import Rodape from '../components/Rodape'
import Header from '../components/Header'

const SENHA = import.meta.env.VITE_ADMIN_PASS
const SESSION_KEY = 'radar_admin_ok'
const SLUGS = ['beleza', 'autocuidado', 'treino', 'comida', 'roupas']
const NOMES = { beleza: 'Beleza', autocuidado: 'Autocuidado', treino: 'Treino', comida: 'Comida', roupas: 'Roupas' }

function TelaLogin({ onLogin }) {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(false)
  function submit(e) {
    e.preventDefault()
    if (senha === SENHA) { sessionStorage.setItem(SESSION_KEY, '1'); onLogin() }
    else { setErro(true); setSenha('') }
  }
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-sm p-8">
        <div className="text-center mb-6">
          <img src="/logo-radar-util.png" alt="Logo" className="w-16 h-16 rounded-full mx-auto mb-3 border-2 border-laranja" />
          <p className="font-bold text-grafite">Área Admin</p>
          <p className="text-xs text-gray-400 mt-1">Radar Útil | Achadinhos</p>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <input type="password" value={senha}
            onChange={(e) => { setSenha(e.target.value); setErro(false) }}
            placeholder="Senha de acesso" autoFocus
            className={`border rounded-xl px-4 py-3 text-sm focus:outline-none ${erro ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-laranja'}`} />
          {erro && <p className="text-xs text-red-500 text-center">Senha incorreta.</p>}
          <button type="submit" className="btn-laranja">Entrar</button>
        </form>
        <p className="text-center mt-4">
          <Link to="/" className="text-xs text-gray-400 underline">← Voltar ao site</Link>
        </p>
      </div>
    </div>
  )
}

export default function Admin() {
  const [auth, setAuth] = useState(() => sessionStorage.getItem(SESSION_KEY) === '1')
  if (!auth) return <TelaLogin onLogin={() => setAuth(true)} />
  return <Painel onLogout={() => { sessionStorage.removeItem(SESSION_KEY); setAuth(false) }} />
}

function Painel({ onLogout }) {
  const [aba, setAba] = useState('editor')
  const abas = [
    { id: 'editor', label: '✏️ Editor Visual' },
    { id: 'produtos', label: 'Produtos' },
    { id: 'config', label: 'Configurações' },
  ]
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-grafite text-white px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo-radar-util.png" alt="Logo" className="w-8 h-8 rounded-full" />
          <span className="font-bold text-sm">Admin — Radar Útil</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-xs text-gray-300 hover:text-white underline">Ver site</Link>
          <button onClick={onLogout} className="text-xs text-gray-400 hover:text-white underline">Sair</button>
        </div>
      </header>
      <div className="bg-white border-b border-gray-200 px-4 sm:px-8 flex gap-1 overflow-x-auto">
        {abas.map((a) => (
          <button key={a.id} onClick={() => setAba(a.id)}
            className={`text-sm font-medium px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${aba === a.id ? 'border-laranja text-laranja' : 'border-transparent text-gray-500 hover:text-grafite'}`}>
            {a.label}
          </button>
        ))}
      </div>
      <div className={aba === 'editor' ? '' : 'px-4 sm:px-8 py-6'}>
        {aba === 'editor' && <EditorVisual />}
        {aba === 'produtos' && <AbaProdutos />}
        {aba === 'config' && <AbaConfig />}
      </div>
    </div>
  )
}

function EditorVisual() {
  const { config, setConfig, produtos, salvarProduto, destaqueIds } = useSite()
  const [pagina, setPagina] = useState('inicio')
  const bannerRef = useRef()

  function editConfig(campo, valor) {
    setConfig((c) => ({ ...c, [campo]: valor }))
  }

  function editBanner(campo, valor) {
    setConfig((c) => ({ ...c, banners: [{ ...(c.banners?.[0] || {}), [campo]: valor }] }))
  }

  function editCategoria(slug, imagem) {
    setConfig((c) => {
      const cats = SLUGS.map((s) => {
        const ex = c.categorias?.find((x) => x.slug === s) || { slug: s, nome: NOMES[s], imagem: '' }
        return s === slug ? { ...ex, imagem } : ex
      })
      return { ...c, categorias: cats }
    })
  }

  function editProduto(id, campo, valor) {
    const p = produtos.find((x) => x.id === id)
    if (p) salvarProduto({ ...p, [campo]: valor })
  }

  function handleBannerFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const r = new FileReader()
    r.onload = (ev) => editBanner('imagem', ev.target.result)
    r.readAsDataURL(file)
  }

  const banner = config.banners?.[0] || {}
  const destaques = destaqueIds.map((id) => produtos.find((p) => p.id === id && p.ativo)).filter(Boolean)
  const listaCat = pagina !== 'inicio' ? produtos.filter((p) => p.categoria === pagina && p.ativo) : []

  return (
    <div className="flex flex-col lg:flex-row" style={{ height: 'calc(100vh - 105px)' }}>
      {/* Nav lateral */}
      <div className="lg:w-48 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 flex lg:flex-col gap-1 p-3 overflow-x-auto lg:overflow-y-auto flex-shrink-0">
        <p className="hidden lg:block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 px-2">Páginas</p>
        {[{ id: 'inicio', label: 'Início' }, ...SLUGS.map((s) => ({ id: s, label: NOMES[s] }))].map((p) => (
          <button key={p.id} onClick={() => setPagina(p.id)}
            className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors whitespace-nowrap text-left ${pagina === p.id ? 'bg-laranja text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            {p.label}
          </button>
        ))}
        <div className="hidden lg:block mt-auto pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-400 px-2 leading-relaxed">Clique nos elementos para editar inline</p>
        </div>
      </div>

      {/* Preview */}
      <div className="flex-1 overflow-y-auto bg-gray-100">
        <div className="bg-white min-h-full">
          <Header isEditing onEdit={editConfig} />

          {pagina === 'inicio' && (
            <>
              {/* Banner clicável para trocar foto */}
              <section
                className="w-full min-h-[280px] sm:min-h-[360px] flex items-end relative overflow-hidden group cursor-pointer"
                style={banner.imagem
                  ? { backgroundImage: `url(${banner.imagem})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                  : { background: 'linear-gradient(135deg, #18181B 0%, #EA580C 100%)' }}
                onClick={() => bannerRef.current.click()}
              >
                <div className="absolute inset-0 bg-black/45" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                  <span className="bg-black/60 text-white text-sm font-semibold px-4 py-2 rounded-full">Clique para trocar a foto</span>
                </div>
                <input ref={bannerRef} type="file" accept="image/*" className="hidden" onChange={handleBannerFile} />
                <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 pb-10 pt-16" onClick={(e) => e.stopPropagation()}>
                  <p className="text-white/60 text-sm font-medium mb-1 uppercase tracking-wide">{config.subtitulo}</p>
                  <input type="text" value={banner.titulo || config.nome} onChange={(e) => editBanner('titulo', e.target.value)}
                    className="text-white text-3xl sm:text-4xl font-bold leading-tight bg-transparent border-b-2 border-white/30 focus:border-white outline-none w-full block" />
                  <input type="text" value={banner.subtitulo || ''} onChange={(e) => editBanner('subtitulo', e.target.value)}
                    placeholder="Subtítulo do banner..."
                    className="text-white/80 text-base mt-2 bg-transparent border-b border-white/20 focus:border-white outline-none w-full max-w-lg block placeholder-white/40" />
                </div>
              </section>

              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
                <h2 className="font-bold text-grafite text-xl mb-5">Explorar por categoria</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
                  {SLUGS.map((s) => (
                    <CardCategoria key={s} slug={s} nome={NOMES[s]}
                      total={produtos.filter((p) => p.categoria === s && p.ativo).length}
                      isEditing onChangeImagem={editCategoria} />
                  ))}
                </div>

                {destaques.length > 0 && (
                  <>
                    <h2 className="font-bold text-grafite text-xl mb-5">Destaques da semana</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
                      {destaques.map((p) => (
                        <CardProduto key={p.id} produto={p} isEditing
                          onChange={(campo, valor) => editProduto(p.id, campo, valor)} />
                      ))}
                    </div>
                  </>
                )}

                <BlocoRedes isEditing onEdit={editConfig} />
              </div>
            </>
          )}

          {pagina !== 'inicio' && (
            <>
              <div className="w-full bg-grafite">
                <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
                  <button onClick={() => setPagina('inicio')} className="text-white/50 text-sm hover:text-white">← Início</button>
                  <h1 className="text-white text-3xl sm:text-4xl font-bold mt-2">{NOMES[pagina]}</h1>
                </div>
              </div>
              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
                {listaCat.length === 0
                  ? <p className="text-gray-400 py-16 text-sm">Nenhum produto ativo. Adicione na aba Produtos.</p>
                  : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
                      {listaCat.map((p) => (
                        <CardProduto key={p.id} produto={p} isEditing
                          onChange={(campo, valor) => editProduto(p.id, campo, valor)} />
                      ))}
                    </div>
                  )}
                <BlocoRedes isEditing onEdit={editConfig} />
              </div>
            </>
          )}

          <Rodape isEditing />
        </div>
      </div>
    </div>
  )
}

const VAZIO = { id: null, nome: '', categoria: 'beleza', resumo: '', imagem: '', linkShopee: '', ativo: true, atualizadoEm: new Date().toISOString().split('T')[0] }

function AbaProdutos() {
  const { produtos, salvarProduto, toggleAtivoProduto } = useSite()
  const [filtroCategoria, setFiltroCategoria] = useState('todas')
  const [filtroStatus, setFiltroStatus] = useState('todos')
  const [busca, setBusca] = useState('')
  const [modal, setModal] = useState(null)

  const lista = produtos
    .filter((p) => filtroCategoria === 'todas' || p.categoria === filtroCategoria)
    .filter((p) => filtroStatus === 'todos' ? true : filtroStatus === 'ativos' ? p.ativo : !p.ativo)
    .filter((p) => busca.trim() === '' || p.nome.toLowerCase().includes(busca.toLowerCase()))

  const totalAtivos = produtos.filter((p) => p.ativo).length

  function handleSalvar(e) {
    e.preventDefault()
    salvarProduto({ ...modal, id: modal.id ?? Date.now(), atualizadoEm: new Date().toISOString().split('T')[0] })
    setModal(null)
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[['Ativos', totalAtivos, 'text-laranja'], ['Total', produtos.length, 'text-grafite'], ['Pausados', produtos.length - totalAtivos, 'text-gray-400']].map(([l, v, c]) => (
          <div key={l} className="card p-4 text-center">
            <p className={`text-2xl font-bold ${c}`}>{v}</p>
            <p className="text-xs text-gray-500">{l}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar..."
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-laranja" />
        <select value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-laranja">
          <option value="todas">Todas</option>
          {SLUGS.map((c) => <option key={c} value={c}>{NOMES[c]}</option>)}
        </select>
        <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-laranja">
          <option value="todos">Todos</option>
          <option value="ativos">Ativos</option>
          <option value="pausados">Pausados</option>
        </select>
        <button onClick={() => setModal({ ...VAZIO })} className="ml-auto btn-laranja text-sm py-2 px-4">+ Novo produto</button>
      </div>

      <div className="flex flex-col gap-3">
        {lista.map((p) => (
          <div key={p.id} className="card p-3 flex items-center gap-3">
            <img src={p.imagem} alt={p.nome} className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
              onError={(e) => { e.target.src = 'https://placehold.co/56x56/f97316/ffffff?text=?' }} />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-grafite truncate">{p.nome}</p>
              <p className="text-xs text-gray-400 capitalize">{p.categoria} · {p.atualizadoEm}</p>
              <p className="text-xs text-gray-400 truncate">{p.linkShopee}</p>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${p.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
              {p.ativo ? 'Ativo' : 'Pausado'}
            </span>
            <div className="flex flex-col gap-1.5 flex-shrink-0">
              <button onClick={() => setModal({ ...p })}
                className="text-xs bg-gray-100 hover:bg-gray-200 text-grafite px-3 py-1.5 rounded-lg font-medium">Editar</button>
              <button onClick={() => toggleAtivoProduto(p.id)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium ${p.ativo ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                {p.ativo ? 'Pausar' : 'Ativar'}
              </button>
            </div>
          </div>
        ))}
        {lista.length === 0 && <p className="text-center text-gray-400 py-10 text-sm">Nenhum produto encontrado.</p>}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-grafite">{modal.id ? 'Editar produto' : 'Novo produto'}</h2>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-grafite text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSalvar} className="p-4 flex flex-col gap-3">
              <Campo label="Nome" value={modal.nome} onChange={(v) => setModal((m) => ({ ...m, nome: v }))} required />
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Categoria</label>
                <select value={modal.categoria} onChange={(e) => setModal((m) => ({ ...m, categoria: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja">
                  {SLUGS.map((c) => <option key={c} value={c}>{NOMES[c]}</option>)}
                </select>
              </div>
              <Campo label="Resumo" value={modal.resumo} onChange={(v) => setModal((m) => ({ ...m, resumo: v }))} required />
              <CampoImagem label="Foto do produto" value={modal.imagem} onChange={(v) => setModal((m) => ({ ...m, imagem: v }))} />
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">
                  Link Shopee <span className="text-laranja font-normal">← troque aqui quando expirar</span>
                </label>
                <input type="url" value={modal.linkShopee} onChange={(e) => setModal((m) => ({ ...m, linkShopee: e.target.value }))}
                  placeholder="https://shope.ee/..." required
                  className="w-full border border-laranja/40 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja" />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={modal.ativo} onChange={(e) => setModal((m) => ({ ...m, ativo: e.target.checked }))} className="w-4 h-4 accent-laranja" />
                Produto ativo
              </label>
              <button type="submit" className="btn-laranja mt-2">Salvar produto</button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

function AbaConfig() {
  const { config, setConfig } = useSite()
  const [local, setLocal] = useState(config)
  const [salvo, setSalvo] = useState(false)

  function atualizar(campo, valor) { setLocal((c) => ({ ...c, [campo]: valor })) }
  function atualizarBanner(campo, valor) {
    setLocal((c) => ({ ...c, banners: [{ ...(c.banners?.[0] || {}), [campo]: valor }] }))
  }

  function salvar() {
    setConfig(local)
    setSalvo(true)
    setTimeout(() => setSalvo(false), 2000)
  }

  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <div>
        <h2 className="font-bold text-grafite text-lg mb-1">Configurações do site</h2>
        <p className="text-sm text-gray-500 mb-2">Alterações salvas aqui refletem no site imediatamente.</p>
      </div>
      <CampoImagem label="Logo do site" value={local.logo || ''} onChange={(v) => atualizar('logo', v)} preview />
      <Campo label="Nome do site" value={local.nome} onChange={(v) => atualizar('nome', v)} required />
      <Campo label="Subtítulo" value={local.subtitulo} onChange={(v) => atualizar('subtitulo', v)} />
      <Campo label="Bio" value={local.bio} onChange={(v) => atualizar('bio', v)} />
      <div className="border-t border-gray-100 pt-4 flex flex-col gap-3">
        <p className="font-semibold text-grafite text-sm">Redes sociais</p>
        <Campo label="Instagram" value={local.instagram} onChange={(v) => atualizar('instagram', v)} placeholder="https://instagram.com/..." />
        <Campo label="TikTok" value={local.tiktok} onChange={(v) => atualizar('tiktok', v)} placeholder="https://tiktok.com/@..." />
        <Campo label="Texto do bloco de redes" value={local.redesTexto} onChange={(v) => atualizar('redesTexto', v)} />
      </div>
      <div className="border-t border-gray-100 pt-4 flex flex-col gap-3">
        <p className="font-semibold text-grafite text-sm">Banner principal</p>
        <CampoImagem label="Foto do banner" value={local.banners?.[0]?.imagem || ''} onChange={(v) => atualizarBanner('imagem', v)} preview />
        <Campo label="Título" value={local.banners?.[0]?.titulo || ''} onChange={(v) => atualizarBanner('titulo', v)} />
        <Campo label="Subtítulo" value={local.banners?.[0]?.subtitulo || ''} onChange={(v) => atualizarBanner('subtitulo', v)} />
      </div>
      <button onClick={salvar} className="btn-laranja w-fit">{salvo ? '✓ Salvo!' : 'Salvar configurações'}</button>
    </div>
  )
}

function Campo({ label, value, onChange, required, placeholder }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja" />
    </div>
  )
}

function CampoImagem({ label, value, onChange, preview }) {
  const ref = useRef()
  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const r = new FileReader()
    r.onload = (ev) => onChange(ev.target.result)
    r.readAsDataURL(file)
  }
  return (
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
      <div className="flex gap-2 items-start">
        <div className="flex-1 flex flex-col gap-2">
          <input type="text" value={value} onChange={(e) => onChange(e.target.value)}
            placeholder="Cole uma URL ou faça upload"
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja" />
          <button type="button" onClick={() => ref.current.click()}
            className="text-xs bg-gray-100 hover:bg-gray-200 text-grafite px-3 py-2 rounded-lg font-medium w-fit">
            Fazer upload de foto
          </button>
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
