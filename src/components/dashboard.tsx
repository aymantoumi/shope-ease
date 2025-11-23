import { Component, onMount, createSignal, createEffect, Show, For } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { useAuth } from './authContext';
import { productsAPI, ordersAPI, usersAPI } from '../service/api';

interface Product {
  id: number;
  name: string;
  price: string;
  description?: string;
  mainImage?: string;
  category: string;
  featured: boolean;
}

interface Order {
  id: number;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string;
  orderDate: string;
  items: Array<{
    productName: string;
    quantity: number;
    price: string;
  }>;
}

interface UserStats {
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  wishlistItems: number;
}

const Dashboard: Component = () => {
  const auth = useAuth();
  const navigate = useNavigate();
  const [checkingAuth, setCheckingAuth] = createSignal(true);
  const [loading, setLoading] = createSignal(true);
  const [featuredProducts, setFeaturedProducts] = createSignal<Product[]>([]);
  const [recentOrders, setRecentOrders] = createSignal<Order[]>([]);
  const [userStats, setUserStats] = createSignal<UserStats>({
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    wishlistItems: 0
  });
  const [error, setError] = createSignal<string>('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch featured products
      const productsResponse = await productsAPI.getFeatured();
      setFeaturedProducts(productsResponse.products || []);

      // Fetch user orders if user is authenticated
      if (auth.user()?.id) {
        const ordersResponse = await ordersAPI.getByUserId(auth.user()!.id);
        const orders = ordersResponse.orders || [];
        setRecentOrders(orders.slice(0, 5)); // Show only 5 most recent orders

        // Calculate stats
        const totalOrders = orders.length;
        const completedOrders = orders.filter((order: Order) =>
          order.status === 'delivered' || order.paymentStatus === 'paid'
        ).length;
        const pendingOrders = orders.filter((order: Order) =>
          order.status === 'pending' || order.paymentStatus === 'pending'
        ).length;

        setUserStats({
          totalOrders,
          completedOrders,
          pendingOrders,
          wishlistItems: 0 // You can implement wishlist API later
        });
      }

    } catch (err: any) {
      console.error('Failed to fetch dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  onMount(async () => {
    try {
      if (auth.user()) {
        setCheckingAuth(false);
        await fetchDashboardData();
        return;
      }

      await auth.checkAuth();

      setTimeout(() => {
        setCheckingAuth(false);
        if (auth.user()) {
          fetchDashboardData();
        } else {
          navigate('/login', { replace: true });
        }
      }, 100);

    } catch (error) {
      console.error('Auth check failed:', error);
      navigate('/login', { replace: true });
    }
  });

  createEffect(() => {
    if (auth.user() && !checkingAuth()) {
      fetchDashboardData();
    }
  });

  const handleLogout = async () => {
    try {
      await auth.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleViewProducts = () => {
    navigate('/products');
  };

  const handleViewOrders = () => {
    navigate('/orders');
  };

  const handleViewProfile = () => {
    navigate('/profile');
  };

  const formatPrice = (price: string) => {
    return `$${parseFloat(price).toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
      case 'paid':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'cancelled':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <Show when={!checkingAuth() && auth.user()} fallback={
      <div class="min-h-screen bg-gray-50 flex items-center justify-center">
        <div class="text-center">
          <svg class="animate-spin h-12 w-12 text-indigo-600 mx-auto" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p class="mt-4 text-lg text-gray-700">Loading your dashboard...</p>
        </div>
      </div>
    }>
      <div class="min-h-screen bg-gray-50">
        <nav class="bg-white shadow-sm border-b border-gray-200">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between h-16">
              <div class="flex items-center">
                <h1 class="text-xl font-semibold text-gray-900">Dashboard</h1>
              </div>
              <div class="flex items-center space-x-4">
                <div class="text-right">
                  <p class="text-sm font-medium text-gray-900">{auth.user()!.name}</p>
                  <p class="text-xs text-gray-500">{auth.user()!.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main class="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
          <Show when={error()}>
            <div class="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p class="text-red-700">{error()}</p>
            </div>
          </Show>

          <div class="px-4 sm:px-0 space-y-8">
            {/* Welcome Section */}
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
              <div class="text-center">
                <div class="mx-auto h-20 w-20 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
                  <span class="text-3xl font-bold text-indigo-600">
                    {auth.user()!.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <h2 class="text-3xl font-bold text-gray-900 mb-4">
                  Welcome back, {auth.user()!.name}!
                </h2>
                <p class="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                  Here's what's happening with your account today.
                </p>

                {/* Quick Stats */}
                <Show when={!loading()} fallback={
                  <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
                    {[...Array(4)].map(() => (
                      <div class="bg-gray-100 rounded-xl p-6 text-center animate-pulse">
                        <div class="h-8 bg-gray-300 rounded mb-2"></div>
                        <div class="h-4 bg-gray-300 rounded"></div>
                      </div>
                    ))}
                  </div>
                }>
                  <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
                    <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 text-center border border-blue-200">
                      <div class="text-3xl font-bold text-blue-600">{userStats().totalOrders}</div>
                      <div class="text-sm text-blue-700 font-medium mt-2">Total Orders</div>
                    </div>
                    <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 text-center border border-green-200">
                      <div class="text-3xl font-bold text-green-600">{userStats().completedOrders}</div>
                      <div class="text-sm text-green-700 font-medium mt-2">Completed</div>
                    </div>
                    <div class="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-6 text-center border border-yellow-200">
                      <div class="text-3xl font-bold text-yellow-600">{userStats().pendingOrders}</div>
                      <div class="text-sm text-yellow-700 font-medium mt-2">Pending</div>
                    </div>
                    <div class="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 text-center border border-purple-200">
                      <div class="text-3xl font-bold text-purple-600">{userStats().wishlistItems}</div>
                      <div class="text-sm text-purple-700 font-medium mt-2">Wishlist</div>
                    </div>
                  </div>
                </Show>

                {/* Quick Actions */}
                <div class="mt-12 flex justify-center space-x-4">
                  <button
                    onClick={handleViewProducts}
                    class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                  >
                    Browse Products
                  </button>
                  <button
                    onClick={handleViewOrders}
                    class="bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium border border-gray-300 transition-colors"
                  >
                    View Orders
                  </button>
                  <button
                    onClick={handleViewProfile}
                    class="bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium border border-gray-300 transition-colors"
                  >
                    My Profile
                  </button>
                </div>
              </div>
            </div>

            {/* Recent Orders Section */}
            <Show when={recentOrders().length > 0}>
              <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                <div class="flex justify-between items-center mb-6">
                  <h3 class="text-2xl font-bold text-gray-900">Recent Orders</h3>
                  <button
                    onClick={handleViewOrders}
                    class="text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    View All
                  </button>
                </div>
                <div class="space-y-4">
                  <For each={recentOrders()}>
                    {(order) => (
                      <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <div class="flex-1">
                          <div class="flex items-center space-x-4">
                            <div class="flex-1">
                              <p class="font-medium text-gray-900">Order #{order.orderNumber}</p>
                              <p class="text-sm text-gray-500">{formatDate(order.orderDate)}</p>
                            </div>
                            <div class="text-right">
                              <p class="font-bold text-gray-900">{formatPrice(order.total)}</p>
                              <span class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                                {order.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </Show>

            {/* Featured Products Section */}
            <Show when={featuredProducts().length > 0}>
              <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                <div class="flex justify-between items-center mb-6">
                  <h3 class="text-2xl font-bold text-gray-900">Featured Products</h3>
                  <button
                    onClick={handleViewProducts}
                    class="text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Browse All
                  </button>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <For each={featuredProducts()}>
                    {(product) => (
                      <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div class="aspect-square bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                          <Show when={product.mainImage} fallback={
                            <span class="text-gray-400 text-sm">No Image</span>
                          }>
                            <img
                              src={product.mainImage}
                              alt={product.name}
                              class="w-full h-full object-cover rounded-lg"
                            />
                          </Show>
                        </div>
                        <h4 class="font-medium text-gray-900 mb-2 line-clamp-2">{product.name}</h4>
                        <p class="text-lg font-bold text-indigo-600 mb-2">{formatPrice(product.price)}</p>
                        <button class="w-full bg-gray-900 hover:bg-gray-800 text-white py-2 px-4 rounded-md text-sm font-medium transition-colors">
                          Add to Cart
                        </button>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </Show>

            {/* Empty State for No Orders */}
            <Show when={!loading() && recentOrders().length === 0 && auth.user()}>
              <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                <div class="max-w-md mx-auto">
                  <div class="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <span class="text-2xl">📦</span>
                  </div>
                  <h3 class="text-xl font-bold text-gray-900 mb-2">No orders yet</h3>
                  <p class="text-gray-600 mb-6">
                    Start shopping to see your orders here. Explore our featured products and find something you love!
                  </p>
                  <button
                    onClick={handleViewProducts}
                    class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                  >
                    Start Shopping
                  </button>
                </div>
              </div>
            </Show>
          </div>
        </main>
      </div>
    </Show>
  );
};

export default Dashboard;