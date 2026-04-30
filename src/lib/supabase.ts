import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Database {
  public: {
    Tables: {
      playlists: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      tracks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          artist: string;
          file_url: string;
          duration: number;
          bpm: number;
          key: string;
          genre: string;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          artist?: string;
          file_url: string;
          duration?: number;
          bpm?: number;
          key?: string;
          genre?: string;
          uploaded_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          artist?: string;
          file_url?: string;
          duration?: number;
          bpm?: number;
          key?: string;
          genre?: string;
          uploaded_at?: string;
        };
      };
    };
  };
}
