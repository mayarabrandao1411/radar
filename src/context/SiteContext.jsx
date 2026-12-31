import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getConfig, salvarConfig } from '../services/config'
import { getProdutos, salvarProduto as salvarProdutoRemoto, toggleAtivo as toggleAtivoRemoto } from '../services/produtos'
import { configSite as configPadrao } from '../data/config'
import { produtos as produtosPadrao, destaqueIds as destaqueIdsPadrao } from '../data/produtos'
import { supabase } from '../services/supabase'

const DESTAQUES_KEY = 'radar_destaques'
function loadDestaques() {
  try { return JSON.parse(localStorage.getItem(DESTAQUES_KEY)) || destaqueIdsPadrao } catch { return destaqueIdsPadrao }
}

const SiteContext = createContext(null)

export function SiteProvider({ children }) {
  const [config, setConfigState] = useState(configPadrao)
  const [produtos, setProdutosState] = useState(produtosPadrao)
  const [destaqueIds, setDestaqueIdsState] = useState(loadDestaques)
  const [carregando, setCarregando] = useState(true)
  const [erroSync, setErroSync] = useState(null) // mensagem de erro de sync

  // Carrega dados remotos no boot
  useEffect(() => {
    async function boot() {
      try {
        const [cfg, prods] = await Promise.all([getConfig(), getProdutos()])
        setConfigState(cfg)
        setProdutosState(prods)
        setErroSync(null)
      } catch (e) {
        setErroSync('Não foi possível conectar ao banco. Usando dados locais.')
      } finally {
        setCarregando(false)
      }
    }
    boot()
  }, [])

  // Salva config local + remoto
  async function setConfig(novo) {
    const val = typeof novo === 'function' ? novo(config) : novo
    setConfigState(val)
    try {
      await salvarConfig(val)
      setErroSync(null)
    } catch (e) {
      setErroSync('Erro ao salvar configurações remotamente. Salvo apenas localmente.')
    }
  }

  // Salva produtos local + remoto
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
    // Atualiza estado local imediatamente (otimista)
    setProdutos((prev) => {
      const existe = prev.find((p) => p.id === produto.id)
      return existe ? prev.map((p) => p.id === produto.id ? produto : p) : [...prev, produto]
    })
    try {
      await salvarProdutoRemoto(produto)
      setErroSync(null)
    } catch (e) {
      setErroSync('Erro ao salvar produto remotamente. Salvo apenas localmente.')
    }
  }

  async function toggleAtivoProduto(id) {
    const produto = produtos.find((p) => p.id === id)
    if (!produto) return
    const novoAtivo = !produto.ativo
    setProdutos((prev) => prev.map((p) => p.id === id ? { ...p, ativo: novoAtivo } : p))
    try {
      await toggleAtivoRemoto(id, novoAtivo)
      setErroSync(null)
    } catch (e) {
      setErroSync('Erro ao atualizar status remotamente.')
    }
  }

  return (
    <SiteContext.Provider value={{
      config, setConfig,
      produtos, setProdutos,
      salvarProduto, toggleAtivoProduto,
      destaqueIds, setDestaqueIds,
      carregando, erroSync,
      supabaseAtivo: !!supabase,
    }}>
      {children}
    </SiteContext.Provider>
  )
}

export function useSite() {
  return useContext(SiteContext)
}
