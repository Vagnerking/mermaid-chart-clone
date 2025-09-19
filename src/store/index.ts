import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Diagram, Folder, Collaborator } from '../types';
import { auth, db } from '../lib/supabase';
import { toast } from 'sonner';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  initializeAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

interface DiagramState {
  diagrams: Diagram[];
  currentDiagram: Diagram | null;
  folders: Folder[];
  isLoading: boolean;
  error: string | null;
  
  // Diagram operations
  createDiagram: (diagram: Omit<Diagram, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDiagram: (id: string, updates: Partial<Diagram>) => void;
  deleteDiagram: (id: string) => void;
  setCurrentDiagram: (diagram: Diagram | null) => void;
  
  // Folder operations
  createFolder: (folder: Omit<Folder, 'id' | 'createdAt'>) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  
  // Fetch operations
  fetchDiagrams: () => Promise<void>;
  fetchFolders: () => Promise<void>;
}

interface UIState {
  theme: 'light' | 'dark' | 'auto';
  sidebarCollapsed: boolean;
  editorSettings: {
    fontSize: number;
    fontFamily: string;
    autoSave: boolean;
    showMinimap: boolean;
    wordWrap: boolean;
  };
  
  // UI actions
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;
  toggleSidebar: () => void;
  updateEditorSettings: (settings: Partial<UIState['editorSettings']>) => void;
}

interface CollaborationState {
  collaborators: Collaborator[];
  activeCollaborators: string[];
  isCollaborating: boolean;
  
  // Collaboration actions
  addCollaborator: (collaborator: Collaborator) => void;
  removeCollaborator: (id: string) => void;
  updateCollaboratorRole: (id: string, role: Collaborator['role']) => void;
  setActiveCollaborators: (ids: string[]) => void;
  startCollaboration: () => void;
  stopCollaboration: () => void;
}

// Auth Store
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      
      initializeAuth: async () => {
        set({ isLoading: true });
        try {
          const { data: { user } } = await auth.getCurrentUser();
          
          if (user) {
            const { data: profile } = await db.getProfile(user.id);
            
            const userProfile: User = {
              id: user.id,
              email: user.email || '',
              name: profile?.name || '',
              avatar: profile?.avatar_url || '',
              createdAt: user.created_at,
              preferences: profile?.preferences || {
                theme: 'light',
                defaultDiagramType: 'flowchart',
                autoSave: true
              }
            };
            
            set({ user: userProfile, isAuthenticated: true, isLoading: false });
          } else {
            set({ user: null, isAuthenticated: false, isLoading: false });
          }
        } catch (error) {
          console.error('Error initializing auth:', error);
          set({ user: null, isAuthenticated: false, isLoading: false });
        }
      },
      
      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const { data, error } = await auth.signIn(email, password);
          
          if (error) {
            toast.error(error.message);
            throw error;
          }
          
          if (data.user) {
            const { data: profile } = await db.getProfile(data.user.id);
            
            const user: User = {
              id: data.user.id,
              email: data.user.email || '',
              name: profile?.name || '',
              avatar: profile?.avatar_url || '',
              createdAt: data.user.created_at,
              preferences: profile?.preferences || {
                theme: 'light',
                defaultDiagramType: 'flowchart',
                autoSave: true
              }
            };
            
            set({ user, isAuthenticated: true, isLoading: false });
            toast.success('Successfully logged in!');
          }
        } catch (error: any) {
          set({ isLoading: false });
          toast.error(error.message || 'Login failed');
          throw error;
        }
      },
      
      register: async (email: string, password: string, name: string) => {
        set({ isLoading: true });
        try {
          const { data, error } = await auth.signUp(email, password, { name });
          
          if (error) {
            toast.error(error.message);
            throw error;
          }
          
          if (data.user) {
            const user: User = {
              id: data.user.id,
              email: data.user.email || '',
              name,
              avatar: '',
              createdAt: data.user.created_at,
              preferences: {
                theme: 'light',
                defaultDiagramType: 'flowchart',
                autoSave: true
              }
            };
            
            set({ user, isAuthenticated: true, isLoading: false });
            toast.success('Account created successfully!');
          }
        } catch (error: any) {
          set({ isLoading: false });
          toast.error(error.message || 'Registration failed');
          throw error;
        }
      },
      
      logout: async () => {
        try {
          await auth.signOut();
          set({ user: null, isAuthenticated: false });
          toast.success('Logged out successfully');
        } catch (error: any) {
          toast.error(error.message || 'Logout failed');
        }
      },
      
      updateProfile: async (updates: Partial<User>) => {
        const { user } = get();
        if (user) {
          try {
            const { data, error } = await db.updateProfile(user.id, {
              name: updates.name,
              avatar_url: updates.avatar,
              preferences: updates.preferences
            });
            
            if (error) {
              toast.error(error.message);
              throw error;
            }
            
            set({ user: { ...user, ...updates } });
            toast.success('Profile updated successfully');
          } catch (error: any) {
            toast.error(error.message || 'Failed to update profile');
            throw error;
          }
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        isAuthenticated: state.isAuthenticated 
      })
    }
  )
);

// Diagram Store
export const useDiagramStore = create<DiagramState>()((set, get) => ({
  diagrams: [],
  currentDiagram: null,
  folders: [],
  isLoading: false,
  error: null,
  
  createDiagram: (diagramData) => {
    const newDiagram: Diagram = {
      ...diagramData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    set(state => ({
      diagrams: [...state.diagrams, newDiagram]
    }));
  },
  
  updateDiagram: (id, updates) => {
    set(state => ({
      diagrams: state.diagrams.map(diagram => 
        diagram.id === id 
          ? { ...diagram, ...updates, updatedAt: new Date().toISOString() }
          : diagram
      ),
      currentDiagram: state.currentDiagram?.id === id 
        ? { ...state.currentDiagram, ...updates, updatedAt: new Date().toISOString() }
        : state.currentDiagram
    }));
  },
  
  deleteDiagram: (id) => {
    set(state => ({
      diagrams: state.diagrams.filter(diagram => diagram.id !== id),
      currentDiagram: state.currentDiagram?.id === id ? null : state.currentDiagram
    }));
  },
  
  setCurrentDiagram: (diagram) => {
    set({ currentDiagram: diagram });
  },
  
  createFolder: (folderData) => {
    const newFolder: Folder = {
      ...folderData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    
    set(state => ({
      folders: [...state.folders, newFolder]
    }));
  },
  
  updateFolder: (id, updates) => {
    set(state => ({
      folders: state.folders.map(folder => 
        folder.id === id ? { ...folder, ...updates } : folder
      )
    }));
  },
  
  deleteFolder: (id) => {
    set(state => ({
      folders: state.folders.filter(folder => folder.id !== id)
    }));
  },
  
  fetchDiagrams: async () => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Implement actual API call to Supabase
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data for now
      const mockDiagrams: Diagram[] = [
        {
          id: '1',
          title: 'System Architecture',
          content: 'graph TD\n    A[Client] --> B[Load Balancer]\n    B --> C[Server 1]\n    B --> D[Server 2]',
          type: 'flowchart',
          userId: '1',
          folderId: null,
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          tags: ['architecture', 'system']
        },
        {
          id: '2',
          title: 'User Flow',
          content: 'sequenceDiagram\n    participant U as User\n    participant S as System\n    U->>S: Login\n    S-->>U: Success',
          type: 'sequence',
          userId: '1',
          folderId: null,
          isPublic: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          tags: ['user-flow', 'sequence']
        }
      ];
      
      set({ diagrams: mockDiagrams, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch diagrams', isLoading: false });
    }
  },
  
  fetchFolders: async () => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Implement actual API call to Supabase
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock data for now
      const mockFolders: Folder[] = [
        {
          id: '1',
          name: 'Project Alpha',
          description: 'Diagrams for Project Alpha',
          userId: '1',
          parentId: null,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          name: 'Documentation',
          description: 'Technical documentation diagrams',
          userId: '1',
          parentId: null,
          createdAt: new Date().toISOString()
        }
      ];
      
      set({ folders: mockFolders, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch folders', isLoading: false });
    }
  }
}));

// UI Store
export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarCollapsed: false,
      editorSettings: {
        fontSize: 14,
        fontFamily: 'JetBrains Mono',
        autoSave: true,
        showMinimap: false,
        wordWrap: true
      },
      
      setTheme: (theme) => set({ theme }),
      
      toggleSidebar: () => set(state => ({ 
        sidebarCollapsed: !state.sidebarCollapsed 
      })),
      
      updateEditorSettings: (settings) => set(state => ({
        editorSettings: { ...state.editorSettings, ...settings }
      }))
    }),
    {
      name: 'ui-storage'
    }
  )
);

// Collaboration Store
export const useCollaborationStore = create<CollaborationState>()((set) => ({
  collaborators: [],
  activeCollaborators: [],
  isCollaborating: false,
  
  addCollaborator: (collaborator) => {
    set(state => ({
      collaborators: [...state.collaborators, collaborator]
    }));
  },
  
  removeCollaborator: (id) => {
    set(state => ({
      collaborators: state.collaborators.filter(c => c.id !== id),
      activeCollaborators: state.activeCollaborators.filter(cId => cId !== id)
    }));
  },
  
  updateCollaboratorRole: (id, role) => {
    set(state => ({
      collaborators: state.collaborators.map(c => 
        c.id === id ? { ...c, role } : c
      )
    }));
  },
  
  setActiveCollaborators: (ids) => {
    set({ activeCollaborators: ids });
  },
  
  startCollaboration: () => {
    set({ isCollaborating: true });
  },
  
  stopCollaboration: () => {
    set({ isCollaborating: false, activeCollaborators: [] });
  }
}));

// Export combined store hook for convenience
export const useStore = () => ({
  auth: useAuthStore(),
  diagrams: useDiagramStore(),
  ui: useUIStore(),
  collaboration: useCollaborationStore()
});