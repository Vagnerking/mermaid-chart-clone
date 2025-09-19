import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Users, Download, Eye, GitBranch, Palette } from 'lucide-react';
import { useStore } from '../store';

const templates = [
  {
    id: 'flowchart',
    name: 'Flowchart',
    description: 'Perfect for process flows and decision trees',
    code: `flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Process]
    B -->|No| D[End]
    C --> D`,
    icon: GitBranch
  },
  {
    id: 'sequence',
    name: 'Sequence Diagram',
    description: 'Ideal for showing interactions over time',
    code: `sequenceDiagram
    participant A as Alice
    participant B as Bob
    A->>B: Hello Bob!
    B-->>A: Hello Alice!`,
    icon: Users
  },
  {
    id: 'gantt',
    name: 'Gantt Chart',
    description: 'Great for project timeline management',
    code: `gantt
    title Project Timeline
    dateFormat YYYY-MM-DD
    section Phase 1
    Task 1: 2024-01-01, 30d
    Task 2: 2024-01-15, 20d`,
    icon: Eye
  }
];

const features = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Create diagrams in seconds with our intuitive editor'
  },
  {
    icon: Users,
    title: 'Real-time Collaboration',
    description: 'Work together with your team in real-time'
  },
  {
    icon: Download,
    title: 'Export Anywhere',
    description: 'Export to PNG, SVG, PDF and more formats'
  },
  {
    icon: Palette,
    title: 'Beautiful Themes',
    description: 'Choose from multiple themes and customization options'
  }
];

export default function Home() {
  const { auth } = useStore();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <section className="relative px-6 py-20 sm:py-32">
        <div className="mx-auto max-w-7xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Create Beautiful
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {' '}Diagrams{' '}
            </span>
            Effortlessly
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-600 max-w-3xl mx-auto">
            The most intuitive way to create flowcharts, sequence diagrams, and more.
            Collaborate in real-time, export anywhere, and bring your ideas to life.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link
              to={auth.isAuthenticated ? "/editor" : "/register"}
              className="rounded-md bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors flex items-center gap-2"
            >
              {auth.isAuthenticated ? 'Start Creating' : 'Get Started'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/editor/demo"
              className="text-sm font-semibold leading-6 text-gray-900 hover:text-blue-600 transition-colors"
            >
              Try Demo <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need to create amazing diagrams
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Powerful features that make diagram creation a breeze
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                    <Icon className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="mt-6 text-lg font-semibold text-gray-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Templates Section */}
      <section className="py-20 bg-gray-50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Start with a template
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Choose from our collection of professionally designed templates
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => {
              const Icon = template.icon;
              return (
                <div
                  key={template.id}
                  className="group relative overflow-hidden rounded-lg bg-white p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                      <Icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {template.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {template.description}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-md bg-gray-100 p-4">
                    <pre className="text-xs text-gray-700 overflow-hidden">
                      {template.code}
                    </pre>
                  </div>
                  <Link
                    to={`/editor?template=${template.id}`}
                    className="absolute inset-0 z-10"
                  >
                    <span className="sr-only">Use {template.name} template</span>
                  </Link>
                </div>
              );
            })}
          </div>
          <div className="mt-12 text-center">
            <Link
              to="/templates"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-500 font-medium"
            >
              View all templates
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to start creating?
          </h2>
          <p className="mt-4 text-lg text-blue-100">
            Join thousands of users who trust us with their diagrams
          </p>
          <div className="mt-8">
            <Link
              to={auth.isAuthenticated ? "/editor" : "/register"}
              className="rounded-md bg-white px-6 py-3 text-sm font-semibold text-blue-600 shadow-sm hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors inline-flex items-center gap-2"
            >
              {auth.isAuthenticated ? 'Start Creating' : 'Sign Up Free'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}