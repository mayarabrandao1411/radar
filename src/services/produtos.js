/**
 * src/services/produtos.js
 *
 * Tenta usar Supabase. Se não estiver configurado ou falhar,
 * cai automaticamente no localStorage/dados locais.
 */
import { supabase } from './supabase'
import { produtos as dadosLocais } from '../data/produtos'

const LS_KEY = 'radar_produtos'

function loadLocal() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || dadosLocais } catch { return dadosLocais }
}
function saveLocal(lista) {
  localStorage.setItem(LS_KEY, JSON.stringify(lista))
}

export async function getProdutos() {
  if (!supabase) return loadLocal()
  const { data, error } = await supabase.from('produtos').select('*').order('id')
  if (error) { console.warn('Supabase getProdutos falhou, usando local:', error.message); return loadLocal() }
  saveLocal(data) // atualiza cache local
  return data
}

export async function salvarProduto(produto) {
  if (!supabase) { /* salva só local — contexto já faz isso */ return produto }
  const { data, error } = await supabase.from('produtos').upsert(produto).select().single()
  if (error) { console.error('Supabase salvarProduto erro:', error); throw new Error(error.message) }
  return data
}

export async function toggleAtivo(id, ativo) {
  if (!supabase) return { id, ativo }
  const { error } = await supabase.from('produtos').update({ ativo }).eq('id', id)
  if (error) { console.error('Supabase toggleAtivo erro:', error); throw new Error(error.message) }
  return { id, ativo }
}

export async function deletarProduto(id) {
  if (!supabase) return
  const { error } = await supabase.from('produtos').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
