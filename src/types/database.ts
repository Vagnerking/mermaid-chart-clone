export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          name: string
          avatar_url: string | null
          created_at: string
          updated_at: string
          preferences: Json | null
        }
        Insert: {
          id: string
          email: string
          name: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          preferences?: Json | null
        }
        Update: {
          id?: string
          email?: string
          name?: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          preferences?: Json | null
        }
      }
      diagrams: {
        Row: {
          id: string
          title: string
          content: string
          type: string
          user_id: string
          folder_id: string | null
          is_public: boolean
          tags: string[] | null
          created_at: string
          updated_at: string
          version: number
        }
        Insert: {
          id?: string
          title: string
          content: string
          type: string
          user_id: string
          folder_id?: string | null
          is_public?: boolean
          tags?: string[] | null
          created_at?: string
          updated_at?: string
          version?: number
        }
        Update: {
          id?: string
          title?: string
          content?: string
          type?: string
          user_id?: string
          folder_id?: string | null
          is_public?: boolean
          tags?: string[] | null
          created_at?: string
          updated_at?: string
          version?: number
        }
      }
      folders: {
        Row: {
          id: string
          name: string
          description: string | null
          user_id: string
          parent_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          user_id: string
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          user_id?: string
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      collaborations: {
        Row: {
          id: string
          diagram_id: string
          user_id: string
          role: 'viewer' | 'editor' | 'owner'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          diagram_id: string
          user_id: string
          role: 'viewer' | 'editor' | 'owner'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          diagram_id?: string
          user_id?: string
          role?: 'viewer' | 'editor' | 'owner'
          created_at?: string
          updated_at?: string
        }
      }
      templates: {
        Row: {
          id: string
          title: string
          description: string | null
          content: string
          type: string
          category: string
          tags: string[] | null
          is_featured: boolean
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          content: string
          type: string
          category: string
          tags?: string[] | null
          is_featured?: boolean
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          content?: string
          type?: string
          category?: string
          tags?: string[] | null
          is_featured?: boolean
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      shares: {
        Row: {
          id: string
          diagram_id: string
          share_token: string
          expires_at: string | null
          password: string | null
          allow_comments: boolean
          allow_download: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          diagram_id: string
          share_token: string
          expires_at?: string | null
          password?: string | null
          allow_comments?: boolean
          allow_download?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          diagram_id?: string
          share_token?: string
          expires_at?: string | null
          password?: string | null
          allow_comments?: boolean
          allow_download?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      diagram_type: 'flowchart' | 'sequence' | 'class' | 'state' | 'er' | 'gantt' | 'pie' | 'journey' | 'gitgraph'
      collaboration_role: 'viewer' | 'editor' | 'owner'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (Database['public']['Tables'] & Database['public']['Views'])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions['schema']]['Tables'] &
        Database[PublicTableNameOrOptions['schema']]['Views'])
    : never = never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions['schema']]['Tables'] &
      Database[PublicTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (Database['public']['Tables'] &
      Database['public']['Views'])
  ? (Database['public']['Tables'] &
      Database['public']['Views'])[PublicTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof Database['public']['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof Database['public']['Tables']
  ? Database['public']['Tables'][PublicTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof Database['public']['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof Database['public']['Tables']
  ? Database['public']['Tables'][PublicTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof Database['public']['Enums']
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions['schema']]['Enums']
    : never = never
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions['schema']]['Enums'][EnumName]
  : PublicEnumNameOrOptions extends keyof Database['public']['Enums']
  ? Database['public']['Enums'][PublicEnumNameOrOptions]
  : never