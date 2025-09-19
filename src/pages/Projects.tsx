import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Share2, 
  Copy, 
  Folder, 
  FolderPlus,
  Calendar,
  User
} from 'lucide-react';
import { useStore } from '../store';
import { toast } from 'sonner';

type ViewMode = 'grid' | 'list';
type SortBy = 'name' | 'modified' | 'created';
type FilterBy = 'all' | 'diagrams' | 'folders';

interface ProjectItem {
  id: string;
  name: string;
  type: 'diagram' | 'folder';
  description?: string;
  diagramType?: string;
  createdAt: string;
  updatedAt: string;
  isShared?: boolean;
  collaborators?: number;
  thumbnail?: string;
}

// Mock data - replace with actual Supabase data
const mockProjects: ProjectItem[] = [
  {
    id: '1',
    name: 'User Flow Diagram',
    type: 'diagram',
    description: 'Main user authentication flow',
    diagramType: 'flowchart',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-16T14:30:00Z',
    isShared: true,
    collaborators: 3
  },
  {
    id: '2',
    name: 'API Documentation',
    type: 'folder',
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-16T16:00:00Z'
  },
  {
    id: '3',
    name: 'Database Schema',
    type: 'diagram',
    description: 'Entity relationship diagram',
    diagramType: 'erDiagram',
    createdAt: '2024-01-12T11:00:00Z',
    updatedAt: '2024-01-15T09:15:00Z',
    collaborators: 1
  },
  {
    id: '4',
    name: 'Project Timeline',
    type: 'diagram',
    description: 'Q1 development roadmap',
    diagramType: 'gantt',
    createdAt: '2024-01-08T08:00:00Z',
    updatedAt: '2024-01-14T17:45:00Z',
    isShared: false
  }
];

export default function Projects() {
  const [projects, setProjects] = useState<ProjectItem[]>(mockProjects);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortBy>('modified');
  const [filterBy, setFilterBy] = useState<FilterBy>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  
  const { auth } = useStore();

  // Filter and sort projects
  const filteredProjects = projects
    .filter(project => {
      if (filterBy !== 'all' && project.type !== filterBy.slice(0, -1)) return false;
      if (searchQuery && !project.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'modified':
        default:
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    
    const newFolder: ProjectItem = {
      id: Date.now().toString(),
      name: newFolderName,
      type: 'folder',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    setProjects(prev => [newFolder, ...prev]);
    setNewFolderName('');
    setShowNewFolderDialog(false);
    toast.success('Folder created successfully!');
  };

  const handleDeleteItem = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    toast.success('Item deleted successfully!');
  };

  const handleDuplicateItem = (id: string) => {
    const item = projects.find(p => p.id === id);
    if (!item) return;
    
    const duplicate: ProjectItem = {
      ...item,
      id: Date.now().toString(),
      name: `${item.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    setProjects(prev => [duplicate, ...prev]);
    toast.success('Item duplicated successfully!');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 24 * 7) {
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const ProjectCard = ({ project }: { project: ProjectItem }) => {
    const [showMenu, setShowMenu] = useState(false);
    
    return (
      <div className="group relative bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all">
        <div className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              {project.type === 'folder' ? (
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                  <Folder className="h-5 w-5 text-blue-600" />
                </div>
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                  <div className="h-5 w-5 bg-green-600 rounded" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-gray-900 truncate">
                  {project.name}
                </h3>
                {project.description && (
                  <p className="text-xs text-gray-500 truncate mt-1">
                    {project.description}
                  </p>
                )}
              </div>
            </div>
            
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
              
              {showMenu && (
                <div className="absolute right-0 top-6 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-10">
                  <Link
                    to={`/editor/${project.id}`}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDuplicateItem(project.id)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full text-left"
                  >
                    <Copy className="h-4 w-4" />
                    Duplicate
                  </button>
                  <button
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full text-left"
                  >
                    <Share2 className="h-4 w-4" />
                    Share
                  </button>
                  <hr className="my-1" />
                  <button
                    onClick={() => handleDeleteItem(project.id)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(project.updatedAt)}
              </span>
              {project.collaborators && project.collaborators > 0 && (
                <span className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {project.collaborators}
                </span>
              )}
            </div>
            {project.isShared && (
              <span className="text-blue-600 font-medium">Shared</span>
            )}
          </div>
        </div>
        
        <Link
          to={project.type === 'folder' ? `/projects?folder=${project.id}` : `/editor/${project.id}`}
          className="absolute inset-0 z-0"
        >
          <span className="sr-only">
            {project.type === 'folder' ? 'Open folder' : 'Edit diagram'} {project.name}
          </span>
        </Link>
      </div>
    );
  };

  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to view your projects.</p>
          <Link
            to="/login"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Log In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Projects</h1>
            <p className="text-gray-600 mt-1">
              {filteredProjects.length} {filteredProjects.length === 1 ? 'item' : 'items'}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Link
              to="/editor"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              New Diagram
            </Link>
            
            <button
              onClick={() => setShowNewFolderDialog(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200"
            >
              <FolderPlus className="h-4 w-4" />
              New Folder
            </button>
          </div>
        </div>
        
        {/* Filters and Search */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value as FilterBy)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Items</option>
              <option value="diagrams">Diagrams Only</option>
              <option value="folders">Folders Only</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="modified">Last Modified</option>
              <option value="created">Date Created</option>
              <option value="name">Name</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        {/* Projects Grid/List */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Folder className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery ? 'Try adjusting your search terms.' : 'Create your first diagram to get started.'}
            </p>
            {!searchQuery && (
              <Link
                to="/editor"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Create Diagram
              </Link>
            )}
          </div>
        ) : (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
            : 'space-y-2'
          }>
            {filteredProjects.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
      
      {/* New Folder Dialog */}
      {showNewFolderDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Folder</h3>
            <input
              type="text"
              placeholder="Folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
              autoFocus
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowNewFolderDialog(false);
                  setNewFolderName('');
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFolder}
                disabled={!newFolderName.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}