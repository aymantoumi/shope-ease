import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3500',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let csrfToken: string;

export const getCsrfToken = async (): Promise<string> => {
  try {
    const response = await api.get('/api/csrf-token');
    csrfToken = response.data.csrfToken;
    return csrfToken;
  } catch (error) {
    console.error('Error fetching CSRF token:', error);
    throw error;
  }
};

api.interceptors.request.use(
  (config) => {
    // Add JWT token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // Add CSRF token for mutating requests
    if (csrfToken && (config.method === 'post' || config.method === 'put' || config.method === 'delete')) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth state on 401 errors
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  // JWT-based authentication
  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (credentials: { email: string; password: string; name: string; age?: number; avatar?: string }) => {
    const response = await api.post('/auth/signup', credentials);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  // Passport-based authentication (session)
  passportLogin: async (credentials: { email: string; password: string }) => {
    const response = await api.post('/passport/login', credentials);
    return response.data;
  },

  passportLogout: async () => {
    const response = await api.post('/passport/logout');
    return response.data;
  },

  checkAuth: async () => {
    const response = await api.get('/passport/check-auth');
    return response.data;
  },

  updateProfile: async (profileData: { name?: string; age?: number; avatar?: string }) => {
    const response = await api.put('/passport/profile', profileData);
    return response.data;
  },

  // OAuth
  googleAuth: () => {
    window.location.href = 'http://localhost:3500/passport/google';
  },
};

// Products API
export const productsAPI = {
  // Get all products with optional filters
  getAll: async (params?: {
    category?: string;
    brand?: string;
    featured?: boolean;
    status?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const response = await api.get('/products/', { params });
    return response.data;
  },

  // Get featured products
  getFeatured: async () => {
    const response = await api.get('/products/featured');
    return response.data;
  },

  // Get products by category
  getByCategory: async (category: string) => {
    const response = await api.get(`/products/category/${category}`);
    return response.data;
  },

  // Get product by ID
  getById: async (productId: number) => {
    const response = await api.get(`/products/${productId}`);
    return response.data;
  },

  // Get product by slug
  getBySlug: async (slug: string) => {
    const response = await api.get(`/products/slug/${slug}`);
    return response.data;
  },

  // Create product (admin only)
  create: async (productData: {
    name: string;
    slug: string;
    description?: string;
    shortDescription?: string;
    price: string | number;
    comparePrice?: string | number;
    cost?: string | number;
    sku?: string;
    barcode?: string;
    category: string;
    brand?: string;
    type?: string;
    quantity?: number;
    lowStockThreshold?: number;
    trackQuantity?: boolean;
    allowBackorder?: boolean;
    weight?: string | number;
    length?: string | number;
    width?: string | number;
    height?: string | number;
    metaTitle?: string;
    metaDescription?: string;
    tags?: string[];
    status?: string;
    featured?: boolean;
    mainImage?: string;
    images?: string[];
    attributes?: Record<string, any>;
  }) => {
    const response = await api.post('/products/', productData);
    return response.data;
  },

  // Update product (admin only)
  update: async (productId: number, productData: any) => {
    const response = await api.put(`/products/${productId}`, productData);
    return response.data;
  },

  // Delete product (admin only)
  delete: async (productId: number) => {
    const response = await api.delete(`/products/${productId}`);
    return response.data;
  },
};

// Orders API
export const ordersAPI = {
  // Create new order
  create: async (orderData: {
    customerEmail: string;
    customerPhone?: string;
    shippingAddress: {
      firstName: string;
      lastName: string;
      address1: string;
      address2?: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    billingAddress?: {
      firstName: string;
      lastName: string;
      address1: string;
      address2?: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    items: Array<{
      productId: number;
      variantId?: number;
      quantity: number;
    }>;
    shippingMethod?: string;
    paymentMethod?: string;
  }) => {
    const response = await api.post('/orders/', orderData);
    return response.data;
  },

  // Get all orders (admin only)
  getAll: async () => {
    const response = await api.get('/orders/');
    return response.data;
  },

  // Get order by ID
  getById: async (orderId: number) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },

  // Get orders by user ID
  getByUserId: async (userId: number) => {
    const response = await api.get(`/orders/user/${userId}`);
    return response.data;
  },

  // Update order
  update: async (orderId: number, updateData: {
    status?: string;
    paymentStatus?: string;
    shippingAddress?: any;
    trackingNumber?: string;
    shippingMethod?: string;
  }) => {
    const response = await api.put(`/orders/${orderId}`, updateData);
    return response.data;
  },

  // Add item to order
  addItem: async (orderId: number, itemData: {
    productId: number;
    variantId?: number;
    quantity: number;
  }) => {
    const response = await api.post(`/orders/${orderId}/items`, itemData);
    return response.data;
  },

  // Remove item from order
  removeItem: async (orderId: number, orderItemId: number) => {
    const response = await api.delete(`/orders/${orderId}/items/${orderItemId}`);
    return response.data;
  },

  // Delete order
  delete: async (orderId: number) => {
    const response = await api.delete(`/orders/${orderId}`);
    return response.data;
  },
};

// Users API
export const usersAPI = {
  // admin only
  getAll: async () => {
    const response = await api.get('/users/');
    return response.data;
  },

  // Get user by ID
  getById: async (userId: number) => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  // Get user profile
  getProfile: async (userId: number) => {
    const response = await api.get(`/users/${userId}/profile`);
    return response.data;
  },

  // Update user
  update: async (userId: number, userData: {
    name?: string;
    email?: string;
    password?: string;
    age?: number;
    avatar?: string;
    authProvider?: string;
  }) => {
    const response = await api.put(`/users/${userId}`, userData);
    return response.data;
  },

  // Delete user
  delete: async (userId: number) => {
    const response = await api.delete(`/users/${userId}`);
    return response.data;
  },
};

// Email Verification API
export const verificationAPI = {
  verify: async (token: string) => {
    const response = await api.get(`/verify/${token}`);
    return response.data;
  },
};

// Utility function to handle API errors
export const handleApiError = (error: any): string => {
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export const setAuthToken = (token: string) => {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

export const removeAuthToken = () => {
  delete api.defaults.headers.common['Authorization'];
};

export default api;