import { Component, createSignal, createEffect, For } from 'solid-js';
import { A } from '@solidjs/router';
import Navbar from './nav-bar';
import { productsAPI } from '../service/api';

interface Product {
  id: number;
  name: string;
  price: string;
  description?: string;
  shortDescription?: string;
  mainImage?: string;
  category: string;
  featured: boolean;
  slug: string;
}

const LandingPage: Component = () => {
  const [products, setProducts] = createSignal<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = createSignal<Product[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string>('');

  // Fetch products using the API service
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');

      // Use the productsAPI service to get featured products
      const response = await productsAPI.getFeatured();
      
      if (response.products) {
        setProducts(response.products);
        setFeaturedProducts(response.products.slice(0, 6)); // Show first 6 featured products
      } else {
        // Fallback to getting all products if featured endpoint doesn't work
        const allProductsResponse = await productsAPI.getAll({
          featured: true,
          status: 'active',
          limit: 6
        });
        setProducts(allProductsResponse.products || []);
        setFeaturedProducts(allProductsResponse.products?.slice(0, 6) || []);
      }

    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError('Failed to load products. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  createEffect(() => {
    fetchProducts();
  });

  const formatPrice = (price: string) => {
    return `$${parseFloat(price).toFixed(2)}`;
  };

  const handleAddToCart = (product: Product) => {
    // TODO: Implement add to cart functionality
    console.log('Add to cart:', product);
  };

  return (
    <div class="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <section class="bg-gradient-to-r from-blue-600 to-purple-700 text-white">
        <div class="max-w-7xl mx-auto px-4 py-20">
          <div class="text-center">
            <h1 class="text-5xl font-bold mb-6">
              Welcome to ShopEase
            </h1>
            <p class="text-xl mb-8 max-w-2xl mx-auto">
              Discover amazing products at unbeatable prices. Shop with confidence and enjoy fast delivery.
            </p>
            <A 
              href="/products" 
              class="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition duration-300 inline-block"
            >
              Shop Now
            </A>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section class="py-16 bg-white">
        <div class="max-w-7xl mx-auto px-4">
          <div class="text-center mb-12">
            <h2 class="text-3xl font-bold text-gray-800 mb-4">Why Choose Us?</h2>
            <p class="text-gray-600 max-w-2xl mx-auto">
              We provide the best shopping experience with quality products and excellent service.
            </p>
          </div>
          <div class="grid md:grid-cols-3 gap-8">
            <div class="text-center">
              <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="text-2xl">🚚</span>
              </div>
              <h3 class="text-xl font-semibold mb-2">Fast Delivery</h3>
              <p class="text-gray-600">Get your orders delivered quickly and safely.</p>
            </div>
            <div class="text-center">
              <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="text-2xl">⭐</span>
              </div>
              <h3 class="text-xl font-semibold mb-2">Quality Products</h3>
              <p class="text-gray-600">We ensure all products meet high quality standards.</p>
            </div>
            <div class="text-center">
              <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="text-2xl">💳</span>
              </div>
              <h3 class="text-xl font-semibold mb-2">Secure Payment</h3>
              <p class="text-gray-600">Your payments are safe and secure with us.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section class="py-16 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4">
          <div class="text-center mb-12">
            <h2 class="text-3xl font-bold text-gray-800 mb-4">Featured Products</h2>
            <p class="text-gray-600">Check out our most popular items</p>
          </div>

          <Show when={error()}>
            <div class="text-center py-8 bg-red-50 border border-red-200 rounded-lg mb-8">
              <p class="text-red-700">{error()}</p>
              <button 
                onClick={fetchProducts}
                class="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition duration-300"
              >
                Try Again
              </button>
            </div>
          </Show>

          <Show when={!loading()} fallback={
            <div class="text-center py-12">
              <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p class="mt-4 text-gray-600">Loading products...</p>
            </div>
          }>
            <Show when={featuredProducts().length > 0} fallback={
              <div class="text-center py-12">
                <div class="mx-auto h-16 w-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                  <span class="text-2xl">📦</span>
                </div>
                <h3 class="text-xl font-bold text-gray-800 mb-2">No Featured Products</h3>
                <p class="text-gray-600 mb-6">Check back later for featured products.</p>
                <A 
                  href="/products" 
                  class="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-300 inline-block"
                >
                  Browse All Products
                </A>
              </div>
            }>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <For each={featuredProducts()}>
                  {(product) => (
                    <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition duration-300 group">
                      <div class="h-48 bg-gray-200 flex items-center justify-center overflow-hidden">
                        <Show when={product.mainImage} fallback={
                          <span class="text-gray-400">Product Image</span>
                        }>
                          <img 
                            src={product.mainImage} 
                            alt={product.name}
                            class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                        </Show>
                      </div>
                      <div class="p-6">
                        <h3 class="text-lg font-semibold mb-2 line-clamp-2">{product.name}</h3>
                        <p class="text-gray-600 text-sm mb-4 line-clamp-2">
                          {product.shortDescription || product.description || 'No description available'}
                        </p>
                        <div class="flex justify-between items-center">
                          <span class="text-xl font-bold text-blue-600">
                            {formatPrice(product.price)}
                          </span>
                          <button 
                            onClick={() => handleAddToCart(product)}
                            class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-300"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </For>
              </div>
              
              <div class="text-center mt-12">
                <A 
                  href="/products" 
                  class="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-300 inline-block"
                >
                  View All Products
                </A>
              </div>
            </Show>
          </Show>
        </div>
      </section>

      {/* Categories Preview Section */}
      <section class="py-16 bg-white">
        <div class="max-w-7xl mx-auto px-4">
          <div class="text-center mb-12">
            <h2 class="text-3xl font-bold text-gray-800 mb-4">Shop by Category</h2>
            <p class="text-gray-600">Explore our wide range of product categories</p>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
            <A 
              href="/products?category=electronics" 
              class="bg-gray-50 rounded-lg p-6 text-center hover:bg-blue-50 hover:border-blue-200 border border-gray-200 transition duration-300 group"
            >
              <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-200 transition duration-300">
                <span class="text-xl">📱</span>
              </div>
              <h3 class="font-semibold text-gray-800">Electronics</h3>
            </A>
            <A 
              href="/products?category=clothing" 
              class="bg-gray-50 rounded-lg p-6 text-center hover:bg-green-50 hover:border-green-200 border border-gray-200 transition duration-300 group"
            >
              <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-green-200 transition duration-300">
                <span class="text-xl">👕</span>
              </div>
              <h3 class="font-semibold text-gray-800">Clothing</h3>
            </A>
            <A 
              href="/products?category=home_kitchen" 
              class="bg-gray-50 rounded-lg p-6 text-center hover:bg-purple-50 hover:border-purple-200 border border-gray-200 transition duration-300 group"
            >
              <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-purple-200 transition duration-300">
                <span class="text-xl">🏠</span>
              </div>
              <h3 class="font-semibold text-gray-800">Home & Kitchen</h3>
            </A>
            <A 
              href="/products?category=sports" 
              class="bg-gray-50 rounded-lg p-6 text-center hover:bg-red-50 hover:border-red-200 border border-gray-200 transition duration-300 group"
            >
              <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-red-200 transition duration-300">
                <span class="text-xl">⚽</span>
              </div>
              <h3 class="font-semibold text-gray-800">Sports</h3>
            </A>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section class="py-16 bg-blue-600 text-white">
        <div class="max-w-4xl mx-auto px-4 text-center">
          <h2 class="text-3xl font-bold mb-4">Stay Updated</h2>
          <p class="mb-8 max-w-2xl mx-auto">
            Subscribe to our newsletter to get the latest updates on new products and exclusive offers.
          </p>
          <div class="flex max-w-md mx-auto">
            <input 
              type="email" 
              placeholder="Enter your email" 
              class="flex-1 px-4 py-3 rounded-l-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button class="bg-purple-600 px-6 py-3 rounded-r-lg font-semibold hover:bg-purple-700 transition duration-300">
              Subscribe
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer class="bg-gray-800 text-white py-12">
        <div class="max-w-7xl mx-auto px-4">
          <div class="grid md:grid-cols-4 gap-8">
            <div>
              <h3 class="text-xl font-bold mb-4">ShopEase</h3>
              <p class="text-gray-400">
                Your trusted online shopping destination for quality products and great service.
              </p>
            </div>
            <div>
              <h4 class="font-semibold mb-4">Quick Links</h4>
              <ul class="space-y-2 text-gray-400">
                <li><A href="/" class="hover:text-white transition duration-300">Home</A></li>
                <li><A href="/products" class="hover:text-white transition duration-300">Products</A></li>
                <li><A href="/about" class="hover:text-white transition duration-300">About Us</A></li>
                <li><A href="/contact" class="hover:text-white transition duration-300">Contact</A></li>
              </ul>
            </div>
            <div>
              <h4 class="font-semibold mb-4">Customer Service</h4>
              <ul class="space-y-2 text-gray-400">
                <li><a href="#" class="hover:text-white transition duration-300">Shipping Info</a></li>
                <li><a href="#" class="hover:text-white transition duration-300">Returns</a></li>
                <li><a href="#" class="hover:text-white transition duration-300">Size Guide</a></li>
                <li><a href="#" class="hover:text-white transition duration-300">FAQs</a></li>
              </ul>
            </div>
            <div>
              <h4 class="font-semibold mb-4">Contact Us</h4>
              <ul class="space-y-2 text-gray-400">
                <li>Email: support@shopease.com</li>
                <li>Phone: (555) 123-4567</li>
                <li>Address: 123 Shop Street, City</li>
              </ul>
            </div>
          </div>
          <div class="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ShopEase. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;