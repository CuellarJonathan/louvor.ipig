import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env.local file or Vercel environment variables.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

// Tipos para as tabelas do banco de dados
export type Database = {
  public: {
    Tables: {
      songs: {
        Row: {
          id: string
          number: number
          title: string
          lyrics: string | null
          song_key: string | null
          author: string | null
          song_type: 'folder' | 'hymnal' | 'other'
          tags: string[] | null
          observations: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['songs']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['songs']['Insert']>
      }
      setlists: {
        Row: {
          id: string
          service_date: string
          period: 'morning' | 'evening' | 'other'
          observations: string | null
          created_at: string
          updated_at: string
          created_by: string
        }
        Insert: Omit<Database['public']['Tables']['setlists']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['setlists']['Insert']>
      }
      setlist_items: {
        Row: {
          id: string
          setlist_id: string
          song_id: string
          position: number
          item_type: 'normal' | 'medley'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['setlist_items']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['setlist_items']['Insert']>
      }
      setlist_item_songs: {
        Row: {
          id: string
          setlist_item_id: string
          song_id: string
          position: number
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['setlist_item_songs']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['setlist_item_songs']['Insert']>
      }
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          user_role: 'admin' | 'user' | 'viewer'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      chord_files: {
        Row: {
          id: string
          song_id: string
          file_url: string
          file_name: string
          version: number
          is_primary: boolean
          created_at: string
          created_by: string
        }
        Insert: Omit<Database['public']['Tables']['chord_files']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['chord_files']['Insert']>
      }
      medleys: {
        Row: {
          id: string
          name: string
          description: string | null
          song_key: string | null
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: Omit<Database['public']['Tables']['medleys']['Row'], 'id' | 'created_at' | 'updated_at' | 'created_by'>
        Update: Partial<Database['public']['Tables']['medleys']['Insert'] & { created_by?: string | null }>
      }
      songs_medleys: {
        Row: {
          id: string
          medley_id: string
          song_id: string
          position: number
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['songs_medleys']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['songs_medleys']['Insert']>
      }
    }
  }
}
