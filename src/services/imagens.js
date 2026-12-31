/**
 * src/services/imagens.js
 *
 * Faz upload de imagens para o bucket 'imagens' do Supabase Storage.
 * Se Supabase não estiver configurado, retorna a URL base64 diretamente
 * (funciona local, mas não sincroniza entre dispositivos).
 */
import { supabase } from './supabase'

export async function uploadImagem(base64ouFile, pasta = 'geral') {
  // Se for string base64 e não tiver Supabase, retorna direto
  if (!supabase) return typeof base64ouFile === 'string' ? base64ouFile : null

  let file = base64ouFile

  // Converte base64 para File se necessário
  if (typeof base64ouFile === 'string' && base64ouFile.startsWith('data:')) {
    const res = await fetch(base64ouFile)
    const blob = await res.blob()
    const ext = blob.type.split('/')[1] || 'jpg'
    file = new File([blob], `${Date.now()}.${ext}`, { type: blob.type })
  }

  const nome = `${pasta}/${Date.now()}-${file.name || 'imagem.jpg'}`
  const { data, error } = await supabase.storage
    .from('imagens')
    .upload(nome, file, { upsert: true })

  if (error) {
    console.warn('Upload falhou, usando base64:', error.message)
    // fallback: retorna base64 se disponível
    if (typeof base64ouFile === 'string') return base64ouFile
    return null
  }

  const { data: urlData } = supabase.storage.from('imagens').getPublicUrl(data.path)
  return urlData.publicUrl
}
