/**
 * ADMIN — /admin
 * Senha via VITE_ADMIN_PASS no .env. Para segurança real use Supabase Auth + RLS.
 */
import { useState, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useSite } from '../context/SiteContext'
import { configSite as configPadrao } from '../data/config'
import { produtos as produtosPadrao } from '../data/produtos'
import CardProduto from '../components/CardProduto'
import CardCategoria from '../components/CardCategoria'
import BlocoRedes from '../components/BlocoRedes'
import Rodape from '../components/Rodape'
import Header from '../components/Header'
import { Campo, CampoImagem, comprimirImagem } from './adminHelpers'

const SENHA = import.meta.env.VITE_ADMIN_PASS
const SESSION_KEY = 'radar_admin_ok'
const SLUGS = ['beleza', 'autocuidado', 'treino', 'comida', 'roupas']
const NOMES = { beleza: 'Beleza', autocuidado: 'Autocuidado', treino: 'Treino', comida: 'Comida', roupas: 'Roupas' }

// ── LOGIN ─────────────────────────────────────────────────────────────────────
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

// ── RAIZ ──────────────────────────────────────────────────────────────────────
export default function Admin() {
  const [auth, setAuth] = useState(() => sessionStorage.getItem(SESSION_KEY) === '1')
  if (!auth) return <TelaLogin onLogin={() => setAuth(true)} />
  return <Painel onLogout={() => { sessionStorage.removeItem(SESSION_KEY); setAuth(false) }} />
}

// ── BARRA SALVAR (fixa no topo do painel) ─────────────────────────────────────
function BarraSalvar({ onSalvar, onRestaurar, salvo }) {
  const [confirmReset, setConfirmReset] = useState(false)
  return (
    <div className="bg-grafite text-white px-4 sm:px-8 py-2 flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-center gap-3">
        <img src="/logo-radar-util.png" alt="Logo" className="w-7 h-7 rounded-full" />
        <span className="font-bold text-sm">Admin — Radar Útil</span>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {!confirmReset ? (
          <button onClick={() => setConfirmReset(true)}
            className="text-xs text-gray-400 hover:text-white border border-gray-600 px-3 py-1.5 rounded-lg transition-colors">
            Restaurar padrão
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-yellow-300">Tem certeza?</span>
            <button onClick={() => { onRestaurar(); setConfirmReset(false) }}
              className="text-xs bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg">Sim, restaurar</button>
            <button onClick={() => setConfirmReset(false)}
              className="text-xs text-gray-400 hover:text-white px-2 py-1.5">Cancelar</button>
          </div>
        )}
        <button onClick={onSalvar}
          className={`text-sm font-semibold px-5 py-1.5 rounded-lg transition-all ${salvo ? 'bg-green-500 text-white' : 'bg-laranja hover:bg-laranja-escuro text-white'}`}>
          {salvo ? '✓ Salvo!' : 'Salvar alterações'}
        </button>
        <Link to="/" className="text-xs text-gray-300 hover:text-white underline">Ver site</Link>
        <button onClick={() => { sessionStorage.removeItem(SESSION_KEY); window.location.reload() }}
          className="text-xs text-gray-400 hover:text-white underline">Sair</button>
      </div>
    </div>
  )
}

function Painel({ onLogout }) {
  const { setConfig, setProdutos, erroSync, supabaseAtivo } = useSite()
  const [aba, setAba] = useState('editor')
  const [salvo, setSalvo] = useState(false)

  function handleSalvar() {
    // O contexto já persiste no localStorage a cada mudança.
    // Este botão dá confirmação visual explícita ao usuário.
    setSalvo(true)
    setTimeout(() => setSalvo(false), 2500)
  }

  function handleRestaurar() {
    setConfig(configPadrao)
    setProdutos(produtosPadrao)
    setSalvo(true)
    setTimeout(() => setSalvo(false), 2500)
  }

  const abas = [
    { id: 'editor', label: 'Editor' },
    { id: 'produtos', label: 'Produtos' },
    { id: 'config', label: 'Configurações' },
    { id: 'dados', label: 'Dados' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <BarraSalvar onSalvar={handleSalvar} onRestaurar={handleRestaurar} salvo={salvo} />

      {/* Banner de status de sincronização */}
      {erroSync && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 flex items-center gap-2">
          <span className="text-red-500 text-xs">⚠️ {erroSync}</span>
        </div>
      )}
      {!erroSync && supabaseAtivo && (
        <div className="bg-green-50 border-b border-green-200 px-4 py-2">
          <span className="text-green-700 text-xs">✓ Conectado ao Supabase — alterações sincronizam entre todos os dispositivos.</span>
        </div>
      )}
      {!erroSync && !supabaseAtivo && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2">
          <span className="text-yellow-700 text-xs">⚠️ Supabase não configurado — dados salvos apenas neste navegador. Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para sincronizar.</span>
        </div>
      )}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-8 flex gap-1 overflow-x-auto">
        {abas.map((a) => (
          <button key={a.id} onClick={() => setAba(a.id)}
            className={`text-sm font-medium px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${aba === a.id ? 'border-laranja text-laranja' : 'border-transparent text-gray-500 hover:text-grafite'}`}>
            {a.label}
          </button>
        ))}
      </div>
      <div className={`flex-1 ${aba === 'editor' ? '' : 'px-4 sm:px-8 py-6'}`}>
        {aba === 'editor' && <EditorVisual onSalvar={handleSalvar} salvo={salvo} />}
        {aba === 'produtos' && <AbaProdutos />}
        {aba === 'config' && <AbaConfig />}
        {aba === 'dados' && <AbaDados />}
      </div>
    </div>
  )
}

// ── EDITOR VISUAL ─────────────────────────────────────────────────────────────
function EditorVisual({ onSalvar, salvo }) {
  const { config, setConfig, produtos, salvarProduto, destaqueIds } = useSite()
  // Estado local para debounce — preview só atualiza ao sair do campo (onBlur)
  const [rascunho, setRascunho] = useState(config)
  const [pagina, setPagina] = useState('inicio')
  const [modalProduto, setModalProduto] = useState(null)
  const [modalBanner, setModalBanner] = useState(false)
  const [modalCat, setModalCat] = useState(null)
  const bannerRef = useRef()

  // Aplica rascunho ao contexto (e localStorage) só ao confirmar
  function aplicarConfig(novo) {
    setRascunho(novo)
    setConfig(novo)
  }

  function editBannerField(campo, valor) {
    const novo = { ...rascunho, banners: [{ ...(rascunho.banners?.[0] || {}), [campo]: valor }] }
    setRascunho(novo)
  }
  function confirmarBanner() {
    setConfig(rascunho)
    setModalBanner(false)
  }

  function editCategoria(slug, imagem) {
    const cats = SLUGS.map((s) => {
      const ex = rascunho.categorias?.find((x) => x.slug === s) || { slug: s, nome: NOMES[s], imagem: '' }
      return s === slug ? { ...ex, imagem } : ex
    })
    const novo = { ...rascunho, categorias: cats }
    aplicarConfig(novo)
    setModalCat(null)
  }

  function handleBannerFile(e) {
    const file = e.target.files[0]
    if (!file) return
    comprimirImagem(file, (url) => {
      const novo = { ...rascunho, banners: [{ ...(rascunho.banners?.[0] || {}), imagem: url }] }
      aplicarConfig(novo)
    })
    e.target.value = ''
  }

  function abrirModalProduto(p) { setModalProduto({ ...p }) }

  function salvarModalProduto(e) {
    e.preventDefault()
    salvarProduto({ ...modalProduto, atualizadoEm: new Date().toISOString().split('T')[0] })
    setModalProduto(null)
  }

  const banner = config.banners?.[0] || {}
  const destaques = destaqueIds.map((id) => produtos.find((p) => p.id === id && p.ativo)).filter(Boolean)
  const listaCat = pagina !== 'inicio' ? produtos.filter((p) => p.categoria === pagina && p.ativo) : []

  return (
    <div className="flex flex-col lg:flex-row" style={{ height: 'calc(100vh - 96px)' }}>
      {/* Nav lateral / horizontal mobile */}
      <div className="lg:w-48 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 flex lg:flex-col gap-1 p-3 overflow-x-auto lg:overflow-y-auto flex-shrink-0">
        <p className="hidden lg:block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 px-2">Páginas</p>
        {[{ id: 'inicio', label: 'Início' }, ...SLUGS.map((s) => ({ id: s, label: NOMES[s] }))].map((p) => (
          <button key={p.id} onClick={() => setPagina(p.id)}
            className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors whitespace-nowrap text-left ${pagina === p.id ? 'bg-laranja text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Preview */}
      <div className="flex-1 overflow-y-auto bg-gray-100">
        <div className="bg-white min-h-full">
          <Header isEditing onEdit={(campo, valor) => aplicarConfig({ ...rascunho, [campo]: valor })} />

          {pagina === 'inicio' && (
            <>
              {/* Banner */}
              <section
                className="w-full min-h-[260px] sm:min-h-[340px] flex items-end relative overflow-hidden"
                style={banner.imagem
                  ? { backgroundImage: `url(${banner.imagem})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                  : { background: 'linear-gradient(135deg, #18181B 0%, #EA580C 100%)' }}
              >
                <div className="absolute inset-0 bg-black/45" />
                <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 pb-8 pt-14">
                  <p className="text-white/60 text-sm mb-1 uppercase tracking-wide">{config.subtitulo}</p>
                  <p className="text-white text-2xl sm:text-4xl font-bold leading-tight">{banner.titulo || config.nome}</p>
                  {banner.subtitulo && <p className="text-white/80 text-base mt-1">{banner.subtitulo}</p>}
                  <div className="flex gap-2 mt-4 flex-wrap">
                    <button type="button" onClick={() => setModalBanner(true)}
                      className="bg-white text-grafite text-xs font-semibold px-4 py-2.5 rounded-lg">
                      Editar textos
                    </button>
                    <button type="button" onClick={() => bannerRef.current.click()}
                      className="bg-laranja text-white text-xs font-semibold px-4 py-2.5 rounded-lg">
                      Trocar foto do banner
                    </button>
                    <input ref={bannerRef} type="file" accept="image/*" className="hidden" onChange={handleBannerFile} />
                    {banner.imagem && (
                      <button type="button" onClick={() => aplicarConfig({ ...rascunho, banners: [{ ...(rascunho.banners?.[0] || {}), imagem: '' }] })}
                        className="bg-white/20 text-white text-xs font-semibold px-4 py-2.5 rounded-lg border border-white/30">
                        Remover foto
                      </button>
                    )}
                  </div>
                </div>
              </section>

              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
                <h2 className="font-bold text-grafite text-xl mb-5">Explorar por categoria</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
                  {SLUGS.map((s) => (
                    <div key={s} className="relative group">
                      <CardCategoria slug={s} nome={NOMES[s]}
                        total={produtos.filter((p) => p.categoria === s && p.ativo).length} />
                      <button onClick={() => setModalCat(s)}
                        className="absolute top-2 right-2 bg-white text-grafite text-xs font-semibold px-2 py-1 rounded-lg shadow z-10">
                        Foto
                      </button>
                    </div>
                  ))}
                </div>

                {destaques.length > 0 && (
                  <>
                    <h2 className="font-bold text-grafite text-xl mb-5">Destaques da semana</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
                      {destaques.map((p) => (
                        <div key={p.id} className="relative">
                          <CardProduto produto={p} />
                          <button onClick={() => abrirModalProduto(p)}
                            className="absolute top-2 left-2 bg-laranja text-white text-xs font-semibold px-2 py-1 rounded-lg shadow z-10">
                            Editar
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <BlocoRedes isEditing onEdit={(campo, valor) => aplicarConfig({ ...rascunho, [campo]: valor })} />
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
                        <div key={p.id} className="relative">
                          <CardProduto produto={p} />
                          <button onClick={() => abrirModalProduto(p)}
                            className="absolute top-2 left-2 bg-laranja text-white text-xs font-semibold px-2 py-1 rounded-lg shadow z-10">
                            Editar
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                <BlocoRedes isEditing onEdit={(campo, valor) => aplicarConfig({ ...rascunho, [campo]: valor })} />
              </div>
            </>
          )}
          <Rodape isEditing />

          {/* Barra salvar — rodapé fixo do preview, visível em mobile e desktop */}
          <div className="sticky bottom-0 z-10 bg-white border-t border-gray-200 px-4 py-3 flex items-center gap-3 shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
            <p className="text-xs text-gray-400 hidden sm:block flex-1">Salvo automaticamente neste navegador.</p>
            <button onClick={onSalvar}
              className={`text-sm font-semibold py-3 px-6 rounded-xl w-full sm:w-auto transition-all ${
                salvo ? 'bg-green-500 text-white' : 'bg-laranja hover:bg-laranja-escuro text-white'
              }`}>
              {salvo ? '✓ Salvo!' : 'Salvar alterações'}
            </button>
          </div>
        </div>
      </div>

      {/* Modal editar banner */}
      {modalBanner && (
        <Modal titulo="Editar banner" onClose={() => setModalBanner(false)}>
          <Campo label="Título" value={rascunho.banners?.[0]?.titulo || ''}
            onChange={(v) => editBannerField('titulo', v)} />
          <Campo label="Subtítulo" value={rascunho.banners?.[0]?.subtitulo || ''}
            onChange={(v) => editBannerField('subtitulo', v)} />
          <button onClick={confirmarBanner} className="btn-laranja mt-2">Aplicar</button>
        </Modal>
      )}

      {/* Modal trocar foto de categoria */}
      {modalCat && (
        <Modal titulo={`Foto — ${NOMES[modalCat]}`} onClose={() => setModalCat(null)}>
          <CampoImagem label="Foto de fundo"
            value={rascunho.categorias?.find((c) => c.slug === modalCat)?.imagem || ''}
            onChange={(v) => editCategoria(modalCat, v)} preview />
        </Modal>
      )}

      {/* Modal editar produto */}
      {modalProduto && (
        <Modal titulo="Editar produto" onClose={() => setModalProduto(null)}>
          <form onSubmit={salvarModalProduto} className="flex flex-col gap-3">
            <Campo label="Nome" value={modalProduto.nome}
              onChange={(v) => setModalProduto((m) => ({ ...m, nome: v }))} required />
            <Campo label="Resumo" value={modalProduto.resumo}
              onChange={(v) => setModalProduto((m) => ({ ...m, resumo: v }))} required />
            <CampoImagem label="Foto"
              value={modalProduto.imagem}
              onChange={(v) => setModalProduto((m) => ({ ...m, imagem: v }))} preview />
            <Campo label="Link Shopee" value={modalProduto.linkShopee}
              onChange={(v) => setModalProduto((m) => ({ ...m, linkShopee: v }))}
              placeholder="https://shope.ee/..." />
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={modalProduto.ativo}
                onChange={(e) => setModalProduto((m) => ({ ...m, ativo: e.target.checked }))}
                className="w-4 h-4 accent-laranja" />
              Produto ativo
            </label>
            <button type="submit" className="btn-laranja mt-1">Salvar produto</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

// ── ABA PRODUTOS ──────────────────────────────────────────────────────────────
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
        <Modal titulo={modal.id ? 'Editar produto' : 'Novo produto'} onClose={() => setModal(null)}>
          <form onSubmit={handleSalvar} className="flex flex-col gap-3">
            <Campo label="Nome" value={modal.nome} onChange={(v) => setModal((m) => ({ ...m, nome: v }))} required />
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Categoria</label>
              <select value={modal.categoria} onChange={(e) => setModal((m) => ({ ...m, categoria: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja">
                {SLUGS.map((c) => <option key={c} value={c}>{NOMES[c]}</option>)}
              </select>
            </div>
            <Campo label="Resumo" value={modal.resumo} onChange={(v) => setModal((m) => ({ ...m, resumo: v }))} required />
            <CampoImagem label="Foto do produto" value={modal.imagem} onChange={(v) => setModal((m) => ({ ...m, imagem: v }))} preview />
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
        </Modal>
      )}
    </>
  )
}

// ── ABA CONFIGURAÇÕES ─────────────────────────────────────────────────────────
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
        <p className="text-sm text-gray-500 mb-2">Clique em "Aplicar" para ver as mudanças no preview.</p>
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
      <button onClick={salvar} className="btn-laranja w-fit">{salvo ? '✓ Aplicado!' : 'Aplicar configurações'}</button>
    </div>
  )
}

// ── ABA DADOS (Exportar / Importar JSON) ────────────────────────────────────
function AbaDados() {
  const { config, setConfig, produtos, setProdutos } = useSite()
  const [importErro, setImportErro] = useState('')
  const [importOk, setImportOk] = useState(false)
  const fileRef = useRef()

  function exportar() {
    const dados = { config, produtos, exportadoEm: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `radar-util-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function importar(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const dados = JSON.parse(ev.target.result)
        if (!dados.config || !dados.produtos) throw new Error('Arquivo inválido')
        setConfig(dados.config)
        setProdutos(dados.produtos)
        setImportOk(true)
        setImportErro('')
        setTimeout(() => setImportOk(false), 3000)
      } catch {
        setImportErro('Arquivo inválido. Use um backup exportado por este painel.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="max-w-xl flex flex-col gap-6">
      {/* Aviso importante */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
        <p className="font-semibold text-yellow-800 text-sm mb-1">Como os dados são salvos</p>
        <p className="text-xs text-yellow-700 leading-relaxed">
          Todas as alterações feitas no admin ficam salvas no <strong>localStorage deste navegador</strong>.
          Isso significa que:
        </p>
        <ul className="text-xs text-yellow-700 mt-2 space-y-1 list-disc list-inside">
          <li>Se você editar no <strong>celular</strong>, as mudanças não aparecem no <strong>PC</strong> (e vice-versa).</li>
          <li>Limpar o cache/dados do navegador apaga tudo.</li>
          <li>Para sincronizar entre dispositivos, use <strong>Exportar</strong> e <strong>Importar</strong> abaixo, ou conecte ao Supabase.</li>
        </ul>
      </div>

      {/* Exportar */}
      <div className="card p-5 flex flex-col gap-3">
        <p className="font-semibold text-grafite">Exportar dados</p>
        <p className="text-xs text-gray-500">Baixa um arquivo .json com todos os produtos e configurações. Use para fazer backup ou transferir para outro dispositivo.</p>
        <button onClick={exportar} className="btn-laranja w-fit text-sm py-2.5 px-5">
          Baixar backup (.json)
        </button>
      </div>

      {/* Importar */}
      <div className="card p-5 flex flex-col gap-3">
        <p className="font-semibold text-grafite">Importar dados</p>
        <p className="text-xs text-gray-500">Carrega um arquivo .json exportado por este painel. <strong>Substitui todos os dados atuais.</strong></p>
        <button onClick={() => fileRef.current.click()} className="bg-gray-100 hover:bg-gray-200 text-grafite font-semibold text-sm py-2.5 px-5 rounded-xl w-fit transition-colors">
          Selecionar arquivo .json
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" onChange={importar} className="hidden" />
        {importOk && <p className="text-xs text-green-600 font-medium">✓ Dados importados com sucesso!</p>}
        {importErro && <p className="text-xs text-red-500">{importErro}</p>}
      </div>

      {/* Supabase */}
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
        <p className="font-semibold text-grafite text-sm mb-1">Sincronização real entre dispositivos</p>
        <p className="text-xs text-gray-500 leading-relaxed">
          Para que celular e PC vejam os mesmos dados automaticamente, conecte ao Supabase.
          Veja as instruções em <code className="bg-gray-200 px-1 rounded">src/services/produtos.js</code> e no README.
        </p>
      </div>
    </div>
  )
}

// ── MODAL REUTILIZÁVEL ────────────────────────────────────────────────────────
function Modal({ titulo, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="font-bold text-grafite">{titulo}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-grafite text-2xl leading-none w-8 h-8 flex items-center justify-center">×</button>
        </div>
        <div className="p-4 flex flex-col gap-3">{children}</div>
      </div>
    </div>
  )
}
