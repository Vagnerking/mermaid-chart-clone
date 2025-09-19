import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Eye, Copy, Heart, Star, Clock, TrendingUp, Users, Database, GitBranch, Workflow } from 'lucide-react';
import { toast } from 'sonner';

interface Template {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  likes: number;
  uses: number;
  author: string;
  createdAt: string;
  tags: string[];
  preview: string;
  code: string;
}

const categories = [
  { id: 'all', label: 'All Templates', icon: <Workflow className="h-4 w-4" /> },
  { id: 'flowchart', label: 'Flowcharts', icon: <GitBranch className="h-4 w-4" /> },
  { id: 'sequence', label: 'Sequence Diagrams', icon: <Clock className="h-4 w-4" /> },
  { id: 'class', label: 'Class Diagrams', icon: <Database className="h-4 w-4" /> },
  { id: 'state', label: 'State Diagrams', icon: <TrendingUp className="h-4 w-4" /> },
  { id: 'er', label: 'ER Diagrams', icon: <Database className="h-4 w-4" /> },
  { id: 'gantt', label: 'Gantt Charts', icon: <Clock className="h-4 w-4" /> },
  { id: 'pie', label: 'Pie Charts', icon: <TrendingUp className="h-4 w-4" /> },
];

const mockTemplates: Template[] = [
  {
    id: '1',
    title: 'Simple Flowchart',
    description: 'A basic flowchart template for decision-making processes',
    category: 'flowchart',
    difficulty: 'Beginner',
    likes: 245,
    uses: 1200,
    author: 'MermaidChart Team',
    createdAt: '2024-01-15',
    tags: ['decision', 'process', 'basic'],
    preview: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=simple%20flowchart%20diagram%20with%20decision%20nodes%20and%20process%20boxes%20clean%20minimal%20design&image_size=landscape_4_3',
    code: `flowchart TD
    A[Start] --> B{Is it?}
    B -->|Yes| C[OK]
    C --> D[Rethink]
    D --> B
    B ---->|No| E[End]`
  },
  {
    id: '2',
    title: 'User Authentication Flow',
    description: 'Complete user authentication and authorization flowchart',
    category: 'flowchart',
    difficulty: 'Intermediate',
    likes: 189,
    uses: 856,
    author: 'DevFlow Studio',
    createdAt: '2024-01-10',
    tags: ['authentication', 'security', 'user-flow'],
    preview: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=user%20authentication%20flowchart%20with%20login%20registration%20and%20security%20checks%20professional%20design&image_size=landscape_4_3',
    code: `flowchart TD
    A[User Access] --> B{Logged In?}
    B -->|No| C[Login Page]
    C --> D[Enter Credentials]
    D --> E{Valid?}
    E -->|No| F[Error Message]
    F --> C
    E -->|Yes| G[Dashboard]
    B -->|Yes| G`
  },
  {
    id: '3',
    title: 'API Sequence Diagram',
    description: 'REST API interaction sequence between client and server',
    category: 'sequence',
    difficulty: 'Intermediate',
    likes: 167,
    uses: 743,
    author: 'API Masters',
    createdAt: '2024-01-08',
    tags: ['api', 'rest', 'sequence'],
    preview: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=sequence%20diagram%20showing%20API%20interactions%20between%20client%20and%20server%20with%20request%20response%20flow&image_size=landscape_4_3',
    code: `sequenceDiagram
    participant C as Client
    participant S as Server
    participant DB as Database
    
    C->>S: POST /api/login
    S->>DB: Validate credentials
    DB-->>S: User data
    S-->>C: JWT Token`
  },
  {
    id: '4',
    title: 'E-commerce Class Diagram',
    description: 'Object-oriented design for an e-commerce system',
    category: 'class',
    difficulty: 'Advanced',
    likes: 134,
    uses: 567,
    author: 'OOP Experts',
    createdAt: '2024-01-05',
    tags: ['ecommerce', 'oop', 'design'],
    preview: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=class%20diagram%20for%20ecommerce%20system%20with%20user%20product%20order%20classes%20and%20relationships&image_size=landscape_4_3',
    code: `classDiagram
    class User {
        +String name
        +String email
        +login()
        +logout()
    }
    class Product {
        +String name
        +Float price
        +Int stock
    }
    User --> Order
    Order --> Product`
  },
  {
    id: '5',
    title: 'State Machine Diagram',
    description: 'Order processing state machine with transitions',
    category: 'state',
    difficulty: 'Advanced',
    likes: 98,
    uses: 432,
    author: 'State Logic Pro',
    createdAt: '2024-01-03',
    tags: ['state-machine', 'order', 'transitions'],
    preview: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=state%20machine%20diagram%20showing%20order%20processing%20states%20and%20transitions%20clean%20design&image_size=landscape_4_3',
    code: `stateDiagram-v2
    [*] --> Pending
    Pending --> Processing : confirm
    Processing --> Shipped : ship
    Shipped --> Delivered : deliver
    Delivered --> [*]`
  },
  {
    id: '6',
    title: 'Project Timeline',
    description: 'Gantt chart template for project management',
    category: 'gantt',
    difficulty: 'Beginner',
    likes: 156,
    uses: 892,
    author: 'Project Pro',
    createdAt: '2024-01-01',
    tags: ['project', 'timeline', 'management'],
    preview: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=gantt%20chart%20project%20timeline%20with%20tasks%20and%20milestones%20professional%20layout&image_size=landscape_4_3',
    code: `gantt
    title Project Timeline
    dateFormat YYYY-MM-DD
    section Planning
    Research    :2024-01-01, 7d
    Design      :2024-01-08, 5d
    section Development
    Frontend    :2024-01-15, 14d
    Backend     :2024-01-20, 10d`
  }
];

export default function Templates() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [likedTemplates, setLikedTemplates] = useState<Set<string>>(new Set());

  const filteredTemplates = mockTemplates.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return b.likes - a.likes;
      case 'recent':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'used':
        return b.uses - a.uses;
      default:
        return 0;
    }
  });

  const handleLikeTemplate = (templateId: string) => {
    setLikedTemplates(prev => {
      const newSet = new Set(prev);
      if (newSet.has(templateId)) {
        newSet.delete(templateId);
        toast.success('Removed from favorites');
      } else {
        newSet.add(templateId);
        toast.success('Added to favorites');
      }
      return newSet;
    });
  };

  const handleUseTemplate = (template: Template) => {
    // TODO: Navigate to editor with template code
    toast.success(`Opening "${template.title}" in editor`);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied to clipboard');
  };

  const getDifficultyColor = (difficulty: Template['difficulty']) => {
    switch (difficulty) {
      case 'Beginner':
        return 'bg-green-100 text-green-800';
      case 'Intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'Advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Diagram Templates</h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Get started quickly with our collection of professionally designed diagram templates.
              Perfect for flowcharts, sequence diagrams, and more.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Search */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Sort */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="popular">Most Popular</option>
                  <option value="recent">Most Recent</option>
                  <option value="used">Most Used</option>
                </select>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="mt-6">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {category.icon}
                  {category.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              {/* Preview Image */}
              <div className="aspect-video bg-gray-100 relative overflow-hidden">
                <img
                  src={template.preview}
                  alt={template.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzZiNzI4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkRpYWdyYW0gUHJldmlldyA8L3RleHQ+PC9zdmc+';
                  }}
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  <button
                    onClick={() => handleLikeTemplate(template.id)}
                    className={`p-1.5 rounded-full backdrop-blur-sm transition-colors ${
                      likedTemplates.has(template.id)
                        ? 'bg-red-500 text-white'
                        : 'bg-white/80 text-gray-600 hover:bg-white'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${likedTemplates.has(template.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{template.title}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">{template.description}</p>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {template.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      {tag}
                    </span>
                  ))}
                  {template.tags.length > 3 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      +{template.tags.length - 3}
                    </span>
                  )}
                </div>

                {/* Metadata */}
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Heart className="h-4 w-4" />
                      <span>{template.likes}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{template.uses}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(template.difficulty)}`}>
                    {template.difficulty}
                  </span>
                </div>

                {/* Author and Date */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>by {template.author}</span>
                  <span>{new Date(template.createdAt).toLocaleDateString()}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link
                    to={`/editor?template=${template.id}`}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors text-sm font-medium"
                  >
                    <Eye className="h-4 w-4" />
                    Use Template
                  </Link>
                  <button
                    onClick={() => handleCopyCode(template.code)}
                    className="px-3 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                    title="Copy code"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Search className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
            <p className="text-gray-500 mb-4">
              Try adjusting your search criteria or browse different categories.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Can't find what you're looking for?</h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Start from scratch with our powerful editor or suggest a new template for the community.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/editor"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Create New Diagram
              </Link>
              <button className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors">
                Suggest Template
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}