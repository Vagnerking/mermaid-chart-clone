import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

const supabaseUrl = 'https://dxpdokyhxnvqseracltw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4cGRva3loeG52cXNlcmFjbHR3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyOTEzOTgsImV4cCI6MjA3Mzg2NzM5OH0.QaeIy54ofUkQX1aroT15Ird-dt66asXDtq_Pal6lQQ0';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Auth helpers
export const auth = {
  signUp: async (email: string, password: string, metadata?: any) => {
    return await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata
      }
    });
  },

  signIn: async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({
      email,
      password
    });
  },

  signOut: async () => {
    return await supabase.auth.signOut();
  },

  getCurrentUser: () => {
    return supabase.auth.getUser();
  },

  onAuthStateChange: (callback: (event: string, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback);
  }
};

// Database helpers
export const db = {
  // Diagrams
  getDiagrams: async (userId: string) => {
    return await supabase
      .from('diagrams')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
  },

  createDiagram: async (diagram: any) => {
    return await supabase
      .from('diagrams')
      .insert(diagram)
      .select()
      .single();
  },

  updateDiagram: async (id: string, updates: any) => {
    return await supabase
      .from('diagrams')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
  },

  deleteDiagram: async (id: string) => {
    return await supabase
      .from('diagrams')
      .delete()
      .eq('id', id);
  },

  // Folders
  getFolders: async (userId: string) => {
    return await supabase
      .from('folders')
      .select('*')
      .eq('user_id', userId)
      .order('name');
  },

  createFolder: async (folder: any) => {
    return await supabase
      .from('folders')
      .insert(folder)
      .select()
      .single();
  },

  updateFolder: async (id: string, updates: any) => {
    return await supabase
      .from('folders')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
  },

  deleteFolder: async (id: string) => {
    return await supabase
      .from('folders')
      .delete()
      .eq('id', id);
  },

  // Collaborations
  getCollaborations: async (userId: string) => {
    return await supabase
      .from('collaborations')
      .select(`
        *,
        diagram:diagrams(*),
        collaborator:profiles(*)
      `)
      .eq('user_id', userId);
  },

  addCollaborator: async (diagramId: string, userId: string, role: string) => {
    return await supabase
      .from('collaborations')
      .insert({
        diagram_id: diagramId,
        user_id: userId,
        role
      })
      .select()
      .single();
  },

  removeCollaborator: async (diagramId: string, userId: string) => {
    return await supabase
      .from('collaborations')
      .delete()
      .eq('diagram_id', diagramId)
      .eq('user_id', userId);
  },

  // Profiles
  getProfile: async (userId: string) => {
    return await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
  },

  updateProfile: async (userId: string, updates: any) => {
    return await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
  }
};

// Real-time subscriptions
export const subscriptions = {
  subscribeToDiagram: (diagramId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`diagram:${diagramId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'diagrams',
          filter: `id=eq.${diagramId}`
        },
        callback
      )
      .subscribe();
  },

  subscribeToUserDiagrams: (userId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`user_diagrams:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'diagrams',
          filter: `user_id=eq.${userId}`
        },
        callback
      )
      .subscribe();
  },

  unsubscribe: (subscription: any) => {
    return supabase.removeChannel(subscription);
  }
};

export default supabase;