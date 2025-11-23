import { Component, createSignal, createEffect, For, Show } from 'solid-js';
import { useAuth } from '../components/authContext';
import Navbar from './nav-bar';
import { ordersAPI } from '../service/api';

interface Order {
  id: number;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string;
  subtotal: string;
  taxAmount: string;
  shippingAmount: string;
  discountAmount: string;
  orderDate: string;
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
  shippingMethod?: string;
  trackingNumber?: string;
  items: Array<{
    id: number;
    productName: string;
    productSku?: string;
    quantity: number;
    price: string;
    comparePrice?: string;
    variantOptions?: Record<string, string>;
    product?: {
      id: number;
      name: string;
      mainImage?: string;
    };
  }>;
}

const OrdersPage: Component = () => {
  const auth = useAuth();
  const [orders, setOrders] = createSignal<Order[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string>('');
  const [selectedOrder, setSelectedOrder] = createSignal<Order | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = createSignal(false);
  const [filterStatus, setFilterStatus] = createSignal('all');
  const [sortBy, setSortBy] = createSignal('orderDate');
  const [sortOrder, setSortOrder] = createSignal<'asc' | 'desc'>('desc');

  const statusOptions = [
    { value: 'all', label: 'All Orders' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  const sortOptions = [
    { value: 'orderDate', label: 'Order Date' },
    { value: 'total', label: 'Total Amount' },
    { value: 'status', label: 'Status' }
  ];

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      if (!auth.user()?.id) {
        setError('Please log in to view your orders');
        return;
      }

      const response = await ordersAPI.getByUserId(auth.user()!.id);
      
      if (response.orders) {
        setOrders(response.orders);
      } else {
        setError('No orders found');
      }

    } catch (err: any) {
      console.error('Error fetching orders:', err);
      setError('Failed to load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  createEffect(() => {
    if (auth.user()) {
      fetchOrders();
    }
  });

  const filteredAndSortedOrders = () => {
    let filtered = orders();

    // Apply status filter
    if (filterStatus() !== 'all') {
      filtered = filtered.filter(order => order.status === filterStatus());
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortBy()) {
        case 'total':
          aValue = parseFloat(a.total);
          bValue = parseFloat(b.total);
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        case 'orderDate':
        default:
          aValue = new Date(a.orderDate).getTime();
          bValue = new Date(b.orderDate).getTime();
          break;
      }

      if (sortOrder() === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  };

  const handleViewOrderDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsOrderModalOpen(true);
  };

  const handleCloseOrderModal = () => {
    setIsOrderModalOpen(false);
    setSelectedOrder(null);
  };

  const handleReorder = async (order: Order) => {
    try {
      // TODO: Implement reorder functionality
      console.log('Reorder:', order);
      // This would add all items from the order to the cart
      alert('Reorder functionality coming soon!');
    } catch (error) {
      console.error('Reorder failed:', error);
    }
  };

  const formatPrice = (price: string) => {
    return `$${parseFloat(price).toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'shipped':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'confirmed':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'pending':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'refunded':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTotalItems = (order: Order) => {
    return order.items.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <div class="min-h-screen bg-gray-50">
      <Navbar />
      
      <div class="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div>
            <h1 class="text-3xl font-bold text-gray-800">My Orders</h1>
            <p class="text-gray-600 mt-2">View and manage your order history</p>
          </div>
          
          <div class="flex items-center gap-4">
            <Show when={filteredAndSortedOrders().length > 0}>
              <span class="text-sm text-gray-600">
                {filteredAndSortedOrders().length} order(s) found
              </span>
            </Show>
          </div>
        </div>

        {/* Filters and Sorting */}
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div class="flex flex-col lg:flex-row gap-4">
            {/* Status Filter */}
            <div class="flex-1">
              <label class="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
              <select
                value={filterStatus()}
                onChange={(e) => setFilterStatus(e.currentTarget.value)}
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <For each={statusOptions}>
                  {(option) => (
                    <option value={option.value}>{option.label}</option>
                  )}
                </For>
              </select>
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
                  class="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {sortOrder() === 'asc' ? '↑' : '↓'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        <Show when={error()}>
          <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p class="text-red-700">{error()}</p>
            <button 
              onClick={fetchOrders}
              class="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition duration-150"
            >
              Try Again
            </button>
          </div>
        </Show>

        {/* Loading State */}
        <Show when={loading()}>
          <div class="text-center py-12">
            <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p class="mt-4 text-gray-600">Loading your orders...</p>
          </div>
        </Show>

        {/* Orders List */}
        <Show when={!loading() && filteredAndSortedOrders().length > 0}>
          <div class="space-y-6">
            <For each={filteredAndSortedOrders()}>
              {(order) => (
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  {/* Order Header */}
                  <div class="border-b border-gray-200 p-6">
                    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div class="flex-1">
                        <div class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                          <h3 class="text-lg font-semibold text-gray-800">
                            Order #{order.orderNumber}
                          </h3>
                          <div class="flex flex-wrap gap-2">
                            <span class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                            <span class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPaymentStatusColor(order.paymentStatus)}`}>
                              {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                            </span>
                          </div>
                        </div>
                        <p class="text-sm text-gray-600 mt-1">
                          Placed on {formatDate(order.orderDate)}
                        </p>
                      </div>
                      
                      <div class="text-right">
                        <p class="text-lg font-bold text-gray-900">
                          {formatPrice(order.total)}
                        </p>
                        <p class="text-sm text-gray-600">
                          {getTotalItems(order)} item(s)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div class="p-6">
                    <div class="flex flex-col lg:flex-row gap-6">
                      {/* Items */}
                      <div class="flex-1">
                        <h4 class="font-medium text-gray-700 mb-3">Items</h4>
                        <div class="space-y-3">
                          <For each={order.items.slice(0, 3)}>
                            {(item) => (
                              <div class="flex items-center gap-3">
                                <div class="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <Show when={item.product?.mainImage} fallback={
                                    <span class="text-gray-400 text-xs">IMG</span>
                                  }>
                                    <img 
                                      src={item.product?.mainImage} 
                                      alt={item.productName}
                                      class="w-12 h-12 rounded-lg object-cover"
                                    />
                                  </Show>
                                </div>
                                <div class="flex-1 min-w-0">
                                  <p class="text-sm font-medium text-gray-800 truncate">
                                    {item.productName}
                                  </p>
                                  <p class="text-sm text-gray-600">
                                    Qty: {item.quantity} × {formatPrice(item.price)}
                                  </p>
                                  <Show when={item.variantOptions && Object.keys(item.variantOptions).length > 0}>
                                    <p class="text-xs text-gray-500">
                                      {Object.values(item.variantOptions).join(', ')}
                                    </p>
                                  </Show>
                                </div>
                              </div>
                            )}
                          </For>
                          
                          <Show when={order.items.length > 3}>
                            <p class="text-sm text-gray-600 text-center">
                              +{order.items.length - 3} more items
                            </p>
                          </Show>
                        </div>
                      </div>

                      {/* Shipping Info */}
                      <div class="lg:w-64">
                        <h4 class="font-medium text-gray-700 mb-3">Shipping</h4>
                        <div class="space-y-2 text-sm">
                          <p class="text-gray-800">
                            {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                          </p>
                          <p class="text-gray-600">
                            {order.shippingAddress.address1}
                            {order.shippingAddress.address2 && `, ${order.shippingAddress.address2}`}
                          </p>
                          <p class="text-gray-600">
                            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                          </p>
                          <Show when={order.trackingNumber}>
                            <p class="text-blue-600">
                              Tracking: {order.trackingNumber}
                            </p>
                          </Show>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div class="flex flex-wrap gap-3 mt-6 pt-6 border-t border-gray-200">
                      <button
                        onClick={() => handleViewOrderDetails(order)}
                        class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-150 font-medium"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleReorder(order)}
                        class="bg-white text-gray-700 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition duration-150 font-medium"
                      >
                        Reorder
                      </button>
                      <Show when={order.status === 'delivered'}>
                        <button class="bg-white text-gray-700 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition duration-150 font-medium">
                          Leave Review
                        </button>
                      </Show>
                    </div>
                  </div>
                </div>
              )}
            </For>
          </div>
        </Show>

        {/* Empty State */}
        <Show when={!loading() && filteredAndSortedOrders().length === 0}>
          <div class="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <div class="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <span class="text-2xl">📦</span>
            </div>
            <Show when={filterStatus() === 'all'} fallback={
              <>
                <h3 class="text-xl font-bold text-gray-800 mb-2">No orders found</h3>
                <p class="text-gray-600 mb-6">No orders match your current filter criteria.</p>
                <button 
                  onClick={() => setFilterStatus('all')}
                  class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-150"
                >
                  Clear Filter
                </button>
              </>
            }>
              <>
                <h3 class="text-xl font-bold text-gray-800 mb-2">No orders yet</h3>
                <p class="text-gray-600 mb-6">
                  Start shopping to see your orders here. Explore our products and find something you love!
                </p>
                <a 
                  href="/products" 
                  class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-150 inline-block"
                >
                  Start Shopping
                </a>
              </>
            </Show>
          </div>
        </Show>
      </div>

      {/* Order Details Modal */}
      <Show when={isOrderModalOpen() && selectedOrder()}>
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div class="border-b border-gray-200 p-6">
              <div class="flex justify-between items-start">
                <div>
                  <h2 class="text-2xl font-bold text-gray-800">
                    Order #{selectedOrder()!.orderNumber}
                  </h2>
                  <p class="text-gray-600 mt-1">
                    Placed on {formatDate(selectedOrder()!.orderDate)}
                  </p>
                </div>
                <button
                  onClick={handleCloseOrderModal}
                  class="text-gray-400 hover:text-gray-600 transition duration-150"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div class="flex flex-wrap gap-2 mt-4">
                <span class={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(selectedOrder()!.status)}`}>
                  Status: {selectedOrder()!.status}
                </span>
                <span class={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getPaymentStatusColor(selectedOrder()!.paymentStatus)}`}>
                  Payment: {selectedOrder()!.paymentStatus}
                </span>
              </div>
            </div>

            {/* Modal Content */}
            <div class="p-6 space-y-6">
              {/* Order Items */}
              <div>
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Order Items</h3>
                <div class="space-y-4">
                  <For each={selectedOrder()!.items}>
                    {(item) => (
                      <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                        <div class="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Show when={item.product?.mainImage} fallback={
                            <span class="text-gray-400 text-xs">IMG</span>
                          }>
                            <img 
                              src={item.product?.mainImage} 
                              alt={item.productName}
                              class="w-16 h-16 rounded-lg object-cover"
                            />
                          </Show>
                        </div>
                        <div class="flex-1">
                          <p class="font-medium text-gray-800">{item.productName}</p>
                          <Show when={item.variantOptions && Object.keys(item.variantOptions).length > 0}>
                            <p class="text-sm text-gray-600">
                              {Object.entries(item.variantOptions!).map(([key, value]) => (
                                <span class="mr-2">{key}: {value}</span>
                              ))}
                            </p>
                          </Show>
                          <p class="text-sm text-gray-600">SKU: {item.productSku || 'N/A'}</p>
                        </div>
                        <div class="text-right">
                          <p class="font-medium text-gray-800">
                            {formatPrice(item.price)} × {item.quantity}
                          </p>
                          <p class="text-lg font-bold text-gray-900">
                            {formatPrice((parseFloat(item.price) * item.quantity).toFixed(2))}
                          </p>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </div>

              {/* Order Summary */}
              <div class="grid md:grid-cols-2 gap-6">
                {/* Shipping Address */}
                <div>
                  <h3 class="text-lg font-semibold text-gray-800 mb-3">Shipping Address</h3>
                  <div class="bg-gray-50 p-4 rounded-lg">
                    <p class="font-medium text-gray-800">
                      {selectedOrder()!.shippingAddress.firstName} {selectedOrder()!.shippingAddress.lastName}
                    </p>
                    <p class="text-gray-600">
                      {selectedOrder()!.shippingAddress.address1}
                    </p>
                    {selectedOrder()!.shippingAddress.address2 && (
                      <p class="text-gray-600">
                        {selectedOrder()!.shippingAddress.address2}
                      </p>
                    )}
                    <p class="text-gray-600">
                      {selectedOrder()!.shippingAddress.city}, {selectedOrder()!.shippingAddress.state} {selectedOrder()!.shippingAddress.zipCode}
                    </p>
                    <p class="text-gray-600">
                      {selectedOrder()!.shippingAddress.country}
                    </p>
                  </div>
                </div>

                {/* Order Totals */}
                <div>
                  <h3 class="text-lg font-semibold text-gray-800 mb-3">Order Summary</h3>
                  <div class="bg-gray-50 p-4 rounded-lg space-y-2">
                    <div class="flex justify-between">
                      <span class="text-gray-600">Subtotal:</span>
                      <span class="font-medium">{formatPrice(selectedOrder()!.subtotal)}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-gray-600">Shipping:</span>
                      <span class="font-medium">{formatPrice(selectedOrder()!.shippingAmount)}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-gray-600">Tax:</span>
                      <span class="font-medium">{formatPrice(selectedOrder()!.taxAmount)}</span>
                    </div>
                    <Show when={parseFloat(selectedOrder()!.discountAmount) > 0}>
                      <div class="flex justify-between">
                        <span class="text-gray-600">Discount:</span>
                        <span class="font-medium text-green-600">-{formatPrice(selectedOrder()!.discountAmount)}</span>
                      </div>
                    </Show>
                    <div class="border-t border-gray-300 pt-2 mt-2">
                      <div class="flex justify-between text-lg font-bold">
                        <span>Total:</span>
                        <span>{formatPrice(selectedOrder()!.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipping Information */}
              <Show when={selectedOrder()!.shippingMethod || selectedOrder()!.trackingNumber}>
                <div>
                  <h3 class="text-lg font-semibold text-gray-800 mb-3">Shipping Information</h3>
                  <div class="bg-gray-50 p-4 rounded-lg">
                    <Show when={selectedOrder()!.shippingMethod}>
                      <p class="text-gray-600">
                        <span class="font-medium">Method:</span> {selectedOrder()!.shippingMethod}
                      </p>
                    </Show>
                    <Show when={selectedOrder()!.trackingNumber}>
                      <p class="text-gray-600">
                        <span class="font-medium">Tracking Number:</span> {selectedOrder()!.trackingNumber}
                      </p>
                    </Show>
                  </div>
                </div>
              </Show>
            </div>

            {/* Modal Footer */}
            <div class="border-t border-gray-200 p-6">
              <div class="flex justify-end gap-3">
                <button
                  onClick={() => handleReorder(selectedOrder()!)}
                  class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition duration-150 font-medium"
                >
                  Reorder All Items
                </button>
                <button
                  onClick={handleCloseOrderModal}
                  class="bg-white text-gray-700 px-6 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition duration-150 font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </Show>
    </div>
  );
};

export default OrdersPage;