import { createContext, useContext, useState } from 'react'
import { configSite as configPadrao } from '../data/config'
import { produtos as produtosPadrao, destaqueIds as destaqueIdsPadrao } from '../data/produtos'

const CONFIG_KEY = 'radar_config'
const PRODUTOS_KEY = 'radar_produtos'
const DESTAQUES_KEY = 'radar_destaques'

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback }
}

const SiteContext = createContext(null)

export function SiteProvider({ children }) {
  const [config, setConfigState] = useState(() => load(CONFIG_KEY, configPadrao))
  const [produtos, setProdutosState] = useState(() => load(PRODUTOS_KEY, produtosPadrao))
  const [destaqueIds, setDestaqueIdsState] = useState(() => load(DESTAQUES_KEY, destaqueIdsPadrao))

  function setConfig(novo) {
    const val = typeof novo === 'function' ? novo(config) : novo
    setConfigState(val)
    localStorage.setItem(CONFIG_KEY, JSON.stringify(val))
  }

  function setProdutos(novo) {
    const val = typeof novo === 'function' ? novo(produtos) : novo
    setProdutosState(val)
    localStorage.setItem(PRODUTOS_KEY, JSON.stringify(val))
  }

  function setDestaqueIds(novo) {
    const val = typeof novo === 'function' ? novo(destaqueIds) : novo
    setDestaqueIdsState(val)
    localStorage.setItem(DESTAQUES_KEY, JSON.stringify(val))
  }

  function salvarProduto(produto) {
    setProdutos((prev) => {
      const existe = prev.find((p) => p.id === produto.id)
      return existe ? prev.map((p) => p.id === produto.id ? produto : p) : [...prev, produto]
    })
  }

  function toggleAtivoProduto(id) {
    setProdutos((prev) => prev.map((p) => p.id === id ? { ...p, ativo: !p.ativo } : p))
  }

  return (
    <SiteContext.Provider value={{ config, setConfig, produtos, setProdutos, salvarProduto, toggleAtivoProduto, destaqueIds, setDestaqueIds }}>
      {children}
    </SiteContext.Provider>
  )
}

export function useSite() {
  return useContext(SiteContext)
}
