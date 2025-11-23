import { Component, createSignal, Show, createEffect } from 'solid-js';
import { useAuth } from './authContext';
import { A } from '@solidjs/router';
import { productsAPI } from '../services/api';

const Navbar: Component = () => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = createSignal(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = createSignal(false);
  const [cartItemsCount, setCartItemsCount] = createSignal(0);
  const [searchQuery, setSearchQuery] = createSignal('');
  const [isSearchOpen, setIsSearchOpen] = createSignal(false);

  // Fetch cart items count (you'll need to implement cart API)
  createEffect(() => {
    if (user()) {
      // TODO: Implement cart API call
      // For now, we'll use a placeholder
      setCartItemsCount(3); // Example count
    } else {
      setCartItemsCount(0);
    }
  });

  const handleLogout = async () => {
    try {
      await logout();
      setIsMenuOpen(false);
      setIsProfileMenuOpen(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleSearch = (event: Event) => {
    event.preventDefault();
    if (searchQuery().trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery().trim())}`;
    }
  };

  const handleQuickSearch = (category: string) => {
    window.location.href = `/products?category=${category}`;
  };

  return (
    <nav class="bg-white shadow-lg sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4">
        <div class="flex justify-between items-center h-16">
          {/* Logo */}
          <div class="flex items-center">
            <A href="/" class="flex items-center">
              <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span class="text-white font-bold text-sm">SE</span>
              </div>
              <span class="ml-2 text-xl font-bold text-gray-800">ShopEase</span>
            </A>
          </div>

          {/* Desktop Search Bar */}
          <div class="hidden md:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} class="w-full">
              <div class="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery()}
                  onInput={(e) => setSearchQuery(e.currentTarget.value)}
                  class="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <button
                  type="submit"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg class="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </form>
          </div>

          {/* Desktop Navigation */}
          <div class="hidden md:flex items-center space-x-6">
            <A
              href="/"
              class="text-gray-600 hover:text-blue-600 transition duration-300 font-medium"
              activeClass="text-blue-600"
            >
              Home
            </A>
            <A
              href="/products"
              class="text-gray-600 hover:text-blue-600 transition duration-300 font-medium"
              activeClass="text-blue-600"
            >
              Products
            </A>

            <Show when={user()} fallback={
              <>
                <A
                  href="/login"
                  class="text-gray-600 hover:text-blue-600 transition duration-300 font-medium"
                >
                  Login
                </A>
                <A
                  href="/signup"
                  class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-300 font-medium"
                >
                  Sign Up
                </A>
              </>
            }>
              <div class="flex items-center space-x-4">
                <A
                  href="/dashboard"
                  class="text-gray-600 hover:text-blue-600 transition duration-300 font-medium"
                  activeClass="text-blue-600"
                >
                  Dashboard
                </A>
                <A
                  href="/orders"
                  class="text-gray-600 hover:text-blue-600 transition duration-300 font-medium"
                  activeClass="text-blue-600"
                >
                  Orders
                </A>

                {/* Cart Icon */}
                <A
                  href="/cart"
                  class="relative text-gray-600 hover:text-blue-600 transition duration-300"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5.5M7 13l2.5 5.5m0 0L17 21" />
                  </svg>
                  {cartItemsCount() > 0 && (
                    <span class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartItemsCount()}
                    </span>
                  )}
                </A>

                {/* User Profile Dropdown */}
                <div class="relative">
                  <button
                    class="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition duration-300"
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen())}
                  >
                    <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
                      <Show
                        when={user()?.avatar}
                        fallback={
                          <span class="text-white text-sm font-medium">
                            {user()?.name?.charAt(0).toUpperCase()}
                          </span>
                        }
                      >
                        <img
                          src={user()?.avatar}
                          alt={user()?.name}
                          class="w-8 h-8 rounded-full object-cover"
                        />
                      </Show>
                    </div>
                    <span class="font-medium">{user()?.name}</span>
                    <svg
                      class={`w-4 h-4 transition-transform duration-200 ${isProfileMenuOpen() ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  <Show when={user()?.email === 'admin@example.com'}>
                    <A href="/admin/products" class="text-gray-600 hover:text-blue-600 transition duration-300">
                      Admin
                    </A>
                  </Show>
                  {/* Profile Dropdown Menu */}
                  <Show when={isProfileMenuOpen()}>
                    <div class="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg py-2 border border-gray-200">
                      <div class="px-4 py-2 border-b border-gray-100">
                        <p class="text-sm font-medium text-gray-900">{user()?.name}</p>
                        <p class="text-sm text-gray-500 truncate">{user()?.email}</p>
                      </div>

                      <A
                        href="/profile"
                        class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition duration-150"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <svg class="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        My Profile
                      </A>

                      <A
                        href="/orders"
                        class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition duration-150"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <svg class="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        My Orders
                      </A>

                      <A
                        href="/wishlist"
                        class="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition duration-150"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <svg class="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        Wishlist
                      </A>

                      <div class="border-t border-gray-100 my-1"></div>

                      <button
                        onClick={handleLogout}
                        class="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition duration-150"
                      >
                        <svg class="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                      </button>
                    </div>
                  </Show>
                </div>
              </div>
            </Show>
          </div>

          {/* Mobile menu button */}
          <div class="flex items-center space-x-2 md:hidden">
            {/* Mobile Search Button */}
            <button
              class="p-2 text-gray-600 hover:text-blue-600"
              onClick={() => setIsSearchOpen(!isSearchOpen())}
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {/* Cart Icon (Mobile) */}
            <Show when={user()}>
              <A
                href="/cart"
                class="relative p-2 text-gray-600 hover:text-blue-600"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5.5M7 13l2.5 5.5m0 0L17 21" />
                </svg>
                {cartItemsCount() > 0 && (
                  <span class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {cartItemsCount()}
                  </span>
                )}
              </A>
            </Show>

            <button
              class="p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen())}
            >
              <div class="w-5 h-5 flex flex-col justify-between">
                <div class={`w-full h-0.5 bg-gray-600 transition-transform duration-300 ${isMenuOpen() ? 'rotate-45 translate-y-2' : ''}`}></div>
                <div class={`w-full h-0.5 bg-gray-600 transition-opacity duration-300 ${isMenuOpen() ? 'opacity-0' : ''}`}></div>
                <div class={`w-full h-0.5 bg-gray-600 transition-transform duration-300 ${isMenuOpen() ? '-rotate-45 -translate-y-2' : ''}`}></div>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <Show when={isSearchOpen()}>
          <div class="md:hidden py-3 border-t border-gray-200">
            <form onSubmit={handleSearch} class="w-full">
              <div class="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery()}
                  onInput={(e) => setSearchQuery(e.currentTarget.value)}
                  class="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              {/* Quick Search Categories */}
              <div class="flex flex-wrap gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => handleQuickSearch('electronics')}
                  class="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition duration-150"
                >
                  Electronics
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickSearch('clothing')}
                  class="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition duration-150"
                >
                  Clothing
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickSearch('home_kitchen')}
                  class="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition duration-150"
                >
                  Home & Kitchen
                </button>
              </div>
            </form>
          </div>
        </Show>

        {/* Mobile Navigation */}
        <Show when={isMenuOpen()}>
          <div class="md:hidden py-4 border-t border-gray-200 bg-white">
            <div class="flex flex-col space-y-3">
              <A
                href="/"
                class="text-gray-600 hover:text-blue-600 py-2 px-2 rounded-lg hover:bg-gray-50 transition duration-150 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </A>
              <A
                href="/products"
                class="text-gray-600 hover:text-blue-600 py-2 px-2 rounded-lg hover:bg-gray-50 transition duration-150 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Products
              </A>

              <Show when={user()} fallback={
                <>
                  <A
                    href="/login"
                    class="text-gray-600 hover:text-blue-600 py-2 px-2 rounded-lg hover:bg-gray-50 transition duration-150 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </A>
                  <A
                    href="/signup"
                    class="bg-blue-600 text-white py-2 px-2 rounded-lg hover:bg-blue-700 text-center transition duration-150 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </A>
                </>
              }>
                <A
                  href="/dashboard"
                  class="text-gray-600 hover:text-blue-600 py-2 px-2 rounded-lg hover:bg-gray-50 transition duration-150 font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </A>
                <A
                  href="/orders"
                  class="text-gray-600 hover:text-blue-600 py-2 px-2 rounded-lg hover:bg-gray-50 transition duration-150 font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Orders
                </A>
                <A
                  href="/cart"
                  class="text-gray-600 hover:text-blue-600 py-2 px-2 rounded-lg hover:bg-gray-50 transition duration-150 font-medium flex items-center"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Shopping Cart
                  {cartItemsCount() > 0 && (
                    <span class="ml-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartItemsCount()}
                    </span>
                  )}
                </A>
                <A
                  href="/profile"
                  class="text-gray-600 hover:text-blue-600 py-2 px-2 rounded-lg hover:bg-gray-50 transition duration-150 font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Profile
                </A>
                <button
                  onClick={handleLogout}
                  class="text-left text-red-600 hover:text-red-700 py-2 px-2 rounded-lg hover:bg-red-50 transition duration-150 font-medium"
                >
                  Sign Out
                </button>
              </Show>
            </div>
          </div>
        </Show>
      </div>
    </nav>
  );
};

export default Navbar;