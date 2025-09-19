import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Share2, MessageSquare, Clock, Eye, Edit3, Trash2, UserPlus, Settings, Crown, Shield, User, Mail, Calendar, Search, Filter, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../store';

interface Collaborator {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'owner' | 'editor' | 'viewer';
  status: 'active' | 'pending' | 'inactive';
  lastActive: string;
  joinedAt: string;
}

interface SharedDiagram {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  owner: {
    name: string;
    email: string;
    avatar?: string;
  };
  collaborators: Collaborator[];
  permissions: {
    canEdit: boolean;
    canComment: boolean;
    canShare: boolean;
    canDelete: boolean;
  };
  lastModified: string;
  createdAt: string;
  isPublic: boolean;
  shareLink?: string;
}

interface Comment {
  id: string;
  author: {
    name: string;
    avatar?: string;
  };
  content: string;
  timestamp: string;
  replies?: Comment[];
}

const mockCollaborators: Collaborator[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'owner',
    status: 'active',
    lastActive: '2024-01-20T10:30:00Z',
    joinedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    role: 'editor',
    status: 'active',
    lastActive: '2024-01-20T09:15:00Z',
    joinedAt: '2024-01-05T00:00:00Z'
  },
  {
    id: '3',
    name: 'Bob Wilson',
    email: 'bob@example.com',
    role: 'viewer',
    status: 'pending',
    lastActive: '2024-01-19T16:45:00Z',
    joinedAt: '2024-01-15T00:00:00Z'
  }
];

const mockSharedDiagrams: SharedDiagram[] = [
  {
    id: '1',
    title: 'System Architecture',
    description: 'Main system architecture diagram for the project',
    thumbnail: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=system%20architecture%20diagram%20with%20microservices%20and%20databases%20professional%20design&image_size=landscape_4_3',
    owner: {
      name: 'John Doe',
      email: 'john@example.com'
    },
    collaborators: mockCollaborators,
    permissions: {
      canEdit: true,
      canComment: true,
      canShare: true,
      canDelete: false
    },
    lastModified: '2024-01-20T10:30:00Z',
    createdAt: '2024-01-01T00:00:00Z',
    isPublic: false
  },
  {
    id: '2',
    title: 'User Flow Diagram',
    description: 'Complete user journey and interaction flow',
    thumbnail: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=user%20flow%20diagram%20with%20decision%20points%20and%20user%20interactions%20clean%20design&image_size=landscape_4_3',
    owner: {
      name: 'Jane Smith',
      email: 'jane@example.com'
    },
    collaborators: mockCollaborators.slice(0, 2),
    permissions: {
      canEdit: false,
      canComment: true,
      canShare: false,
      canDelete: false
    },
    lastModified: '2024-01-19T14:20:00Z',
    createdAt: '2024-01-10T00:00:00Z',
    isPublic: true,
    shareLink: 'https://mermaidchart.com/share/abc123'
  }
];

const mockComments: Comment[] = [
  {
    id: '1',
    author: { name: 'Jane Smith' },
    content: 'Should we add error handling for the API calls?',
    timestamp: '2024-01-20T09:15:00Z',
    replies: [
      {
        id: '2',
        author: { name: 'John Doe' },
        content: 'Good point! I\'ll add that in the next iteration.',
        timestamp: '2024-01-20T09:30:00Z'
      }
    ]
  },
  {
    id: '3',
    author: { name: 'Bob Wilson' },
    content: 'The database connection looks good, but we might want to consider connection pooling.',
    timestamp: '2024-01-20T08:45:00Z'
  }
];

export default function Collaboration() {
  const { auth } = useStore();
  const [activeTab, setActiveTab] = useState<'shared' | 'collaborators' | 'comments'>('shared');
  const [selectedDiagram, setSelectedDiagram] = useState<string | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'editor' | 'viewer'>('viewer');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'owner' | 'editor' | 'viewer'>('all');

  const filteredDiagrams = mockSharedDiagrams.filter(diagram => {
    const matchesSearch = diagram.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         diagram.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const filteredCollaborators = mockCollaborators.filter(collaborator => {
    const matchesSearch = collaborator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         collaborator.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'all' || collaborator.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const handleInviteCollaborator = () => {
    if (!inviteEmail) {
      toast.error('Please enter an email address');
      return;
    }
    
    // TODO: Implement actual invitation logic
    toast.success(`Invitation sent to ${inviteEmail} as ${inviteRole}`);
    setInviteEmail('');
    setInviteRole('viewer');
    setShowInviteModal(false);
  };

  const handleRemoveCollaborator = (collaboratorId: string) => {
    // TODO: Implement remove collaborator logic
    toast.success('Collaborator removed');
  };

  const handleChangeRole = (collaboratorId: string, newRole: 'editor' | 'viewer') => {
    // TODO: Implement role change logic
    toast.success(`Role updated to ${newRole}`);
  };

  const handleShareDiagram = (diagramId: string) => {
    // TODO: Implement share logic
    const shareLink = `https://mermaidchart.com/share/${diagramId}`;
    navigator.clipboard.writeText(shareLink);
    toast.success('Share link copied to clipboard');
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'editor':
        return <Edit3 className="h-4 w-4 text-blue-500" />;
      case 'viewer':
        return <Eye className="h-4 w-4 text-gray-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Collaboration</h1>
              <p className="mt-2 text-gray-600">
                Work together on diagrams with your team members
              </p>
            </div>
            <button
              onClick={() => setShowInviteModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              Invite Collaborator
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'shared', label: 'Shared Diagrams', icon: <Share2 className="h-4 w-4" /> },
              { id: 'collaborators', label: 'Collaborators', icon: <Users className="h-4 w-4" /> },
              { id: 'comments', label: 'Recent Comments', icon: <MessageSquare className="h-4 w-4" /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Search and Filters */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {activeTab === 'collaborators' && (
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value as any)}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Roles</option>
                  <option value="owner">Owners</option>
                  <option value="editor">Editors</option>
                  <option value="viewer">Viewers</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        {activeTab === 'shared' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDiagrams.map((diagram) => (
              <div key={diagram.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                {/* Thumbnail */}
                <div className="aspect-video bg-gray-100 relative overflow-hidden">
                  <img
                    src={diagram.thumbnail}
                    alt={diagram.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzZiNzI4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkRpYWdyYW0gUHJldmlldyA8L3RleHQ+PC9zdmc+';
                    }}
                  />
                  <div className="absolute top-2 right-2 flex gap-1">
                    {diagram.isPublic && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                        Public
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{diagram.title}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{diagram.description}</p>
                    </div>
                    <div className="relative">
                      <button className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Owner */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                      <User className="h-3 w-3 text-gray-600" />
                    </div>
                    <span className="text-sm text-gray-600">{diagram.owner.name}</span>
                  </div>

                  {/* Collaborators */}
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex -space-x-2">
                      {diagram.collaborators.slice(0, 3).map((collaborator) => (
                        <div
                          key={collaborator.id}
                          className="w-6 h-6 bg-gray-300 rounded-full border-2 border-white flex items-center justify-center"
                          title={collaborator.name}
                        >
                          <User className="h-3 w-3 text-gray-600" />
                        </div>
                      ))}
                      {diagram.collaborators.length > 3 && (
                        <div className="w-6 h-6 bg-gray-100 rounded-full border-2 border-white flex items-center justify-center">
                          <span className="text-xs text-gray-600">+{diagram.collaborators.length - 3}</span>
                        </div>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      {diagram.collaborators.length} collaborator{diagram.collaborators.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <span>Modified {formatTimeAgo(diagram.lastModified)}</span>
                    <div className="flex items-center gap-3">
                      {diagram.permissions.canEdit && <Edit3 className="h-3 w-3" />}
                      {diagram.permissions.canComment && <MessageSquare className="h-3 w-3" />}
                      {diagram.permissions.canShare && <Share2 className="h-3 w-3" />}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      to={`/editor/${diagram.id}`}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors text-sm font-medium"
                    >
                      <Edit3 className="h-4 w-4" />
                      Open
                    </Link>
                    <button
                      onClick={() => handleShareDiagram(diagram.id)}
                      className="px-3 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                      title="Share"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'collaborators' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Collaborator
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Active
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="relative px-6 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCollaborators.map((collaborator) => (
                    <tr key={collaborator.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-gray-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{collaborator.name}</div>
                            <div className="text-sm text-gray-500">{collaborator.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {getRoleIcon(collaborator.role)}
                          <span className="text-sm text-gray-900 capitalize">{collaborator.role}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(collaborator.status)}`}>
                          {collaborator.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatTimeAgo(collaborator.lastActive)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(collaborator.joinedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center gap-2">
                          {collaborator.role !== 'owner' && (
                            <>
                              <select
                                value={collaborator.role}
                                onChange={(e) => handleChangeRole(collaborator.id, e.target.value as 'editor' | 'viewer')}
                                className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="editor">Editor</option>
                                <option value="viewer">Viewer</option>
                              </select>
                              <button
                                onClick={() => handleRemoveCollaborator(collaborator.id)}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                                title="Remove collaborator"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'comments' && (
          <div className="space-y-6">
            {mockComments.map((comment) => (
              <div key={comment.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-gray-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-gray-900">{comment.author.name}</span>
                      <span className="text-sm text-gray-500">{formatTimeAgo(comment.timestamp)}</span>
                    </div>
                    <p className="text-gray-700 mb-4">{comment.content}</p>
                    
                    {comment.replies && comment.replies.length > 0 && (
                      <div className="ml-6 space-y-4">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="flex items-start gap-3">
                            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                              <User className="h-4 w-4 text-gray-600" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-gray-900 text-sm">{reply.author.name}</span>
                                <span className="text-xs text-gray-500">{formatTimeAgo(reply.timestamp)}</span>
                              </div>
                              <p className="text-gray-700 text-sm">{reply.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4 mt-4">
                      <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                        Reply
                      </button>
                      <button className="text-sm text-gray-500 hover:text-gray-700">
                        Like
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty States */}
        {((activeTab === 'shared' && filteredDiagrams.length === 0) ||
          (activeTab === 'collaborators' && filteredCollaborators.length === 0) ||
          (activeTab === 'comments' && mockComments.length === 0)) && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              {activeTab === 'shared' && <Share2 className="h-8 w-8 text-gray-400" />}
              {activeTab === 'collaborators' && <Users className="h-8 w-8 text-gray-400" />}
              {activeTab === 'comments' && <MessageSquare className="h-8 w-8 text-gray-400" />}
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No {activeTab} found
            </h3>
            <p className="text-gray-500 mb-4">
              {activeTab === 'shared' && 'Start collaborating by sharing your diagrams with team members.'}
              {activeTab === 'collaborators' && 'Invite team members to collaborate on your diagrams.'}
              {activeTab === 'comments' && 'No recent comments on shared diagrams.'}
            </p>
            {activeTab !== 'comments' && (
              <button
                onClick={() => setShowInviteModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Invite Collaborator
              </button>
            )}
          </div>
        )}
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Invite Collaborator</h3>
                <button
                  onClick={() => setShowInviteModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  &#x2715;
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@example.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                    Role
                  </label>
                  <select
                    id="role"
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as 'editor' | 'viewer')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="viewer">Viewer - Can view and comment</option>
                    <option value="editor">Editor - Can edit and comment</option>
                  </select>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleInviteCollaborator}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                >
                  Send Invitation
                </button>
                <button
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}