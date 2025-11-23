import { createSignal, onMount } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { authAPI, getCsrfToken } from '../service/api';
import { useAuth } from '../components/authContext';

const SignUpForm = () => {
  const [formData, setFormData] = createSignal({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    avatar: ''
  });
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal('');
  const [success, setSuccess] = createSignal('');
  const [csrfInitialized, setCsrfInitialized] = createSignal(false);

  const auth = useAuth();
  const navigate = useNavigate();

  onMount(async () => {
    try {
      await getCsrfToken();
      setCsrfInitialized(true);
    } catch (err) {
      setError('Failed to initialize form security');
    }
  });

  const handleInput = (field: keyof typeof formData) => (event: Event) => {
    const target = event.target as HTMLInputElement;
    setFormData(prev => ({ ...prev, [field]: target.value }));
    if (error()) setError('');
  };

  const handleSubmit = async (event: Event) => {
    event.preventDefault();
    
    // Validation
    if (formData().password !== formData().confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData().password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (!formData().name.trim()) {
      setError('Full name is required');
      return;
    }

    if (!formData().email.trim()) {
      setError('Email is required');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { confirmPassword, ...registerData } = formData();
      
      // Prepare data for API call
      const registrationData = {
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
        age: registerData.age ? parseInt(registerData.age) : undefined,
        avatar: registerData.avatar || undefined
      };

      // Use the authAPI service for registration
      const result = await authAPI.register(registrationData);
      
      // If registration includes auto-login (token in response), update auth context
      if (result.token) {
        auth.setUser(result.user);
        auth.setToken(result.token);
        setSuccess('Account created successfully! Redirecting to dashboard...');
        
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 2000);
      } else {
        // If no auto-login, redirect to login page
        setSuccess('Account created successfully! Please check your email for verification. Redirecting to login...');
        
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 3000);
      }
      
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    authAPI.googleAuth();
  };

  // Check URL parameters for OAuth messages or verification status
  onMount(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');
    const verified = urlParams.get('verified');

    if (error) {
      switch (error) {
        case 'auth_failed':
          setError('Google authentication failed. Please try again.');
          break;
        case 'access_denied':
          setError('Access denied. Please try again.');
          break;
        default:
          setError('Authentication failed. Please try again.');
      }
    }

    if (verified === 'success') {
      setSuccess('Email verified successfully! You can now log in.');
    }

    // Clean up URL parameters
    if (error || verified) {
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  });

  return (
    <div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div class="sm:mx-auto sm:w-full sm:max-w-md">
        <div class="text-center">
          <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p class="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <a 
              href="/login" 
              class="font-medium text-indigo-600 hover:text-indigo-500 transition-colors duration-200"
            >
              sign in to your existing account
            </a>
          </p>
        </div>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          
          {/* Google Sign-up Button */}
          <div class="mb-6">
            <button
              onClick={handleGoogleSignup}
              disabled={!csrfInitialized()}
              class="w-full flex justify-center items-center gap-3 py-3 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign up with Google
            </button>
          </div>

          {/* Divider */}
          <div class="relative mb-6">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-300" />
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-2 bg-white text-gray-500">Or sign up with email</span>
            </div>
          </div>

          {/* Registration Form */}
          <form class="space-y-6" onSubmit={handleSubmit}>
            {/* Error Message */}
            {error() && (
              <div class="rounded-md bg-red-50 p-4">
                <div class="flex">
                  <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                    </svg>
                  </div>
                  <div class="ml-3">
                    <h3 class="text-sm font-medium text-red-800">{error()}</h3>
                  </div>
                </div>
              </div>
            )}

            {/* Success Message */}
            {success() && (
              <div class="rounded-md bg-green-50 p-4">
                <div class="flex">
                  <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                    </svg>
                  </div>
                  <div class="ml-3">
                    <h3 class="text-sm font-medium text-green-800">{success()}</h3>
                  </div>
                </div>
              </div>
            )}

            {/* Name Field */}
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700">
                Full Name *
              </label>
              <div class="mt-1">
                <input
                  id="name"
                  name="name"
                  type="text"
                  autocomplete="name"
                  required
                  value={formData().name}
                  onInput={handleInput('name')}
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">
                Email Address *
              </label>
              <div class="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autocomplete="email"
                  required
                  value={formData().email}
                  onInput={handleInput('email')}
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            {/* Age Field (Optional) */}
            <div>
              <label for="age" class="block text-sm font-medium text-gray-700">
                Age (Optional)
              </label>
              <div class="mt-1">
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="1"
                  max="120"
                  value={formData().age}
                  onInput={handleInput('age')}
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your age"
                />
              </div>
            </div>

            {/* Avatar URL Field (Optional) */}
            <div>
              <label for="avatar" class="block text-sm font-medium text-gray-700">
                Avatar URL (Optional)
              </label>
              <div class="mt-1">
                <input
                  id="avatar"
                  name="avatar"
                  type="url"
                  value={formData().avatar}
                  onInput={handleInput('avatar')}
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
              <p class="mt-1 text-xs text-gray-500">Provide a URL to your profile picture</p>
            </div>

            {/* Password Field */}
            <div>
              <label for="password" class="block text-sm font-medium text-gray-700">
                Password *
              </label>
              <div class="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autocomplete="new-password"
                  required
                  value={formData().password}
                  onInput={handleInput('password')}
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your password"
                />
              </div>
              <p class="mt-1 text-xs text-gray-500">Must be at least 6 characters long</p>
            </div>

            {/* Confirm Password Field */}
            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700">
                Confirm Password *
              </label>
              <div class="mt-1">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autocomplete="new-password"
                  required
                  value={formData().confirmPassword}
                  onInput={handleInput('confirmPassword')}
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Confirm your password"
                />
              </div>
            </div>

            {/* Terms and Conditions */}
            <div class="flex items-center">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label for="terms" class="ml-2 block text-sm text-gray-900">
                I agree to the{' '}
                <a href="/terms" class="text-indigo-600 hover:text-indigo-500">Terms and Conditions</a>
                {' '}and{' '}
                <a href="/privacy" class="text-indigo-600 hover:text-indigo-500">Privacy Policy</a>
              </label>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading()}
                class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {loading() ? (
                  <>
                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>

            {/* Sign In Link */}
            <div class="text-center">
              <p class="text-sm text-gray-600">
                Already have an account?{' '}
                <a 
                  href="/login" 
                  class="font-medium text-indigo-600 hover:text-indigo-500 transition-colors duration-200"
                >
                  Sign in
                </a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUpForm;