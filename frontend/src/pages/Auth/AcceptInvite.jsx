/**
 * Accept Invitation Page
 * 
 * Multi-step onboarding flow for invited users:
 * 1. Set password with strength validation
 * 2. Complete profile information
 * 3. Success confirmation and redirect
 * 
 * Uses Supabase for authentication and backend API for profile updates.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { usersApi } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import PasswordStrength, { usePasswordStrength } from '../../components/UI/PasswordStrength';

/**
 * Onboarding steps enum
 */
const STEPS = {
  PASSWORD: 1,
  PROFILE: 2,
  SUCCESS: 3
};

export default function AcceptInvite() {
  // Step management
  const [step, setStep] = useState(STEPS.PASSWORD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // User information
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState('');
  
  // Step 1: Password fields
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Step 2: Profile fields
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  
  const navigate = useNavigate();
  const { showToast } = useToast();
  const passwordStrength = usePasswordStrength(password);

  /**
   * Check if user has a valid session from the invitation link
   */
  useEffect(() => {
    checkSession();
  }, []);

  /**
   * Validate session and load user information
   */
  const checkSession = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        setError('expired');
        return;
      }
      
      // Get user info
      setUserEmail(session.user.email);
      
      // Get user role and existing profile data from backend
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, full_name, username')
        .eq('id', session.user.id)
        .single();
      
      if (profileError) {
        console.error('Profile fetch error:', profileError);
        setError('expired');
        return;
      }
      
      if (profile) {
        setUserRole(profile.role);
        setFullName(profile.full_name || '');
        setUsername(profile.username || '');
      }
    } catch (err) {
      console.error('Session check error:', err);
      setError('expired');
    }
  };

  /**
   * Handle password submission (Step 1)
   * Updates user password via Supabase Auth
   */
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Validate password strength
    if (!passwordStrength.isStrong) {
      setError('Please create a stronger password that meets all requirements');
      return;
    }

    setLoading(true);

    try {
      // Update password via Supabase Auth
      const { error: updateError } = await supabase.auth.updateUser({
        password: password
      });

      if (updateError) throw updateError;

      showToast('Password set successfully!', 'success');
      setStep(STEPS.PROFILE);
    } catch (err) {
      console.error('Password update error:', err);
      setError(err.message || 'Failed to set password');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle profile submission (Step 2)
   * Updates user profile via backend API
   */
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validate full name
    if (!fullName.trim()) {
      setError('Full name is required');
      return;
    }

    // Validate username if provided
    if (username && username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    setLoading(true);

    try {
      // Update profile via backend API
      await usersApi.updateProfile({
        full_name: fullName.trim(),
        username: username.trim() || null
      });

      // The user will be marked as active (email_confirmed) when they successfully
      // complete the profile setup and can access the dashboard
      // Supabase automatically confirms email when password is set via recovery link
      
      showToast('Profile completed successfully!', 'success');
      setStep(STEPS.SUCCESS);
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Profile update error:', err);
      
      // Handle specific errors
      if (err.message.includes('409') || err.message.includes('already taken')) {
        setError('Username is already taken. Please choose another.');
      } else {
        setError(err.message || 'Failed to update profile');
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Render progress indicator
   */
  const renderProgressSteps = () => (
    <div className="flex items-center justify-center mb-8">
      <div className="flex items-center space-x-4">
        {[1, 2, 3].map((stepNum, index) => (
          <div key={stepNum} className="flex items-center">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-colors ${
              step >= stepNum ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              {stepNum}
            </div>
            {index < 2 && (
              <div className={`w-16 h-1 transition-colors ${
                step > stepNum ? 'bg-primary' : 'bg-gray-200'
              }`}></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  /**
   * Render error message
   */
  const renderError = () => error && error !== 'expired' && (
    <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm border border-red-100">
      {error}
    </div>
  );

  /**
   * Render expired link message
   */
  if (error === 'expired') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-br from-primary/10 via-white to-accent/10">
        <div className="absolute inset-0 bg-white/60 backdrop-blur-md"></div>
        
        <div className="relative min-h-full flex items-center justify-center p-4">
          <div className="relative bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 animate-fadeIn">
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
              
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">
                Invitation Link Expired
              </h2>
              <p className="text-gray-600 mb-6">
                This invitation link is no longer valid or has already been used.
              </p>

              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 mb-6">
                <p className="text-sm text-yellow-800">
                  <strong>Need a new invitation?</strong><br />
                  Please contact your administrator to request a new invitation link.
                </p>
              </div>

              <button
                onClick={() => navigate('/login')}
                className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary-light transition-all font-medium shadow-lg hover:shadow-xl"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-br from-primary/10 via-white to-accent/10">
      <div className="absolute inset-0 bg-white/60 backdrop-blur-md"></div>
      
      <div className="relative min-h-full flex items-center justify-center p-4">
        <div className="relative bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 animate-fadeIn my-8">
          
          {renderProgressSteps()}

          {/* Step 1: Set Password */}
          {step === STEPS.PASSWORD && (
            <>
              <h2 className="text-3xl font-serif font-bold text-primary mb-2 text-center">
                Welcome! 🎉
              </h2>
              <p className="text-center text-gray-600 mb-6">
                Set your password to get started
              </p>

              {renderError()}

              <div className="bg-blue-50 p-3 rounded-md mb-6 text-sm border border-blue-100">
                <p className="text-blue-800">
                  <strong>Email:</strong> {userEmail}<br />
                  <strong>Role:</strong> {userRole.charAt(0).toUpperCase() + userRole.slice(1)}
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      className="w-full px-4 py-2.5 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      className="w-full px-4 py-2.5 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Password Strength Indicator */}
                <PasswordStrength password={password} />

                <button
                  type="submit"
                  disabled={loading || !passwordStrength.isStrong}
                  className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary-light transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  {loading ? 'Setting Password...' : 'Continue'}
                </button>
              </form>
            </>
          )}

          {/* Step 2: Complete Profile */}
          {step === STEPS.PROFILE && (
            <>
              <h2 className="text-3xl font-serif font-bold text-primary mb-2 text-center">
                Complete Your Profile
              </h2>
              <p className="text-center text-gray-600 mb-6">
                Tell us a bit about yourself
              </p>

              {renderError()}

              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Username (optional)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">@</span>
                    <input
                      type="text"
                      className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="johndoe"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Minimum 3 characters if provided</p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary-light transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  {loading ? 'Saving...' : 'Complete Setup'}
                </button>
              </form>
            </>
          )}

          {/* Step 3: Success */}
          {step === STEPS.SUCCESS && (
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-green-600" />
                </div>
              </div>
              
              <h2 className="text-3xl font-serif font-bold text-primary mb-2">
                All Set! 🎉
              </h2>
              <p className="text-gray-600 mb-6">
                Your account is ready. Redirecting to dashboard...
              </p>

              <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                <p className="text-sm text-green-800">
                  Welcome to {userRole === 'admin' ? 'the admin team' : 'the team'}!<br />
                  You can now start {userRole === 'author' ? 'creating content' : 'managing the blog'}.
                </p>
              </div>

              <button
                onClick={() => navigate('/admin/dashboard')}
                className="mt-6 w-full bg-primary text-white py-3 rounded-lg hover:bg-primary-light transition-all font-medium shadow-lg hover:shadow-xl"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
