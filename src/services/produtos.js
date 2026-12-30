/**
 * src/services/produtos.js
 *
 * Adaptador de dados — troca o fallback local pelo Supabase sem mudar os componentes.
 *
 * Para ativar o Supabase:
 *   1. npm install @supabase/supabase-js
 *   2. Crie .env com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
 *   3. Descomente o bloco Supabase abaixo e comente o bloco "fallback local"
 *
 * Segurança:
 *   - Use Row Level Security (RLS) no Supabase para que apenas usuários
 *     autenticados possam inserir/editar/deletar produtos.
 *   - NUNCA coloque lógica de autenticação ou senhas no frontend.
 */

import { produtos as dadosLocais } from '../data/produtos'

// ── FALLBACK LOCAL (ativo por padrão) ────────────────────────────────────────
export async function getProdutos() {
  return dadosLocais
}

export async function salvarProduto(produto) {
  // Em produção: substitua por supabase.from('produtos').upsert(produto)
  console.warn('salvarProduto: usando fallback local — dados não persistem.')
  return produto
}

export async function toggleAtivo(id, ativo) {
  // Em produção: substitua por supabase.from('produtos').update({ ativo }).eq('id', id)
  console.warn('toggleAtivo: usando fallback local — dados não persistem.')
  return { id, ativo }
}

// ── SUPABASE (descomente quando estiver pronto) ───────────────────────────────
/*
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

export async function getProdutos() {
  const { data, error } = await supabase.from('produtos').select('*').order('id')
  if (error) throw error
  return data
}

export async function salvarProduto(produto) {
  const { data, error } = await supabase.from('produtos').upsert(produto).select().single()
  if (error) throw error
  return data
}

export async function toggleAtivo(id, ativo) {
  const { error } = await supabase.from('produtos').update({ ativo }).eq('id', id)
  if (error) throw error
  return { id, ativo }
}
*/
