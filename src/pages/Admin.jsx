import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useSite } from '../context/SiteContext'
import { configSite as configPadrao } from '../data/config'
import { produtos as produtosPadrao } from '../data/produtos'
import CardProduto from '../components/CardProduto'
import CardCategoria from '../components/CardCategoria'
import { Campo, CampoImagem, CampoLista, comprimirImagem } from './adminHelpers'

const SENHA = import.meta.env.VITE_ADMIN_PASS
const SESSION_KEY = 'radar_admin_ok'

// ── MODAL ─────────────────────────────────────────────────────────────────────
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

// ── BARRA SALVAR ──────────────────────────────────────────────────────────────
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
            className="text-xs text-gray-400 hover:text-white border border-gray-600 px-3 py-1.5 rounded-lg">
            Restaurar padrão
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-yellow-300">Tem certeza?</span>
            <button onClick={() => { onRestaurar(); setConfirmReset(false) }}
              className="text-xs bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg">Sim</button>
            <button onClick={() => setConfirmReset(false)}
              className="text-xs text-gray-400 hover:text-white px-2 py-1.5">Cancelar</button>
          </div>
        )}
        <button onClick={onSalvar}
          className={`text-sm font-semibold px-5 py-1.5 rounded-lg transition-all ${salvo ? 'bg-green-500 text-white' : 'bg-laranja hover:bg-laranja-escuro text-white'}`}>
          {salvo ? '✓ Salvo!' : 'Salvar'}
        </button>
        <Link to="/" className="text-xs text-gray-300 hover:text-white underline">Ver site</Link>
        <button onClick={() => { sessionStorage.removeItem(SESSION_KEY); window.location.reload() }}
          className="text-xs text-gray-400 hover:text-white underline">Sair</button>
      </div>
    </div>
  )
}

// ── RAIZ ──────────────────────────────────────────────────────────────────────
export default function Admin() {
  const [auth, setAuth] = useState(() => sessionStorage.getItem(SESSION_KEY) === '1')
  if (!auth) return <TelaLogin onLogin={() => setAuth(true)} />
  return <Painel />
}

function Painel() {
  const { setConfig, setProdutos, erroSync, supabaseAtivo } = useSite()
  const [aba, setAba] = useState('editor')
  const [salvo, setSalvo] = useState(false)

  function handleSalvar() { setSalvo(true); setTimeout(() => setSalvo(false), 2500) }
  function handleRestaurar() { setConfig(configPadrao); setProdutos(produtosPadrao); handleSalvar() }

  const abas = [
    { id: 'editor', label: 'Editor' },
    { id: 'produtos', label: 'Produtos' },
    { id: 'categorias', label: 'Categorias' },
    { id: 'redes', label: 'Redes' },
    { id: 'destaques', label: 'Destaques' },
    { id: 'config', label: 'Config' },
    { id: 'dados', label: 'Dados' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <BarraSalvar onSalvar={handleSalvar} onRestaurar={handleRestaurar} salvo={salvo} />

      {erroSync && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2">
          <span className="text-red-500 text-xs">⚠️ {erroSync}</span>
        </div>
      )}
      {!erroSync && supabaseAtivo && (
        <div className="bg-green-50 border-b border-green-200 px-4 py-2">
          <span className="text-green-700 text-xs">✓ Conectado ao Supabase</span>
        </div>
      )}
      {!erroSync && !supabaseAtivo && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2">
          <span className="text-yellow-700 text-xs">⚠️ Sem Supabase — dados salvos apenas neste navegador.</span>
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
        {aba === 'editor'    && <EditorVisual onSalvar={handleSalvar} salvo={salvo} />}
        {aba === 'produtos'  && <AbaProdutos />}
        {aba === 'categorias'&& <AbaCategorias />}
        {aba === 'redes'     && <AbaRedes />}
        {aba === 'destaques' && <AbaDestaques />}
        {aba === 'config'    && <AbaConfig />}
        {aba === 'dados'     && <AbaDados />}
      </div>
    </div>
  )
}

// ── EDITOR VISUAL ─────────────────────────────────────────────────────────────
function EditorVisual({ onSalvar, salvo }) {
  const { config, setConfig, produtos, salvarProduto, categoriasAtivas } = useSite()
  const [rascunho, setRascunho] = useState(config)
  const [pagina, setPagina] = useState('inicio')
  const [modalProduto, setModalProduto] = useState(null)
  const [modalBanner, setModalBanner] = useState(false)
  const [modalCat, setModalCat] = useState(null)
  const bannerRef = useRef()

  function aplicarConfig(novo) { setRascunho(novo); setConfig(novo) }

  function handleBannerFile(e) {
    const file = e.target.files[0]; if (!file) return
    comprimirImagem(file, (url) => {
      aplicarConfig({ ...rascunho, banners: [{ ...(rascunho.banners?.[0] || {}), imagem: url }] })
    })
    e.target.value = ''
  }

  function editCategoria(slug, imagem) {
    const cats = (rascunho.categorias || []).map((c) => c.slug === slug ? { ...c, imagem } : c)
    aplicarConfig({ ...rascunho, categorias: cats })
    setModalCat(null)
  }

  function salvarModalProduto(e) {
    e.preventDefault()
    salvarProduto({ ...modalProduto, atualizadoEm: new Date().toISOString().split('T')[0] })
    setModalProduto(null)
  }

  const banner = config.banners?.[0] || {}
  const listaCat = pagina !== 'inicio' ? produtos.filter((p) => p.categoria === pagina && p.ativo) : []

  return (
    <div className="flex flex-col lg:flex-row" style={{ height: 'calc(100vh - 96px)' }}>
      {/* Nav lateral */}
      <div className="lg:w-48 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 flex lg:flex-col gap-1 p-3 overflow-x-auto lg:overflow-y-auto flex-shrink-0">
        <p className="hidden lg:block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 px-2">Páginas</p>
        {[{ id: 'inicio', label: 'Início' }, ...categoriasAtivas.map((c) => ({ id: c.slug, label: c.nome }))].map((p) => (
          <button key={p.id} onClick={() => setPagina(p.id)}
            className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors whitespace-nowrap text-left ${pagina === p.id ? 'bg-laranja text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Preview */}
      <div className="flex-1 overflow-y-auto bg-gray-100">
        <div className="bg-white min-h-full">

          {pagina === 'inicio' && (
            <>
              <section
                className="w-full min-h-[260px] sm:min-h-[340px] flex items-end relative overflow-hidden"
                style={banner.imagem
                  ? { backgroundImage: `url(${banner.imagem})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                  : { background: 'linear-gradient(135deg, #18181B 0%, #EA580C 100%)' }}>
                <div className="absolute inset-0 bg-black/45" />
                <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 pb-8 pt-14">
                  <p className="text-white/60 text-sm mb-1 uppercase tracking-wide">{config.subtitulo}</p>
                  <p className="text-white text-2xl sm:text-4xl font-bold leading-tight">{banner.titulo || config.nome}</p>
                  {banner.subtitulo && <p className="text-white/80 text-base mt-1">{banner.subtitulo}</p>}
                  <div className="flex gap-2 mt-4 flex-wrap">
                    <button type="button" onClick={() => setModalBanner(true)}
                      className="bg-white text-grafite text-xs font-semibold px-4 py-2.5 rounded-lg">Editar textos</button>
                    <button type="button" onClick={() => bannerRef.current.click()}
                      className="bg-laranja text-white text-xs font-semibold px-4 py-2.5 rounded-lg">Trocar foto</button>
                    <input ref={bannerRef} type="file" accept="image/*" className="hidden" onChange={handleBannerFile} />
                    {banner.imagem && (
                      <button type="button" onClick={() => aplicarConfig({ ...rascunho, banners: [{ ...(rascunho.banners?.[0] || {}), imagem: '' }] })}
                        className="bg-white/20 text-white text-xs font-semibold px-4 py-2.5 rounded-lg border border-white/30">Remover foto</button>
                    )}
                  </div>
                </div>
              </section>

              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
                <h2 className="font-bold text-grafite text-xl mb-5">Categorias</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
                  {categoriasAtivas.map((c) => (
                    <div key={c.slug} className="relative">
                      <CardCategoria slug={c.slug} nome={c.nome}
                        total={produtos.filter((p) => p.categoria === c.slug && p.ativo).length} />
                      <button onClick={() => setModalCat(c.slug)}
                        className="absolute top-2 right-2 bg-white text-grafite text-xs font-semibold px-2 py-1 rounded-lg shadow z-10">Foto</button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {pagina !== 'inicio' && (
            <>
              <div className="w-full bg-grafite">
                <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
                  <button onClick={() => setPagina('inicio')} className="text-white/50 text-sm hover:text-white">← Início</button>
                  <h1 className="text-white text-3xl sm:text-4xl font-bold mt-2">
                    {categoriasAtivas.find((c) => c.slug === pagina)?.nome || pagina}
                  </h1>
                </div>
              </div>
              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
                {listaCat.length === 0
                  ? <p className="text-gray-400 py-16 text-sm">Nenhum produto ativo nesta categoria.</p>
                  : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
                      {listaCat.map((p) => (
                        <CardProduto key={p.id} produto={p} onEdit={() => setModalProduto({ ...p })} />
                      ))}
                    </div>
                  )}
              </div>
            </>
          )}

          <div className="sticky bottom-0 z-10 bg-white border-t border-gray-200 px-4 py-3 flex items-center gap-3 shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
            <p className="text-xs text-gray-400 hidden sm:block flex-1">Salvo automaticamente.</p>
            <button onClick={onSalvar}
              className={`text-sm font-semibold py-3 px-6 rounded-xl w-full sm:w-auto transition-all ${salvo ? 'bg-green-500 text-white' : 'bg-laranja hover:bg-laranja-escuro text-white'}`}>
              {salvo ? '✓ Salvo!' : 'Salvar alterações'}
            </button>
          </div>
        </div>
      </div>

      {modalBanner && (
        <Modal titulo="Editar banner" onClose={() => setModalBanner(false)}>
          <Campo label="Título" value={rascunho.banners?.[0]?.titulo || ''}
            onChange={(v) => setRascunho((r) => ({ ...r, banners: [{ ...(r.banners?.[0] || {}), titulo: v }] }))} />
          <Campo label="Subtítulo" value={rascunho.banners?.[0]?.subtitulo || ''}
            onChange={(v) => setRascunho((r) => ({ ...r, banners: [{ ...(r.banners?.[0] || {}), subtitulo: v }] }))} />
          <button onClick={() => { setConfig(rascunho); setModalBanner(false) }} className="btn-laranja mt-2">Aplicar</button>
        </Modal>
      )}

      {modalCat && (
        <Modal titulo={`Foto — ${categoriasAtivas.find((c) => c.slug === modalCat)?.nome || modalCat}`} onClose={() => setModalCat(null)}>
          <CampoImagem label="Foto de fundo"
            value={rascunho.categorias?.find((c) => c.slug === modalCat)?.imagem || ''}
            onChange={(v) => editCategoria(modalCat, v)} preview />
        </Modal>
      )}

      {modalProduto && (
        <Modal titulo="Editar produto" onClose={() => setModalProduto(null)}>
          <ModalFormProduto produto={modalProduto} onChange={setModalProduto} onSubmit={salvarModalProduto}
            categorias={categoriasAtivas} />
        </Modal>
      )}
    </div>
  )
}

// ── FORM PRODUTO (reutilizado no editor e na aba produtos) ────────────────────
function ModalFormProduto({ produto, onChange, onSubmit, categorias }) {
  const set = (campo, val) => onChange((m) => ({ ...m, [campo]: val }))
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <Campo label="Nome" value={produto.nome} onChange={(v) => set('nome', v)} required />
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Categoria</label>
        <select value={produto.categoria} onChange={(e) => set('categoria', e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja">
          {categorias.map((c) => <option key={c.slug} value={c.slug}>{c.nome}</option>)}
        </select>
      </div>
      <Campo label="Resumo" value={produto.resumo || ''} onChange={(v) => set('resumo', v)} required />
      <Campo label="Descrição completa" value={produto.descricao || ''} onChange={(v) => set('descricao', v)} multiline placeholder="Detalhes, dicas de uso, tamanhos..." />
      <CampoImagem label="Foto principal" value={produto.imagem || ''} onChange={(v) => set('imagem', v)} preview />
      <CampoLista label="Fotos extras" values={produto.fotos || []} onChange={(v) => set('fotos', v)} placeholder="URL da foto" />
      <CampoLista label="Vídeos (YouTube ou link direto)" values={produto.videos || []} onChange={(v) => set('videos', v)} placeholder="https://youtube.com/watch?v=..." />
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">
          Link Shopee <span className="text-laranja font-normal">← troque aqui quando expirar</span>
        </label>
        <input type="url" value={produto.linkShopee || ''} onChange={(e) => set('linkShopee', e.target.value)}
          placeholder="https://shope.ee/..." required
          className="w-full border border-laranja/40 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-laranja" />
      </div>
      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input type="checkbox" checked={produto.ativo} onChange={(e) => set('ativo', e.target.checked)} className="w-4 h-4 accent-laranja" />
        Produto ativo
      </label>
      <button type="submit" className="btn-laranja mt-1">Salvar produto</button>
    </form>
  )
}

// ── ABA PRODUTOS ──────────────────────────────────────────────────────────────
const VAZIO_PRODUTO = { id: null, nome: '', categoria: '', resumo: '', descricao: '', imagem: '', fotos: [], videos: [], linkShopee: '', ativo: true }

function AbaProdutos() {
  const { produtos, salvarProduto, toggleAtivoProduto, categoriasAtivas } = useSite()
  const [filtroCategoria, setFiltroCategoria] = useState('todas')
  const [filtroStatus, setFiltroStatus] = useState('todos')
  const [busca, setBusca] = useState('')
  const [modal, setModal] = useState(null)

  const lista = produtos
    .filter((p) => filtroCategoria === 'todas' || p.categoria === filtroCategoria)
    .filter((p) => filtroStatus === 'todos' ? true : filtroStatus === 'ativos' ? p.ativo : !p.ativo)
    .filter((p) => busca.trim() === '' || p.nome.toLowerCase().includes(busca.toLowerCase()))

  function handleSalvar(e) {
    e.preventDefault()
    salvarProduto({ ...modal, id: modal.id ?? Date.now(), atualizadoEm: new Date().toISOString().split('T')[0] })
    setModal(null)
  }

  const novoVazio = { ...VAZIO_PRODUTO, categoria: categoriasAtivas[0]?.slug || '' }

  return (
    <>
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[['Ativos', produtos.filter((p) => p.ativo).length, 'text-laranja'],
          ['Total', produtos.length, 'text-grafite'],
          ['Pausados', produtos.filter((p) => !p.ativo).length, 'text-gray-400']].map(([l, v, c]) => (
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
          {categoriasAtivas.map((c) => <option key={c.slug} value={c.slug}>{c.nome}</option>)}
        </select>
        <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-laranja">
          <option value="todos">Todos</option>
          <option value="ativos">Ativos</option>
          <option value="pausados">Pausados</option>
        </select>
        <button onClick={() => setModal({ ...novoVazio })} className="ml-auto btn-laranja text-sm py-2 px-4">+ Novo produto</button>
      </div>

      <div className="flex flex-col gap-3">
        {lista.map((p) => (
          <div key={p.id} className="card p-3 flex items-center gap-3">
            <img src={p.imagem} alt={p.nome} className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
              onError={(e) => { e.target.src = 'https://placehold.co/56x56/f97316/ffffff?text=?' }} />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-grafite truncate">{p.nome}</p>
              <p className="text-xs text-gray-400 capitalize">{p.categoria} · {p.atualizadoEm}</p>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${p.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
              {p.ativo ? 'Ativo' : 'Pausado'}
            </span>
            <div className="flex flex-col gap-1.5 flex-shrink-0">
              <button onClick={() => setModal({ fotos: [], videos: [], ...p })}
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
          <ModalFormProduto produto={modal} onChange={setModal} onSubmit={handleSalvar} categorias={categoriasAtivas} />
        </Modal>
      )}
    </>
  )
}

// ── ABA CATEGORIAS ────────────────────────────────────────────────────────────
function AbaCategorias() {
  const { config, setConfig } = useSite()
  const [cats, setCats] = useState(config.categorias || [])
  const [modal, setModal] = useState(null) // null | { idx, ...cat }
  const [salvo, setSalvo] = useState(false)

  function salvar() {
    setConfig({ ...config, categorias: cats })
    setSalvo(true); setTimeout(() => setSalvo(false), 2000)
  }

  function mover(i, dir) {
    const novo = [...cats]
    const j = i + dir
    if (j < 0 || j >= novo.length) return
    ;[novo[i], novo[j]] = [novo[j], novo[i]]
    setCats(novo.map((c, idx) => ({ ...c, ordem: idx })))
  }

  function salvarModal(e) {
    e.preventDefault()
    const { idx, ...cat } = modal
    const novo = [...cats]
    if (idx === -1) {
      novo.push({ ...cat, ordem: novo.length })
    } else {
      novo[idx] = cat
    }
    setCats(novo)
    setModal(null)
  }

  function remover(i) {
    setCats(cats.filter((_, idx) => idx !== i).map((c, idx) => ({ ...c, ordem: idx })))
  }

  const novaSlug = () => `categoria-${Date.now()}`

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="font-bold text-grafite text-lg">Categorias</p>
        <button onClick={() => setModal({ idx: -1, slug: novaSlug(), nome: '', imagem: '', ativo: true, ordem: cats.length })}
          className="btn-laranja text-sm py-2 px-4">+ Nova categoria</button>
      </div>
      <p className="text-xs text-gray-500">Reordene, ative/desative ou renomeie. Clique em Salvar para aplicar.</p>

      <div className="flex flex-col gap-2">
        {cats.map((c, i) => (
          <div key={c.slug} className="card p-3 flex items-center gap-3">
            {c.imagem && <img src={c.imagem} alt={c.nome} className="w-10 h-10 object-cover rounded-lg flex-shrink-0" />}
            {!c.imagem && <div className="w-10 h-10 bg-gray-100 rounded-lg flex-shrink-0" />}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-grafite">{c.nome}</p>
              <p className="text-xs text-gray-400">{c.slug}</p>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${c.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
              {c.ativo ? 'Ativa' : 'Oculta'}
            </span>
            <div className="flex gap-1 flex-shrink-0">
              <button onClick={() => mover(i, -1)} className="text-gray-400 hover:text-grafite px-1 text-lg">↑</button>
              <button onClick={() => mover(i, 1)} className="text-gray-400 hover:text-grafite px-1 text-lg">↓</button>
              <button onClick={() => setModal({ idx: i, ...c })}
                className="text-xs bg-gray-100 hover:bg-gray-200 text-grafite px-3 py-1.5 rounded-lg font-medium">Editar</button>
              <button onClick={() => remover(i)}
                className="text-xs bg-red-50 hover:bg-red-100 text-red-500 px-3 py-1.5 rounded-lg font-medium">Remover</button>
            </div>
          </div>
        ))}
      </div>

      <button onClick={salvar} className="btn-laranja w-fit">{salvo ? '✓ Salvo!' : 'Salvar categorias'}</button>

      {modal && (
        <Modal titulo={modal.idx === -1 ? 'Nova categoria' : 'Editar categoria'} onClose={() => setModal(null)}>
          <form onSubmit={salvarModal} className="flex flex-col gap-3">
            <Campo label="Nome" value={modal.nome} onChange={(v) => setModal((m) => ({ ...m, nome: v }))} required />
            <Campo label="Slug (URL)" value={modal.slug} onChange={(v) => setModal((m) => ({ ...m, slug: v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') }))} required
              placeholder="ex: utensilios" />
            <CampoImagem label="Foto de fundo" value={modal.imagem || ''} onChange={(v) => setModal((m) => ({ ...m, imagem: v }))} preview />
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={modal.ativo} onChange={(e) => setModal((m) => ({ ...m, ativo: e.target.checked }))} className="w-4 h-4 accent-laranja" />
              Categoria ativa (visível no site)
            </label>
            <button type="submit" className="btn-laranja mt-1">Salvar</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

// ── ABA REDES SOCIAIS ─────────────────────────────────────────────────────────
function AbaRedes() {
  const { config, setConfig } = useSite()
  const [redes, setRedes] = useState(config.redes || [])
  const [salvo, setSalvo] = useState(false)

  function salvar() {
    setConfig({ ...config, redes })
    setSalvo(true); setTimeout(() => setSalvo(false), 2000)
  }

  function atualizar(id, campo, valor) {
    setRedes((prev) => prev.map((r) => r.id === id ? { ...r, [campo]: valor } : r))
  }

  function adicionar() {
    const id = `rede-${Date.now()}`
    setRedes((prev) => [...prev, { id, label: '', url: '', ativo: true }])
  }

  function remover(id) { setRedes((prev) => prev.filter((r) => r.id !== id)) }

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="font-bold text-grafite text-lg">Redes sociais e contatos</p>
        <button onClick={adicionar} className="btn-laranja text-sm py-2 px-4">+ Adicionar</button>
      </div>
      <p className="text-xs text-gray-500">Só aparecem no site os canais que estiverem ativos e com URL preenchida.</p>

      <div className="flex flex-col gap-3">
        {redes.map((r) => (
          <div key={r.id} className="card p-3 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <input type="text" value={r.label} onChange={(e) => atualizar(r.id, 'label', e.target.value)}
                placeholder="Nome (ex: Instagram)"
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-laranja font-medium" />
              <label className="flex items-center gap-1 text-xs cursor-pointer flex-shrink-0">
                <input type="checkbox" checked={r.ativo} onChange={(e) => atualizar(r.id, 'ativo', e.target.checked)} className="accent-laranja" />
                Ativo
              </label>
              <button onClick={() => remover(r.id)} className="text-red-400 hover:text-red-600 text-lg px-1 flex-shrink-0">×</button>
            </div>
            <input type="text" value={r.url} onChange={(e) => atualizar(r.id, 'url', e.target.value)}
              placeholder="URL ou mailto:email@exemplo.com"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-laranja" />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <Campo label="Texto do bloco de redes" value={config.redesTexto || ''}
          onChange={(v) => setConfig({ ...config, redesTexto: v })} />
      </div>

      <button onClick={salvar} className="btn-laranja w-fit">{salvo ? '✓ Salvo!' : 'Salvar redes'}</button>
    </div>
  )
}

// ── ABA DESTAQUES ─────────────────────────────────────────────────────────────
function AbaDestaques() {
  const { produtos, destaqueIds, setDestaqueIds } = useSite()
  const [salvo, setSalvo] = useState(false)
  const ativos = produtos.filter((p) => p.ativo)
  const destaques = destaqueIds.map((id) => produtos.find((p) => p.id === id)).filter(Boolean)
  const disponiveis = ativos.filter((p) => !destaqueIds.includes(p.id))

  function adicionar(id) { setDestaqueIds((prev) => [...prev, id]) }
  function remover(id) { setDestaqueIds((prev) => prev.filter((d) => d !== id)) }
  function mover(i, dir) {
    const novo = [...destaqueIds]
    const j = i + dir
    if (j < 0 || j >= novo.length) return
    ;[novo[i], novo[j]] = [novo[j], novo[i]]
    setDestaqueIds(novo)
  }
  function salvar() { setSalvo(true); setTimeout(() => setSalvo(false), 2000) }

  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <p className="font-bold text-grafite text-lg">Destaques da semana</p>
      <p className="text-xs text-gray-500">Escolha quais produtos aparecem na seção de destaques da página inicial. Reordene com as setas.</p>

      {destaques.length === 0 && (
        <p className="text-gray-400 text-sm py-4">Nenhum destaque selecionado.</p>
      )}

      <div className="flex flex-col gap-2">
        {destaques.map((p, i) => (
          <div key={p.id} className="card p-3 flex items-center gap-3">
            <img src={p.imagem} alt={p.nome} className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
              onError={(e) => { e.target.src = 'https://placehold.co/48x48/f97316/ffffff?text=?' }} />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-grafite truncate">{p.nome}</p>
              <p className="text-xs text-gray-400 capitalize">{p.categoria}</p>
            </div>
            <div className="flex gap-1 flex-shrink-0">
              <button onClick={() => mover(i, -1)} className="text-gray-400 hover:text-grafite px-1 text-lg">↑</button>
              <button onClick={() => mover(i, 1)} className="text-gray-400 hover:text-grafite px-1 text-lg">↓</button>
              <button onClick={() => remover(p.id)}
                className="text-xs bg-red-50 hover:bg-red-100 text-red-500 px-3 py-1.5 rounded-lg font-medium">Remover</button>
            </div>
          </div>
        ))}
      </div>

      {disponiveis.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-grafite mb-2">Adicionar produto</p>
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
            {disponiveis.map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50">
                <img src={p.imagem} alt={p.nome} className="w-10 h-10 object-cover rounded-lg flex-shrink-0"
                  onError={(e) => { e.target.src = 'https://placehold.co/40x40/f97316/ffffff?text=?' }} />
                <p className="flex-1 text-sm text-grafite truncate">{p.nome}</p>
                <button onClick={() => adicionar(p.id)}
                  className="text-xs bg-laranja text-white px-3 py-1.5 rounded-lg font-medium flex-shrink-0">+ Adicionar</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button onClick={salvar} className="btn-laranja w-fit">{salvo ? '✓ Salvo!' : 'Confirmar ordem'}</button>
    </div>
  )
}

// ── ABA CONFIG ────────────────────────────────────────────────────────────────
function AbaConfig() {
  const { config, setConfig } = useSite()
  const [local, setLocal] = useState(config)
  const [salvo, setSalvo] = useState(false)

  function atualizar(campo, valor) { setLocal((c) => ({ ...c, [campo]: valor })) }
  function atualizarBanner(campo, valor) {
    setLocal((c) => ({ ...c, banners: [{ ...(c.banners?.[0] || {}), [campo]: valor }] }))
  }
  function salvar() { setConfig(local); setSalvo(true); setTimeout(() => setSalvo(false), 2000) }

  return (
    <div className="max-w-2xl flex flex-col gap-5">
      <p className="font-bold text-grafite text-lg">Configurações do site</p>
      <CampoImagem label="Logo do site" value={local.logo || ''} onChange={(v) => atualizar('logo', v)} preview />
      <Campo label="Nome do site" value={local.nome} onChange={(v) => atualizar('nome', v)} required />
      <Campo label="Subtítulo" value={local.subtitulo} onChange={(v) => atualizar('subtitulo', v)} />
      <Campo label="Bio" value={local.bio} onChange={(v) => atualizar('bio', v)} />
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

// ── ABA DADOS ─────────────────────────────────────────────────────────────────
function AbaDados() {
  const { config, setConfig, produtos, setProdutos } = useSite()
  const [importErro, setImportErro] = useState('')
  const [importOk, setImportOk] = useState(false)
  const fileRef = useRef()

  function exportar() {
    const dados = { config, produtos, exportadoEm: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `radar-util-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click(); URL.revokeObjectURL(url)
  }

  function importar(e) {
    const file = e.target.files[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const dados = JSON.parse(ev.target.result)
        if (!dados.config || !dados.produtos) throw new Error()
        setConfig(dados.config); setProdutos(dados.produtos)
        setImportOk(true); setImportErro('')
        setTimeout(() => setImportOk(false), 3000)
      } catch { setImportErro('Arquivo inválido. Use um backup exportado por este painel.') }
    }
    reader.readAsText(file); e.target.value = ''
  }

  return (
    <div className="max-w-xl flex flex-col gap-6">
      <div className="card p-5 flex flex-col gap-3">
        <p className="font-semibold text-grafite">Exportar dados</p>
        <p className="text-xs text-gray-500">Baixa um .json com todos os produtos e configurações.</p>
        <button onClick={exportar} className="btn-laranja w-fit text-sm py-2.5 px-5">Baixar backup (.json)</button>
      </div>
      <div className="card p-5 flex flex-col gap-3">
        <p className="font-semibold text-grafite">Importar dados</p>
        <p className="text-xs text-gray-500"><strong>Substitui todos os dados atuais.</strong></p>
        <button onClick={() => fileRef.current.click()} className="bg-gray-100 hover:bg-gray-200 text-grafite font-semibold text-sm py-2.5 px-5 rounded-xl w-fit">
          Selecionar arquivo .json
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" onChange={importar} className="hidden" />
        {importOk && <p className="text-xs text-green-600 font-medium">✓ Dados importados com sucesso!</p>}
        {importErro && <p className="text-xs text-red-500">{importErro}</p>}
      </div>
    </div>
  )
}
