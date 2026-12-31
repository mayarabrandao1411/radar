/**
 * src/services/config.js
 *
 * Lê/salva a configuração do site (nome, bio, banners, categorias, redes)
 * na tabela `site_config` do Supabase (linha única, id = 1).
 * Fallback: localStorage.
 */
import { supabase } from './supabase'
import { configSite as configPadrao } from '../data/config'

const LS_KEY = 'radar_config'

function loadLocal() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || configPadrao } catch { return configPadrao }
}
function saveLocal(cfg) {
  localStorage.setItem(LS_KEY, JSON.stringify(cfg))
}

export async function getConfig() {
  if (!supabase) return loadLocal()
  const { data, error } = await supabase
    .from('site_config')
    .select('dados')
    .eq('id', 1)
    .single()
  if (error || !data) {
    console.warn('Supabase getConfig falhou, usando local:', error?.message)
    return loadLocal()
  }
  const cfg = data.dados
  saveLocal(cfg)
  return cfg
}

export async function salvarConfig(cfg) {
  saveLocal(cfg) // sempre salva local como cache
  if (!supabase) return cfg
  const { error } = await supabase
    .from('site_config')
    .upsert({ id: 1, dados: cfg })
  if (error) { console.error('Supabase salvarConfig erro:', error); throw new Error(error.message) }
  return cfg
}
