import { Navigate } from 'react-router-dom';
import { useAuth, useRole } from '../../hooks/useAuth';

/**
 * Protected Route wrapper that requires authentication
 */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

/**
 * Role-based route protection
 */
export function RoleProtectedRoute({ children, requiredRole = 'author' }) {
  const { hasRole, loading } = useRole(requiredRole);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Verifying permissions...</p>
        </div>
      </div>
    );
  }

  if (!hasRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-6">
            You don't have permission to access this page. Please contact an administrator if you believe this is an error.
          </p>
          <a href="/" className="inline-block px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors">
            Go Home
          </a>
        </div>
      </div>
    );
  }

  return children;
}

/**
 * Component-level role gate for conditional rendering
 */
export function RoleGate({ children, requiredRole, fallback = null }) {
  const { hasRole, loading } = useRole(requiredRole);

  if (loading) return null;
  if (!hasRole) return fallback;

  return children;
}
