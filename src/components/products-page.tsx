import { Component, createSignal, createEffect, For, Show } from 'solid-js';
import { useSearchParams } from '@solidjs/router';
import Navbar from './nav-bar';
import { productsAPI } from '../service/api';
import { storageService } from '../service/storageService';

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
  comparePrice?: string;
  brand?: string;
  rating?: number;
  reviewCount?: number;
  images?: string[];
}

const ProductsPage: Component = () => {
  const [products, setProducts] = createSignal<Product[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string>('');
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Filter states
  const [selectedCategory, setSelectedCategory] = createSignal(searchParams.category || '');
  const [selectedBrand, setSelectedBrand] = createSignal(searchParams.brand || '');
  const [priceRange, setPriceRange] = createSignal({ min: '', max: '' });
  const [sortBy, setSortBy] = createSignal('createdAt');
  const [sortOrder, setSortOrder] = createSignal<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = createSignal(searchParams.search || '');
  
  // Cart and UI states
  const [cart, setCart] = createSignal<{ [key: number]: number }>({});
  const [quickViewProduct, setQuickViewProduct] = createSignal<Product | null>(null);
  const [imageLoading, setImageLoading] = createSignal<{ [key: number]: boolean }>({});
  
  // Pagination
  const [currentPage, setCurrentPage] = createSignal(1);
  const [totalPages, setTotalPages] = createSignal(1);
  const [itemsPerPage, setItemsPerPage] = createSignal(20);

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'electronics', label: 'Electronics' },
    { value: 'clothing', label: 'Clothing' },
    { value: 'home_kitchen', label: 'Home & Kitchen' },
    { value: 'books', label: 'Books' },
    { value: 'sports', label: 'Sports' },
    { value: 'beauty', label: 'Beauty' },
    { value: 'toys', label: 'Toys' },
    { value: 'automotive', label: 'Automotive' },
    { value: 'health', label: 'Health' },
    { value: 'jewelry', label: 'Jewelry' }
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'Newest' },
    { value: 'price', label: 'Price' },
    { value: 'name', label: 'Name' }
  ];

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const filters = {
        category: selectedCategory(),
        brand: selectedBrand(),
        search: searchQuery(),
        minPrice: priceRange().min ? Number(priceRange().min) : undefined,
        maxPrice: priceRange().max ? Number(priceRange().max) : undefined,
        page: currentPage(),
        limit: itemsPerPage(),
        sortBy: sortBy(),
        sortOrder: sortOrder()
      };

      // Update URL parameters
      setSearchParams(filters);

      const response = await productsAPI.getAll(filters);
      
      if (response.products) {
        setProducts(response.products);
        setTotalPages(response.pagination?.totalPages || 1);
      } else {
        setError('No products found');
      }

    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  createEffect(() => {
    fetchProducts();
  });

  // Reset to page 1 when filters change
  createEffect(() => {
    setCurrentPage(1);
  });

  const handleSearch = (e: Event) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleClearFilters = () => {
    setSelectedCategory('');
    setSelectedBrand('');
    setPriceRange({ min: '', max: '' });
    setSearchQuery('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setCurrentPage(1);
  };

  const handleAddToCart = async (product: Product) => {
    try {
      setCart(prev => ({
        ...prev,
        [product.id]: (prev[product.id] || 0) + 1
      }));

      // Show success feedback
      const addToCartEvent = new CustomEvent('cart:add', {
        detail: { product, quantity: 1 }
      });
      window.dispatchEvent(addToCartEvent);

    } catch (error) {
      console.error('Error adding to cart:', error);
      setError('Failed to add item to cart');
    }
  };

  const handleQuickView = (product: Product) => {
    setQuickViewProduct(product);
  };

  const handleCloseQuickView = () => {
    setQuickViewProduct(null);
  };

  const handleImageLoad = (productId: number) => {
    setImageLoading(prev => ({ ...prev, [productId]: false }));
  };

  const handleImageError = (productId: number) => {
    setImageLoading(prev => ({ ...prev, [productId]: false }));
  };

  const formatPrice = (price: string) => {
    return `$${parseFloat(price).toFixed(2)}`;
  };

  const hasActiveFilters = () => {
    return selectedCategory() || selectedBrand() || priceRange().min || priceRange().max || searchQuery();
  };

  const getCartQuantity = (productId: number) => {
    return cart()[productId] || 0;
  };

  // Get the first available image for a product
  const getProductImage = (product: Product) => {
    if (product.mainImage) return product.mainImage;
    if (product.images && product.images.length > 0) return product.images[0];
    return null;
  };

  return (
    <div class="min-h-screen bg-gray-50">
      <Navbar />
      
      <div class="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div>
            <h1 class="text-3xl font-bold text-gray-800">All Products</h1>
            <p class="text-gray-600 mt-2">Discover our amazing collection of products</p>
          </div>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} class="w-full lg:w-auto">
            <div class="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery()}
                onInput={(e) => setSearchQuery(e.currentTarget.value)}
                class="w-full lg:w-80 px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <button
                type="submit"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </form>
        </div>

        {/* Filters and Sorting */}
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div class="flex flex-col lg:flex-row gap-6">
            {/* Category Filter */}
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={selectedCategory()}
                onChange={(e) => setSelectedCategory(e.currentTarget.value)}
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <For each={categories}>
                  {(category) => (
                    <option value={category.value}>{category.label}</option>
                  )}
                </For>
              </select>
            </div>

            {/* Price Range */}
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
              <div class="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange().min}
                  onInput={(e) => setPriceRange(prev => ({ ...prev, min: e.currentTarget.value }))}
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange().max}
                  onInput={(e) => setPriceRange(prev => ({ ...prev, max: e.currentTarget.value }))}
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Sort Options */}
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <div class="flex gap-2">
                <select
                  value={sortBy()}
                  onChange={(e) => setSortBy(e.currentTarget.value)}
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <For each={sortOptions}>
                    {(option) => (
                      <option value={option.value}>{option.label}</option>
                    )}
                  </For>
                </select>
                <button
                  onClick={() => setSortOrder(sortOrder() === 'asc' ? 'desc' : 'asc')}
                  class="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150"
                >
                  {sortOrder() === 'asc' ? '↑' : '↓'}
                </button>
              </div>
            </div>

            {/* Clear Filters */}
            <div class="flex items-end">
              <button
                onClick={handleClearFilters}
                disabled={!hasActiveFilters()}
                class="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        <Show when={error()}>
          <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div class="flex items-center">
              <svg class="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
              </svg>
              <p class="text-red-700">{error()}</p>
            </div>
            <button 
              onClick={fetchProducts}
              class="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition duration-150 text-sm"
            >
              Try Again
            </button>
          </div>
        </Show>

        {/* Products Grid */}
        <Show when={!loading()} fallback={
          <div class="text-center py-12">
            <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p class="mt-4 text-gray-600">Loading products...</p>
          </div>
        }>
          <Show when={products().length > 0} fallback={
            <div class="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
              <div class="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <span class="text-2xl">🔍</span>
              </div>
              <h3 class="text-xl font-bold text-gray-800 mb-2">No products found</h3>
              <p class="text-gray-600 mb-6">Try adjusting your filters or search terms.</p>
              <button 
                onClick={handleClearFilters}
                class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-150 font-medium"
              >
                Clear All Filters
              </button>
            </div>
          }>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <For each={products()}>
                {(product) => {
                  const productImage = getProductImage(product);
                  const isLoading = imageLoading()[product.id] !== false;
                  
                  return (
                    <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition duration-300 group">
                      {/* Product Image */}
                      <div class="aspect-square bg-gray-100 relative overflow-hidden">
                        <Show when={productImage} fallback={
                          <div class="w-full h-full flex items-center justify-center">
                            <span class="text-gray-400 text-sm">No Image</span>
                          </div>
                        }>
                          <Show when={isLoading}>
                            <div class="absolute inset-0 flex items-center justify-center">
                              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            </div>
                          </Show>
                          <img 
                            src={productImage!} 
                            alt={product.name}
                            class={`w-full h-full object-cover group-hover:scale-105 transition duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                            onLoad={() => handleImageLoad(product.id)}
                            onError={() => handleImageError(product.id)}
                          />
                        </Show>
                        
                        {/* Quick Actions */}
                        <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col gap-2">
                          <button
                            onClick={() => handleQuickView(product)}
                            class="bg-white p-2 rounded-full shadow-md hover:bg-gray-50 transition duration-150"
                            title="Quick View"
                          >
                            <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                        </div>

                        {/* Sale Badge */}
                        <Show when={product.comparePrice && parseFloat(product.comparePrice) > parseFloat(product.price)}>
                          <div class="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">
                            Sale
                          </div>
                        </Show>

                        {/* Cart Quantity Badge */}
                        <Show when={getCartQuantity(product.id) > 0}>
                          <div class="absolute bottom-2 right-2 bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-medium">
                            {getCartQuantity(product.id)} in cart
                          </div>
                        </Show>
                      </div>

                      {/* Product Info */}
                      <div class="p-4">
                        <div class="mb-2">
                          <h3 class="font-semibold text-gray-800 line-clamp-2 mb-1">{product.name}</h3>
                          <p class="text-sm text-gray-500 line-clamp-2">
                            {product.shortDescription || product.description || 'No description available'}
                          </p>
                        </div>

                        {/* Price */}
                        <div class="flex items-center gap-2 mb-3">
                          <span class="text-lg font-bold text-gray-900">
                            {formatPrice(product.price)}
                          </span>
                          <Show when={product.comparePrice && parseFloat(product.comparePrice) > parseFloat(product.price)}>
                            <span class="text-sm text-gray-500 line-through">
                              {formatPrice(product.comparePrice!)}
                            </span>
                          </Show>
                        </div>

                        {/* Rating */}
                        <Show when={product.rating}>
                          <div class="flex items-center gap-1 mb-3">
                            <div class="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <svg 
                                  class={`w-4 h-4 ${i < Math.floor(product.rating!) ? 'fill-current' : 'fill-gray-300'}`}
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                            <span class="text-sm text-gray-600">({product.reviewCount || 0})</span>
                          </div>
                        </Show>

                        {/* Add to Cart Button */}
                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={getCartQuantity(product.id) > 0}
                          class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-green-600 disabled:cursor-default transition duration-150 font-medium"
                        >
                          <Show when={getCartQuantity(product.id) > 0} fallback={
                            'Add to Cart'
                          }>
                            Added to Cart ✓
                          </Show>
                        </button>
                      </div>
                    </div>
                  );
                }}
              </For>
            </div>

            {/* Pagination */}
            <Show when={totalPages() > 1}>
              <div class="flex justify-center items-center gap-2 mt-12">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage() === 1}
                  class="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 font-medium"
                >
                  Previous
                </button>
                
                <div class="flex gap-1">
                  {[...Array(Math.min(5, totalPages()))].map((_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        onClick={() => setCurrentPage(page)}
                        class={`px-4 py-2 border rounded-md transition duration-150 font-medium ${
                          currentPage() === page
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages(), prev + 1))}
                  disabled={currentPage() === totalPages()}
                  class="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 font-medium"
                >
                  Next
                </button>
              </div>
            </Show>
          </Show>
        </Show>
      </div>

      {/* Quick View Modal */}
      <Show when={quickViewProduct()}>
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-6">
              <div class="flex justify-between items-start mb-6">
                <h2 class="text-2xl font-bold text-gray-800">Product Details</h2>
                <button
                  onClick={handleCloseQuickView}
                  class="text-gray-400 hover:text-gray-600 transition duration-150"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div class="grid md:grid-cols-2 gap-8">
                {/* Product Image */}
                <div>
                  <Show when={getProductImage(quickViewProduct()!)} fallback={
                    <div class="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                      <span class="text-gray-400">No Image Available</span>
                    </div>
                  }>
                    <img 
                      src={getProductImage(quickViewProduct()!)!} 
                      alt={quickViewProduct()!.name}
                      class="w-full h-96 object-cover rounded-lg"
                    />
                  </Show>
                </div>

                {/* Product Details */}
                <div class="space-y-4">
                  <h3 class="text-2xl font-bold text-gray-800">{quickViewProduct()!.name}</h3>
                  
                  <div class="flex items-center gap-2">
                    <span class="text-3xl font-bold text-gray-900">
                      {formatPrice(quickViewProduct()!.price)}
                    </span>
                    <Show when={quickViewProduct()!.comparePrice && parseFloat(quickViewProduct()!.comparePrice!) > parseFloat(quickViewProduct()!.price)}>
                      <span class="text-lg text-gray-500 line-through">
                        {formatPrice(quickViewProduct()!.comparePrice!)}
                      </span>
                    </Show>
                  </div>

                  <p class="text-gray-600">
                    {quickViewProduct()!.description || quickViewProduct()!.shortDescription || 'No description available.'}
                  </p>

                  <div class="flex gap-4">
                    <button
                      onClick={() => handleAddToCart(quickViewProduct()!)}
                      class="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-150 font-medium"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={handleCloseQuickView}
                      class="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 transition duration-150 font-medium"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>
    </div>
  );
};

export default ProductsPage;