import { Component, onMount } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { useAuth } from './authContext';

const OAuthCallback: Component = () => {
  const navigate = useNavigate();
  const { setUser, setToken } = useAuth();

  onMount(async () => {
    try {
      // Get the token from URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');
      const userData = urlParams.get('user');

      if (token && userData) {
        // Store the authentication data
        const user = JSON.parse(decodeURIComponent(userData));
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        setUser(user);
        setToken(token);
        
        // Redirect to dashboard or intended page
        navigate('/dashboard', { replace: true });
      } else {
        throw new Error('Missing authentication data');
      }
    } catch (error) {
      console.error('OAuth callback error:', error);
      navigate('/login?error=oauth_failed', { replace: true });
    }
  });

  return (
    <div class="flex justify-center items-center min-h-screen">
      <div class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p class="mt-4 text-gray-600">Completing authentication...</p>
      </div>
    </div>
  );
};

export default OAuthCallback;