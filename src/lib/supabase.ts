import { createClient } from '@supabase/supabase-js'

// Valores padrão vazios para evitar erro durante build
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Criar cliente apenas se as variáveis estiverem disponíveis
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export type Database = {
  users: {
    id: string
    email: string
    name: string
    initial_stress_level: number
    photo_url?: string
    created_at: string
  }
  trainings: {
    id: string
    user_id: string
    exercise: string
    duration: number
    mood_after: number
    created_at: string
  }
}
