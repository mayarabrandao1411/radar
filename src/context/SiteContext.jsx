import { createContext, useContext, useState, useEffect } from 'react'
import { getConfig, salvarConfig } from '../services/config'
import { getProdutos, salvarProduto as salvarProdutoRemoto, toggleAtivo as toggleAtivoRemoto } from '../services/produtos'
import { configSite as configPadrao } from '../data/config'
import { produtos as produtosPadrao, destaqueIds as destaqueIdsPadrao } from '../data/produtos'
import { supabase } from '../services/supabase'

const DESTAQUES_KEY = 'radar_destaques'
function loadDestaques() {
  try { return JSON.parse(localStorage.getItem(DESTAQUES_KEY)) || destaqueIdsPadrao } catch { return destaqueIdsPadrao }
}

// Migra config antigo (instagram/tiktok soltos) para o novo formato redes[]
function migrarConfig(cfg) {
  const base = { ...configPadrao, ...cfg }
  // Garante que categorias existam
  if (!base.categorias?.length) base.categorias = configPadrao.categorias
  // Garante que redes existam e migra campos legados
  if (!base.redes?.length) {
    base.redes = configPadrao.redes.map((r) => {
      if (r.id === 'instagram' && cfg.instagram) return { ...r, url: cfg.instagram, ativo: true }
      if (r.id === 'tiktok' && cfg.tiktok) return { ...r, url: cfg.tiktok, ativo: true }
      return r
    })
  }
  return base
}

const SiteContext = createContext(null)

export function SiteProvider({ children }) {
  const [config, setConfigState] = useState(() => migrarConfig(configPadrao))
  const [produtos, setProdutosState] = useState(produtosPadrao)
  const [destaqueIds, setDestaqueIdsState] = useState(loadDestaques)
  const [carregando, setCarregando] = useState(true)
  const [erroSync, setErroSync] = useState(null)

  useEffect(() => {
    async function boot() {
      try {
        const [cfg, prods] = await Promise.all([getConfig(), getProdutos()])
        setConfigState(migrarConfig(cfg))
        setProdutosState(prods)
        setErroSync(null)
      } catch {
        setErroSync('Não foi possível conectar ao banco. Usando dados locais.')
      } finally {
        setCarregando(false)
      }
    }
    boot()
  }, [])

  async function setConfig(novo) {
    const val = typeof novo === 'function' ? novo(config) : novo
    setConfigState(val)
    try { await salvarConfig(val); setErroSync(null) }
    catch { setErroSync('Erro ao salvar configurações remotamente. Salvo apenas localmente.') }
  }

  function setProdutos(novo) {
    const val = typeof novo === 'function' ? novo(produtos) : novo
    setProdutosState(val)
    localStorage.setItem('radar_produtos', JSON.stringify(val))
  }

  function setDestaqueIds(novo) {
    const val = typeof novo === 'function' ? novo(destaqueIds) : novo
    setDestaqueIdsState(val)
    localStorage.setItem(DESTAQUES_KEY, JSON.stringify(val))
  }

  async function salvarProduto(produto) {
    setProdutos((prev) => {
      const existe = prev.find((p) => p.id === produto.id)
      return existe ? prev.map((p) => p.id === produto.id ? produto : p) : [...prev, produto]
    })
    try { await salvarProdutoRemoto(produto); setErroSync(null) }
    catch { setErroSync('Erro ao salvar produto remotamente. Salvo apenas localmente.') }
  }

  async function toggleAtivoProduto(id) {
    const produto = produtos.find((p) => p.id === id)
    if (!produto) return
    const novoAtivo = !produto.ativo
    setProdutos((prev) => prev.map((p) => p.id === id ? { ...p, ativo: novoAtivo } : p))
    try { await toggleAtivoRemoto(id, novoAtivo); setErroSync(null) }
    catch { setErroSync('Erro ao atualizar status remotamente.') }
  }

  // Categorias ativas ordenadas (usadas no site público)
  const categoriasAtivas = (config.categorias || [])
    .filter((c) => c.ativo)
    .sort((a, b) => a.ordem - b.ordem)

  // Redes ativas com url preenchida (usadas no site público)
  const redesAtivas = (config.redes || []).filter((r) => r.ativo && r.url?.trim())

  return (
    <SiteContext.Provider value={{
      config, setConfig,
      produtos, setProdutos,
      salvarProduto, toggleAtivoProduto,
      destaqueIds, setDestaqueIds,
      carregando, erroSync,
      supabaseAtivo: !!supabase,
      categoriasAtivas,
      redesAtivas,
    }}>
      {children}
    </SiteContext.Provider>
  )
}

export function useSite() { return useContext(SiteContext) }
