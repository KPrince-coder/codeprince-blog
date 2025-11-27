import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import MainLayout from './components/Layout/MainLayout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import AcceptInvite from './pages/Auth/AcceptInvite';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import PostView from './pages/PostView';
import EnhancedEditorLayout from './components/Editor/EnhancedEditorLayout';
import Dashboard from './pages/Admin/Dashboard';
import Analytics from './pages/Admin/Analytics';
import PostsManager from './pages/Admin/PostsManager';
import UsersManager from './pages/Admin/UsersManager';
import Settings from './pages/Admin/Settings';
import TaxonomyManager from './pages/Admin/TaxonomyManager';
import { ProtectedRoute, RoleProtectedRoute } from './components/Auth/ProtectedRoute';


function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<MainLayout><Home /></MainLayout>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/accept-invite" element={<AcceptInvite />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/post/:id" element={<MainLayout><PostView /></MainLayout>} />

        {/* Protected Admin Routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/editor/new" element={
          <ProtectedRoute>
            <RoleProtectedRoute requiredRole="author">
              <EnhancedEditorLayout />
            </RoleProtectedRoute>
          </ProtectedRoute>
        } />

        <Route path="/admin/editor/:id" element={
          <ProtectedRoute>
            <RoleProtectedRoute requiredRole="author">
              <EnhancedEditorLayout />
            </RoleProtectedRoute>
          </ProtectedRoute>
        } />

        <Route path="/admin/analytics" element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        } />

        <Route path="/admin/posts" element={
          <ProtectedRoute>
            <PostsManager />
          </ProtectedRoute>
        } />

        <Route path="/admin/users" element={
          <ProtectedRoute>
            <RoleProtectedRoute requiredRole="admin">
              <UsersManager />
            </RoleProtectedRoute>
          </ProtectedRoute>
        } />

        <Route path="/admin/taxonomy" element={
          <ProtectedRoute>
            <RoleProtectedRoute requiredRole="author">
              <TaxonomyManager />
            </RoleProtectedRoute>
          </ProtectedRoute>
        } />

        <Route path="/admin/settings" element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        } />

        {/* Legacy route redirect */}
        <Route path="/editor" element={
          <ProtectedRoute>
            <EnhancedEditorLayout />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
