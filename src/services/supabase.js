import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// Se as variáveis não estiverem definidas, supabase será null
// e os serviços usarão o fallback local automaticamente.
export const supabase = url && key ? createClient(url, key) : null
