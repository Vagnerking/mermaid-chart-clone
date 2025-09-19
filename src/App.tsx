import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useStore } from './store';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Editor from './pages/Editor';
import Projects from './pages/Projects';
import Templates from './pages/Templates';
import Collaboration from './pages/Collaboration';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  const { auth } = useStore();
  const { user, initializeAuth } = auth;

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/projects" replace />} />
            <Route path="/register" element={!user ? <Register /> : <Navigate to="/projects" replace />} />
            
            {/* Protected routes */}
            <Route path="/editor" element={user ? <Editor /> : <Navigate to="/login" replace />} />
            <Route path="/editor/:id" element={user ? <Editor /> : <Navigate to="/login" replace />} />
            <Route path="/projects" element={user ? <Projects /> : <Navigate to="/login" replace />} />
            <Route path="/collaboration" element={user ? <Collaboration /> : <Navigate to="/login" replace />} />
            <Route path="/settings" element={user ? <Settings /> : <Navigate to="/login" replace />} />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        
        {/* Toast notifications */}
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'white',
              color: '#374151',
              border: '1px solid #e5e7eb',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;