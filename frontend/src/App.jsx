import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import MainLayout from './components/Layout/MainLayout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import PostView from './pages/PostView';
import Editor from './pages/Admin/Editor';
import Dashboard from './pages/Admin/Dashboard';
import Analytics from './pages/Admin/Analytics';
import { ProtectedRoute, RoleProtectedRoute } from './components/Auth/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<MainLayout><Home /></MainLayout>} />
        <Route path="/login" element={<MainLayout><Login /></MainLayout>} />
        <Route path="/register" element={<MainLayout><Register /></MainLayout>} />
        <Route path="/post/:id" element={<MainLayout><PostView /></MainLayout>} />

        {/* Protected Admin Routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/posts/new" element={
          <ProtectedRoute>
            <RoleProtectedRoute requiredRole="author">
              <Editor />
            </RoleProtectedRoute>
          </ProtectedRoute>
        } />

        <Route path="/admin/analytics" element={
          <ProtectedRoute>
            <RoleProtectedRoute requiredRole="editor">
              <Analytics />
            </RoleProtectedRoute>
          </ProtectedRoute>
        } />

        {/* Legacy route redirect */}
        <Route path="/editor" element={
          <ProtectedRoute>
            <Editor />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
