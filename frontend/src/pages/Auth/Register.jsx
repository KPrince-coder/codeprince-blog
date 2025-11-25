import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';
import PasswordStrength from '../../components/UI/PasswordStrength';

export default function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    username: '',
    adminSecret: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showAdminSecret, setShowAdminSecret] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return false;
    }

    if (formData.username && formData.username.length < 3) {
      setError('Username must be at least 3 characters');
      return false;
    }

    return true;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // Prepare metadata - only include non-empty values
      const metadata = {
        full_name: formData.fullName.trim()
      };

      // Only add username if provided and not empty
      if (formData.username && formData.username.trim()) {
        metadata.username = formData.username.trim();
      }

      // Only add admin secret if provided
      if (formData.adminSecret && formData.adminSecret.trim()) {
        metadata.admin_secret = formData.adminSecret.trim();
      }

      const { data, error } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: {
          data: metadata,
          emailRedirectTo: `${window.location.origin}/login`
        }
      });

      if (error) {
        // Handle specific error cases
        if (error.message.includes('already registered')) {
          setError('This email is already registered. Please login instead.');
        } else if (error.message.includes('Username already taken')) {
          setError('This username is already taken. Please choose another.');
        } else {
          setError(error.message);
        }
        setLoading(false);
        return;
      }

      // Check if email confirmation is required
      if (data?.user && !data.session) {
        toast.success('We sent you a confirmation link. Please check your email to complete registration.', {
          title: 'Check Your Email!',
          duration: 8000
        });
      } else {
        // Auto-login successful (email confirmation disabled)
        toast.success('Your account has been created successfully. Redirecting...', {
          title: 'Welcome!',
          duration: 4000
        });
        setTimeout(() => navigate('/admin/dashboard'), 2000);
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-br from-accent/10 via-white to-primary/10 backdrop-blur-sm">
      {/* Backdrop blur overlay */}
      <div className="absolute inset-0 bg-white/60 backdrop-blur-md"></div>
      
      {/* Scrollable container */}
      <div className="relative min-h-full flex items-center justify-center p-4">
        {/* Register card */}
        <div className="relative bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 animate-fadeIn my-8">
        <h2 className="text-3xl font-serif font-bold text-primary mb-6 text-center">Create Account</h2>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username (optional)
            </label>
            <input
              type="text"
              name="username"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
              value={formData.username}
              onChange={handleChange}
              placeholder="johndoe"
            />
            <p className="text-xs text-gray-500 mt-1">Minimum 3 characters if provided</p>
          </div>

          {/* Admin Secret Toggle */}
          <div className="pt-2">
             <button
               type="button"
               onClick={() => setShowAdminSecret(!showAdminSecret)}
               className="text-xs text-gray-400 hover:text-primary transition-colors flex items-center gap-1"
             >
               {showAdminSecret ? '− Hide Admin Options' : '+ I have an invite code'}
             </button>
             
             {showAdminSecret && (
               <div className="mt-2 animate-fadeIn">
                 <label className="block text-sm font-medium text-gray-700 mb-1">
                   Admin Secret Key
                 </label>
                 <input
                   type="password"
                   name="adminSecret"
                   className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                   value={formData.adminSecret || ''}
                   onChange={handleChange}
                   placeholder="Enter secret key..."
                 />
               </div>
             )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                className="w-full px-4 py-2.5 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {formData.password && (
              <div className="mt-3">
                <PasswordStrength password={formData.password} size="sm" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                required
                className="w-full px-4 py-2.5 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary-light transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline font-medium">
            Sign in
          </Link>
        </div>

        <div className="mt-4 text-center">
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-700">
            ← Back to home
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}
