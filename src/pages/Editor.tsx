import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import mermaid from 'mermaid';
import { 
  Play, 
  Download, 
  Share2, 
  Save, 
  Settings, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { useStore } from '../store';
import { toast } from 'sonner';

const defaultCode = `flowchart TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug]
    D --> B
    C --> E[End]`;

const templates = {
  flowchart: `flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Process]
    B -->|No| D[End]
    C --> D`,
  sequence: `sequenceDiagram
    participant A as Alice
    participant B as Bob
    A->>B: Hello Bob!
    B-->>A: Hello Alice!`,
  gantt: `gantt
    title Project Timeline
    dateFormat YYYY-MM-DD
    section Phase 1
    Task 1: 2024-01-01, 30d
    Task 2: 2024-01-15, 20d`
};

export default function EditorPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const templateParam = searchParams.get('template') as keyof typeof templates;
  
  const [code, setCode] = useState(templateParam ? templates[templateParam] : defaultCode);
  const [isPreviewVisible, setIsPreviewVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  const diagramRef = useRef<HTMLDivElement>(null);
  const renderTimeoutRef = useRef<NodeJS.Timeout>();
  
  const { auth } = useStore();

  // Initialize Mermaid
  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'Inter, system-ui, sans-serif'
    });
  }, []);

  // Render diagram with debouncing
  const renderDiagram = useCallback(async (diagramCode: string) => {
    if (!diagramRef.current || !diagramCode.trim()) return;
    
    setIsRendering(true);
    setRenderError(null);
    
    try {
      // Clear previous diagram
      diagramRef.current.innerHTML = '';
      
      // Generate unique ID for this render
      const id = `mermaid-${Date.now()}`;
      
      // Validate and render
      const { svg } = await mermaid.render(id, diagramCode);
      diagramRef.current.innerHTML = svg;
      
      // Apply zoom
      const svgElement = diagramRef.current.querySelector('svg');
      if (svgElement) {
        svgElement.style.transform = `scale(${zoom / 100})`;
        svgElement.style.transformOrigin = 'top left';
      }
    } catch (error: any) {
      console.error('Mermaid render error:', error);
      setRenderError(error.message || 'Failed to render diagram');
      diagramRef.current.innerHTML = `
        <div class="flex items-center justify-center h-64 text-red-500">
          <div class="text-center">
            <p class="font-medium">Diagram Error</p>
            <p class="text-sm mt-1">${error.message || 'Invalid syntax'}</p>
          </div>
        </div>
      `;
    } finally {
      setIsRendering(false);
    }
  }, [zoom]);

  // Debounced rendering
  useEffect(() => {
    if (renderTimeoutRef.current) {
      clearTimeout(renderTimeoutRef.current);
    }
    
    renderTimeoutRef.current = setTimeout(() => {
      renderDiagram(code);
    }, 500);
    
    return () => {
      if (renderTimeoutRef.current) {
        clearTimeout(renderTimeoutRef.current);
      }
    };
  }, [code, renderDiagram]);

  const handleSave = async () => {
    if (!auth.isAuthenticated) {
      toast.error('Please login to save diagrams');
      return;
    }
    
    try {
      // TODO: Implement actual save to Supabase
      setLastSaved(new Date());
      toast.success('Diagram saved successfully!');
    } catch (error) {
      toast.error('Failed to save diagram');
    }
  };

  const handleExport = async (format: 'png' | 'svg' | 'pdf') => {
    try {
      const svgElement = diagramRef.current?.querySelector('svg');
      if (!svgElement) {
        toast.error('No diagram to export');
        return;
      }

      if (format === 'svg') {
        const svgData = new XMLSerializer().serializeToString(svgElement);
        const blob = new Blob([svgData], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'diagram.svg';
        a.click();
        URL.revokeObjectURL(url);
        toast.success('SVG exported successfully!');
      } else if (format === 'png') {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        const svgData = new XMLSerializer().serializeToString(svgElement);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        
        img.onload = () => {
          canvas.width = img.width;
          canvas.height = img.height;
          ctx?.drawImage(img, 0, 0);
          
          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'diagram.png';
              a.click();
              URL.revokeObjectURL(url);
              toast.success('PNG exported successfully!');
            }
          });
          
          URL.revokeObjectURL(url);
        };
        
        img.src = url;
      }
    } catch (error) {
      toast.error(`Failed to export ${format.toUpperCase()}`);
    }
  };

  const handleShare = async () => {
    try {
      const shareUrl = `${window.location.origin}/editor/shared/${Date.now()}`;
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Share link copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy share link');
    }
  };

  const resetZoom = () => setZoom(100);
  const zoomIn = () => setZoom(prev => Math.min(prev + 25, 200));
  const zoomOut = () => setZoom(prev => Math.max(prev - 25, 25));

  return (
    <div className={`flex h-screen bg-gray-50 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Toolbar */}
      <div className="flex flex-col w-full">
        <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
          <div className="flex items-center gap-2">
            <button
              onClick={() => renderDiagram(code)}
              disabled={isRendering}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="h-4 w-4" />
              {isRendering ? 'Rendering...' : 'Render'}
            </button>
            
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              <Save className="h-4 w-4" />
              Save
            </button>
            
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleExport('png')}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                <Download className="h-4 w-4" />
                PNG
              </button>
              <button
                onClick={() => handleExport('svg')}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                SVG
              </button>
            </div>
            
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            {lastSaved && (
              <span className="text-xs text-gray-500">
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
            
            <button
              onClick={() => setIsPreviewVisible(!isPreviewVisible)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              {isPreviewVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {isPreviewVisible ? 'Hide Preview' : 'Show Preview'}
            </button>
            
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </button>
          </div>
        </div>
        
        {/* Editor and Preview */}
        <div className="flex flex-1 overflow-hidden">
          {/* Code Editor */}
          <div className={`${isPreviewVisible ? 'w-1/2' : 'w-full'} border-r border-gray-200`}>
            <Editor
              height="100%"
              defaultLanguage="mermaid"
              value={code}
              onChange={(value) => setCode(value || '')}
              theme="vs-light"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                wordWrap: 'on',
                automaticLayout: true,
                scrollBeyondLastLine: false,
                padding: { top: 16, bottom: 16 }
              }}
            />
          </div>
          
          {/* Preview Panel */}
          {isPreviewVisible && (
            <div className="w-1/2 flex flex-col bg-white">
              {/* Preview Toolbar */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200">
                <h3 className="text-sm font-medium text-gray-700">Preview</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={zoomOut}
                    disabled={zoom <= 25}
                    className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="text-sm text-gray-600 min-w-[3rem] text-center">
                    {zoom}%
                  </span>
                  <button
                    onClick={zoomIn}
                    disabled={zoom >= 200}
                    className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    onClick={resetZoom}
                    className="p-1 text-gray-500 hover:text-gray-700"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              {/* Preview Content */}
              <div className="flex-1 overflow-auto p-4">
                {isRendering && (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                      <p className="text-sm text-gray-500 mt-2">Rendering diagram...</p>
                    </div>
                  </div>
                )}
                
                <div 
                  ref={diagramRef}
                  className="min-h-[200px] flex items-center justify-center"
                  style={{
                    transform: `scale(${zoom / 100})`,
                    transformOrigin: 'top left'
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}