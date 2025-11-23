import { Component, createSignal, createEffect, For, Show } from 'solid-js';
import { useAuth } from './authContext';
import Navbar from './nav-bar';
import { productsAPI } from '../service/api';
import { storageService } from '../service/storageService';
import ImageUpload from './ImageUpload';

interface ProductFormData {
    name: string;
    slug: string;
    description: string;
    shortDescription: string;
    price: string;
    comparePrice: string;
    cost: string;
    sku: string;
    barcode: string;
    category: string;
    brand: string;
    type: string;
    quantity: number;
    lowStockThreshold: number;
    trackQuantity: boolean;
    allowBackorder: boolean;
    weight: string;
    length: string;
    width: string;
    height: string;
    metaTitle: string;
    metaDescription: string;
    tags: string[];
    status: string;
    featured: boolean;
}

const AdminProducts: Component = () => {
    const auth = useAuth();
    const [products, setProducts] = createSignal<any[]>([]);
    const [loading, setLoading] = createSignal(false);
    const [error, setError] = createSignal('');
    const [success, setSuccess] = createSignal('');
    const [showForm, setShowForm] = createSignal(false);
    const [editingProduct, setEditingProduct] = createSignal<any>(null);

    // Form states
    const [formData, setFormData] = createSignal<ProductFormData>({
        name: '',
        slug: '',
        description: '',
        shortDescription: '',
        price: '',
        comparePrice: '',
        cost: '',
        sku: '',
        barcode: '',
        category: 'electronics',
        brand: '',
        type: 'simple',
        quantity: 0,
        lowStockThreshold: 5,
        trackQuantity: true,
        allowBackorder: false,
        weight: '',
        length: '',
        width: '',
        height: '',
        metaTitle: '',
        metaDescription: '',
        tags: [],
        status: 'active',
        featured: false
    });
    const [mainImage, setMainImage] = createSignal<string>('');
    const [productImages, setProductImages] = createSignal<string[]>([]);
    const [currentTag, setCurrentTag] = createSignal('');

    const categories = [
        'electronics', 'clothing', 'home_kitchen', 'books', 'sports',
        'beauty', 'toys', 'automotive', 'health', 'jewelry'
    ];

    const statusOptions = [
        { value: 'active', label: 'Active' },
        { value: 'draft', label: 'Draft' },
        { value: 'archived', label: 'Archived' }
    ];

    // Check if user is admin
    const isAdmin = () => {
        if (auth.user() && auth.user()!.email === 'aymantoumi.yt@gmail.com') {
            return true
        }
        return false ;
    };    

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await productsAPI.getAll({ limit: 100 });
            setProducts(response.products || []);
        } catch (err: any) {
            setError('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    createEffect(() => {
        if (isAdmin()) {
            fetchProducts();
        }
    });

    const handleInputChange = (field: keyof ProductFormData) => (event: Event) => {
        const target = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
        setFormData(prev => ({ ...prev, [field]: target.value }));
    };

    const handleCheckboxChange = (field: keyof ProductFormData) => (event: Event) => {
        const target = event.target as HTMLInputElement;
        setFormData(prev => ({ ...prev, [field]: target.checked }));
    };

    const handleNumberChange = (field: keyof ProductFormData) => (event: Event) => {
        const target = event.target as HTMLInputElement;
        setFormData(prev => ({ ...prev, [field]: parseInt(target.value) || 0 }));
    };

    const addTag = () => {
        if (currentTag().trim() && !formData().tags.includes(currentTag().trim())) {
            setFormData(prev => ({
                ...prev,
                tags: [...prev.tags, currentTag().trim()]
            }));
            setCurrentTag('');
        }
    };

    const removeTag = (tagToRemove: string) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(tag => tag !== tagToRemove)
        }));
    };

    const generateSlug = () => {
        const slug = formData().name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');
        setFormData(prev => ({ ...prev, slug }));
    };

    const resetForm = () => {
        setFormData({
            name: '',
            slug: '',
            description: '',
            shortDescription: '',
            price: '',
            comparePrice: '',
            cost: '',
            sku: '',
            barcode: '',
            category: 'electronics',
            brand: '',
            type: 'simple',
            quantity: 0,
            lowStockThreshold: 5,
            trackQuantity: true,
            allowBackorder: false,
            weight: '',
            length: '',
            width: '',
            height: '',
            metaTitle: '',
            metaDescription: '',
            tags: [],
            status: 'active',
            featured: false
        });
        setMainImage('');
        setProductImages([]);
        setEditingProduct(null);
    };

    const handleSubmit = async (event: Event) => {
        event.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const productData = {
                ...formData(),
                price: parseFloat(formData().price) || 0,
                comparePrice: formData().comparePrice ? parseFloat(formData().comparePrice) : undefined,
                cost: formData().cost ? parseFloat(formData().cost) : undefined,
                weight: formData().weight ? parseFloat(formData().weight) : undefined,
                length: formData().length ? parseFloat(formData().length) : undefined,
                width: formData().width ? parseFloat(formData().width) : undefined,
                height: formData().height ? parseFloat(formData().height) : undefined,
                mainImage: mainImage(),
                images: productImages()
            };

            let result;
            if (editingProduct()) {
                result = await productsAPI.update(editingProduct().id, productData);
                setSuccess('Product updated successfully!');
            } else {
                result = await productsAPI.create(productData);
                setSuccess('Product created successfully!');
            }

            resetForm();
            setShowForm(false);
            fetchProducts(); // Refresh the list

        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to save product');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (product: any) => {
        setFormData({
            name: product.name,
            slug: product.slug,
            description: product.description || '',
            shortDescription: product.shortDescription || '',
            price: product.price?.toString() || '',
            comparePrice: product.comparePrice?.toString() || '',
            cost: product.cost?.toString() || '',
            sku: product.sku || '',
            barcode: product.barcode || '',
            category: product.category,
            brand: product.brand || '',
            type: product.type || 'simple',
            quantity: product.quantity || 0,
            lowStockThreshold: product.lowStockThreshold || 5,
            trackQuantity: product.trackQuantity ?? true,
            allowBackorder: product.allowBackorder ?? false,
            weight: product.weight?.toString() || '',
            length: product.length?.toString() || '',
            width: product.width?.toString() || '',
            height: product.height?.toString() || '',
            metaTitle: product.metaTitle || '',
            metaDescription: product.metaDescription || '',
            tags: product.tags || [],
            status: product.status || 'active',
            featured: product.featured || false
        });
        setMainImage(product.mainImage || '');
        setProductImages(product.images || []);
        setEditingProduct(product);
        setShowForm(true);
    };

    const handleDelete = async (productId: number) => {
        if (!confirm('Are you sure you want to delete this product?')) return;

        try {
            await productsAPI.delete(productId);
            setSuccess('Product deleted successfully!');
            fetchProducts();
        } catch (err: any) {
            setError('Failed to delete product');
        }
    };

    // Redirect non-admin users
    if (!isAdmin()) {
        return (
            <div class="min-h-screen bg-gray-50">
                <Navbar />
                <div class="max-w-7xl mx-auto px-4 py-8">
                    <div class="text-center py-12">
                        <h2 class="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
                        <p class="text-gray-600">You don't have permission to access this page.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div class="min-h-screen bg-gray-50">
            <Navbar />

            <div class="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div class="flex justify-between items-center mb-8">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-800">Manage Products</h1>
                        <p class="text-gray-600 mt-2">Add, edit, and manage your products</p>
                    </div>
                    <button
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                        }}
                        class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-150 font-medium"
                    >
                        Add New Product
                    </button>
                </div>

                {/* Messages */}
                <Show when={error()}>
                    <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p class="text-red-700">{error()}</p>
                    </div>
                </Show>

                <Show when={success()}>
                    <div class="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                        <p class="text-green-700">{success()}</p>
                    </div>
                </Show>

                {/* Product Form Modal */}
                <Show when={showForm()}>
                    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                            <div class="p-6">
                                <div class="flex justify-between items-center mb-6">
                                    <h2 class="text-2xl font-bold text-gray-800">
                                        {editingProduct() ? 'Edit Product' : 'Add New Product'}
                                    </h2>
                                    <button
                                        onClick={() => setShowForm(false)}
                                        class="text-gray-400 hover:text-gray-600 transition duration-150"
                                    >
                                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} class="space-y-6">
                                    <div class="grid md:grid-cols-2 gap-6">
                                        {/* Basic Information */}
                                        <div class="space-y-4">
                                            <h3 class="text-lg font-semibold text-gray-800">Basic Information</h3>

                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData().name}
                                                    onInput={handleInputChange('name')}
                                                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>

                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
                                                <div class="flex gap-2">
                                                    <input
                                                        type="text"
                                                        required
                                                        value={formData().slug}
                                                        onInput={handleInputChange('slug')}
                                                        class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={generateSlug}
                                                        class="px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition duration-150"
                                                    >
                                                        Generate
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                                                <select
                                                    value={formData().category}
                                                    onChange={handleInputChange('category')}
                                                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                >
                                                    <For each={categories}>
                                                        {(category) => (
                                                            <option value={category}>
                                                                {category.charAt(0).toUpperCase() + category.slice(1)}
                                                            </option>
                                                        )}
                                                    </For>
                                                </select>
                                            </div>

                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                                                <input
                                                    type="text"
                                                    value={formData().brand}
                                                    onInput={handleInputChange('brand')}
                                                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>
                                        </div>

                                        {/* Pricing */}
                                        <div class="space-y-4">
                                            <h3 class="text-lg font-semibold text-gray-800">Pricing & Inventory</h3>

                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    required
                                                    value={formData().price}
                                                    onInput={handleInputChange('price')}
                                                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>

                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">Compare Price</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={formData().comparePrice}
                                                    onInput={handleInputChange('comparePrice')}
                                                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>

                                            <div>
                                                <label class="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
                                                <input
                                                    type="number"
                                                    required
                                                    value={formData().quantity}
                                                    onInput={handleNumberChange('quantity')}
                                                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>

                                            <div class="flex items-center gap-4">
                                                <label class="flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData().featured}
                                                        onChange={handleCheckboxChange('featured')}
                                                        class="mr-2"
                                                    />
                                                    <span class="text-sm text-gray-700">Featured Product</span>
                                                </label>

                                                <label class="flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData().trackQuantity}
                                                        onChange={handleCheckboxChange('trackQuantity')}
                                                        class="mr-2"
                                                    />
                                                    <span class="text-sm text-gray-700">Track Quantity</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                        <textarea
                                            value={formData().description}
                                            onInput={handleInputChange('description')}
                                            rows={4}
                                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label class="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
                                        <textarea
                                            value={formData().shortDescription}
                                            onInput={handleInputChange('shortDescription')}
                                            rows={2}
                                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    {/* Images */}
                                    <div class="space-y-4">
                                        <h3 class="text-lg font-semibold text-gray-800">Images</h3>

                                        <div>
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Main Image</label>
                                            <ImageUpload
                                                onImageUpload={setMainImage}
                                                folder="products/main"
                                                label="Upload main product image"
                                            />
                                            <Show when={mainImage()}>
                                                <div class="mt-2">
                                                    <img src={mainImage()} alt="Main product" class="w-32 h-32 object-cover rounded-lg" />
                                                </div>
                                            </Show>
                                        </div>

                                        <div>
                                            <label class="block text-sm font-medium text-gray-700 mb-2">Additional Images</label>
                                            <ImageUpload
                                                onImagesUpload={setProductImages}
                                                multiple={true}
                                                folder="products/gallery"
                                                label="Upload additional product images"
                                            />
                                            <Show when={productImages().length > 0}>
                                                <div class="flex flex-wrap gap-2 mt-2">
                                                    <For each={productImages()}>
                                                        {(image) => (
                                                            <img src={image} alt="Product" class="w-16 h-16 object-cover rounded" />
                                                        )}
                                                    </For>
                                                </div>
                                            </Show>
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div>
                                        <label class="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                                        <div class="flex gap-2 mb-2">
                                            <input
                                                type="text"
                                                value={currentTag()}
                                                onInput={(e) => setCurrentTag(e.currentTarget.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                                                class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Add a tag"
                                            />
                                            <button
                                                type="button"
                                                onClick={addTag}
                                                class="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition duration-150"
                                            >
                                                Add
                                            </button>
                                        </div>
                                        <div class="flex flex-wrap gap-2">
                                            <For each={formData().tags}>
                                                {(tag) => (
                                                    <span class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                                                        {tag}
                                                        <button
                                                            type="button"
                                                            onClick={() => removeTag(tag)}
                                                            class="ml-2 text-blue-600 hover:text-blue-800"
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                )}
                                            </For>
                                        </div>
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                        <select
                                            value={formData().status}
                                            onChange={handleInputChange('status')}
                                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <For each={statusOptions}>
                                                {(option) => (
                                                    <option value={option.value}>{option.label}</option>
                                                )}
                                            </For>
                                        </select>
                                    </div>

                                    {/* Submit Buttons */}
                                    <div class="flex justify-end gap-3 pt-6 border-t border-gray-200">
                                        <button
                                            type="button"
                                            onClick={() => setShowForm(false)}
                                            class="px-6 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition duration-150"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading()}
                                            class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150"
                                        >
                                            {loading() ? 'Saving...' : (editingProduct() ? 'Update Product' : 'Create Product')}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </Show>

                {/* Products List */}
                <Show when={!loading()} fallback={
                    <div class="text-center py-12">
                        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        <p class="mt-4 text-gray-600">Loading products...</p>
                    </div>
                }>
                    <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <table class="w-full">
                            <thead class="bg-gray-50">
                                <tr>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Product
                                    </th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Category
                                    </th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Price
                                    </th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-200">
                                <For each={products()}>
                                    {(product) => (
                                        <tr class="hover:bg-gray-50">
                                            <td class="px-6 py-4 whitespace-nowrap">
                                                <div class="flex items-center">
                                                    <div class="h-10 w-10 flex-shrink-0">
                                                        <Show when={product.mainImage} fallback={
                                                            <div class="h-10 w-10 bg-gray-200 rounded flex items-center justify-center">
                                                                <span class="text-gray-400 text-xs">No Image</span>
                                                            </div>
                                                        }>
                                                            <img
                                                                class="h-10 w-10 rounded object-cover"
                                                                src={product.mainImage}
                                                                alt={product.name}
                                                            />
                                                        </Show>
                                                    </div>
                                                    <div class="ml-4">
                                                        <div class="text-sm font-medium text-gray-900">{product.name}</div>
                                                        <div class="text-sm text-gray-500">{product.sku}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td class="px-6 py-4 whitespace-nowrap">
                                                <div class="text-sm text-gray-900 capitalize">{product.category}</div>
                                            </td>
                                            <td class="px-6 py-4 whitespace-nowrap">
                                                <div class="text-sm text-gray-900">${parseFloat(product.price).toFixed(2)}</div>
                                            </td>
                                            <td class="px-6 py-4 whitespace-nowrap">
                                                <span class={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${product.status === 'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : product.status === 'draft'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {product.status}
                                                </span>
                                            </td>
                                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => handleEdit(product)}
                                                    class="text-blue-600 hover:text-blue-900 mr-4"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    class="text-red-600 hover:text-red-900"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    )}
                                </For>
                            </tbody>
                        </table>

                        <Show when={products().length === 0}>
                            <div class="text-center py-12">
                                <div class="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <span class="text-2xl">📦</span>
                                </div>
                                <h3 class="text-xl font-bold text-gray-800 mb-2">No products yet</h3>
                                <p class="text-gray-600 mb-6">Get started by creating your first product.</p>
                                <button
                                    onClick={() => setShowForm(true)}
                                    class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-150"
                                >
                                    Add Your First Product
                                </button>
                            </div>
                        </Show>
                    </div>
                </Show>
            </div>
        </div>
    );
};

export default AdminProducts;