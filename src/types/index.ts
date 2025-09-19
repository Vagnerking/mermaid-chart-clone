// User types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  plan: 'free' | 'premium';
  created_at: string;
  updated_at: string;
}

// Diagram types
export interface Diagram {
  id: string;
  user_id: string;
  folder_id?: string;
  title: string;
  content: string;
  diagram_type: DiagramType;
  settings: DiagramSettings;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export type DiagramType = 
  | 'flowchart'
  | 'sequence'
  | 'class'
  | 'state'
  | 'gantt'
  | 'pie'
  | 'journey'
  | 'gitgraph'
  | 'er'
  | 'mindmap';

export interface DiagramSettings {
  theme?: 'default' | 'dark' | 'forest' | 'neutral';
  background?: string;
  primaryColor?: string;
  primaryTextColor?: string;
  primaryBorderColor?: string;
  lineColor?: string;
  secondaryColor?: string;
  tertiaryColor?: string;
}

// Folder types
export interface Folder {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

// Collaboration types
export interface Collaboration {
  id: string;
  diagram_id: string;
  user_id: string;
  permission: 'view' | 'edit' | 'admin';
  joined_at: string;
}

export interface Collaborator {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'editor' | 'viewer';
  status: 'active' | 'pending' | 'inactive';
  lastActive: string;
  joinedAt: string;
  avatar?: string;
}

// Share types
export interface Share {
  id: string;
  diagram_id: string;
  share_token: string;
  permission: 'view' | 'edit';
  expires_at?: string;
  created_at: string;
}

// Version types
export interface Version {
  id: string;
  diagram_id: string;
  content: string;
  change_description?: string;
  created_at: string;
}

// Template types
export interface Template {
  id: string;
  name: string;
  description: string;
  diagram_type: DiagramType;
  content: string;
  preview_url?: string;
  category: string;
}

// Export types
export type ExportFormat = 'png' | 'svg' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  quality?: number;
  width?: number;
  height?: number;
  background?: string;
}

// Editor types
export interface EditorState {
  content: string;
  cursorPosition: number;
  isValid: boolean;
  error?: string;
}

// Collaboration real-time types
export interface CollaborationCursor {
  userId: string;
  userName: string;
  position: number;
  color: string;
}

export interface CollaborationChange {
  userId: string;
  userName: string;
  content: string;
  timestamp: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Auth types
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  name: string;
}

// Store types
export interface AppState {
  auth: AuthState;
  diagrams: Diagram[];
  folders: Folder[];
  currentDiagram: Diagram | null;
  isLoading: boolean;
  error: string | null;
}

// Component props types
export interface DiagramCardProps {
  diagram: Diagram;
  onEdit: (diagram: Diagram) => void;
  onDelete: (id: string) => void;
  onShare: (diagram: Diagram) => void;
}

export interface TemplateCardProps {
  template: Template;
  onSelect: (template: Template) => void;
}

export interface FolderProps {
  folder: Folder;
  diagrams: Diagram[];
  onEdit: (folder: Folder) => void;
  onDelete: (id: string) => void;
}