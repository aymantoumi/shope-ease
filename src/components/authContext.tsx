import { createContext, useContext, createSignal, createEffect, ParentComponent } from 'solid-js';
import { authAPI } from '../service/api';

interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  emailVerified: boolean;
  authProvider: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

interface AuthContextValue {
  user: () => User | null;
  loading: () => boolean;
  error: () => string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  setUser: (user: User | null) => void;
  setToken: (token: string) => void;
}

export const handleOAuthSuccess = (user: User, token: string) => {
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('token', token);
  setUser(user);
  setToken(token);
};

const AuthContext = createContext<AuthContextValue>();

export const AuthProvider: ParentComponent = (props) => {
  const [user, setUser] = createSignal<User | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);

  // Initialize auth state from localStorage
  const initializeAuth = () => {
    try {
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
      }
      setLoading(false);
    } catch (error) {
      console.error('Error initializing auth:', error);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      setUser(null);
      setLoading(false);
    }
  };

  createEffect(() => {
    initializeAuth();
  });

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await authAPI.login({ email, password });

      if (response.user && response.token) {
        // Store in localStorage for persistence
        localStorage.setItem('user', JSON.stringify(response.user));
        localStorage.setItem('token', response.token);

        setUser(response.user);
        setLoading(false);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Login failed';
      setError(errorMessage);
      setLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      setUser(null);
      setLoading(false);
      setError(null);
    }
  };

  const checkAuth = async () => {
    try {
      setLoading(true);

      // Try both methods - JWT first, then session
      try {
        // Method 1: Check JWT token
        const token = localStorage.getItem('token');
        if (token) {
          const response = await authAPI.getProfile();
          if (response.user) {
            localStorage.setItem('user', JSON.stringify(response.user));
            setUser(response.user);
            setLoading(false);
            return;
          }
        }

        // Method 2: Check session (Passport)
        const sessionResponse = await authAPI.checkAuth();
        if (sessionResponse.authenticated && sessionResponse.user) {
          localStorage.setItem('user', JSON.stringify(sessionResponse.user));
          setUser(sessionResponse.user);
          setLoading(false);
          return;
        }

        // No valid session found
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        setLoading(false);

      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        setLoading(false);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setError('Failed to check authentication');
      setLoading(false);
    }
  };

  const updateUser = (newUser: User | null) => {
    if (newUser) {
      localStorage.setItem('user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('user');
    }
    setUser(newUser);
  };

  const setToken = (token: string) => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  };

  const value: AuthContextValue = {
    user,
    loading,
    error,
    login,
    logout,
    checkAuth,
    setUser: updateUser,
    setToken,
    handleOAuthSuccess
  };

  return (
    <AuthContext.Provider value={value}>
      {props.children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

