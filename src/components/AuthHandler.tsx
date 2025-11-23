import { createEffect } from 'solid-js';
import { useAuth } from './authContext';

const AuthHandler = () => {
  const auth = useAuth();

  // Handle global logout events
  createEffect(() => {
    const handleLogout = () => {
      auth.logout();
      // Use window.location instead of navigate
      window.location.href = '/login';
    };

    const handleAuthError = () => {
      auth.logout();
      window.location.href = '/login';
    };

    window.addEventListener('auth:logout', handleLogout);
    window.addEventListener('auth:error', handleAuthError);

    return () => {
      window.removeEventListener('auth:logout', handleLogout);
      window.removeEventListener('auth:error', handleAuthError);
    };
  });

  // Check auth on app start
  createEffect(() => {
    auth.checkAuth();
  });

  return null;
};

export default AuthHandler;