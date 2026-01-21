import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, BookOpen, Package } from 'lucide-react';
import axios from 'axios';
import { toast } from '../hooks/use-toast';

const AdminPage = () => {
  const navigate = useNavigate();
  const API_BASE_URL = process.env.REACT_APP_BACKEND_URL + '/api';

  const [productType, setProductType] = useState('book');
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    brand: '',
    price: '',
    originalPrice: '',
    rating: '4.5',
    reviewCount: '100',
    image: '',
    category: 'Books',
    subcategory: 'Fiction',
    description: '',
    inStock: true,
    bestseller: false
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleProductTypeChange = (type) => {
    setProductType(type);
    setFormData({
      ...formData,
      category: type === 'book' ? 'Books' : 'Stationery',
      subcategory: type === 'book' ? 'Fiction' : 'Writing Instruments'
    });
  };

  const calculateDiscount = () => {
    const price = parseFloat(formData.price);
    const originalPrice = parseFloat(formData.originalPrice);
    if (price && originalPrice && originalPrice > price) {
      return Math.round(((originalPrice - price) / originalPrice) * 100);
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const productData = {
        title: formData.title,
        ...(productType === 'book' ? { author: formData.author } : { brand: formData.brand }),
        price: parseFloat(formData.price),
        originalPrice: parseFloat(formData.originalPrice),
        discount: calculateDiscount(),
        rating: parseFloat(formData.rating),
        reviewCount: parseInt(formData.reviewCount),
        image: formData.image || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73',
        category: formData.category,
        subcategory: formData.subcategory,
        description: formData.description,
        inStock: formData.inStock,
        bestseller: formData.bestseller,
        type: productType
      };

      const response = await axios.post(`${API_BASE_URL}/products`, productData);

      toast({
        title: "✅ Product Added Successfully!",
        description: `${formData.title} has been added to your store.`
      });

      // Reset form
      setFormData({
        title: '',
        author: '',
        brand: '',
        price: '',
        originalPrice: '',
        rating: '4.5',
        reviewCount: '100',
        image: '',
        category: productType === 'book' ? 'Books' : 'Stationery',
        subcategory: productType === 'book' ? 'Fiction' : 'Writing Instruments',
        description: '',
        inStock: true,
        bestseller: false
      });

    } catch (error) {
      console.error('Error adding product:', error);
      toast({
        title: "❌ Error",
        description: error.response?.data?.detail || "Failed to add product",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F3F6]">
      {/* Header */}
      <header className="bg-[#1F74BA] shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="text-white hover:bg-blue-700 p-2 rounded transition-colors"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div className="text-white">
                <h1 className="text-2xl font-bold">Admin Panel</h1>
                <p className="text-sm text-blue-100">Pandit Pustak Bhandar BKP</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/')}
              className="bg-white text-[#1F74BA] px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              View Store
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex items-center space-x-3 mb-6">
            <Plus className="w-8 h-8 text-[#1F74BA]" />
            <h2 className="text-3xl font-bold text-gray-900">Add New Product</h2>
          </div>

          {/* Product Type Selection */}
          <div className="flex space-x-4 mb-8">
            <button
              type="button"
              onClick={() => handleProductTypeChange('book')}
              className={`flex-1 flex items-center justify-center space-x-2 py-4 px-6 rounded-lg font-semibold transition-all ${
                productType === 'book'
                  ? 'bg-[#1F74BA] text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              <span>Book</span>
            </button>
            <button
              type="button"
              onClick={() => handleProductTypeChange('stationery')}
              className={`flex-1 flex items-center justify-center space-x-2 py-4 px-6 rounded-lg font-semibold transition-all ${
                productType === 'stationery'
                  ? 'bg-[#1F74BA] text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Package className="w-5 h-5" />
              <span>Stationery</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Product Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                placeholder="e.g., The Great Gatsby or Premium Notebook Set"
              />
            </div>

            {/* Author or Brand */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {productType === 'book' ? 'Author Name *' : 'Brand Name *'}
              </label>
              <input
                type="text"
                name={productType === 'book' ? 'author' : 'brand'}
                value={productType === 'book' ? formData.author : formData.brand}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                placeholder={productType === 'book' ? 'e.g., F. Scott Fitzgerald' : 'e.g., Classmate'}
              />
            </div>

            {/* Price & Original Price */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                  placeholder="299"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Original Price (₹) *
                </label>
                <input
                  type="number"
                  name="originalPrice"
                  value={formData.originalPrice}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                  placeholder="499"
                />
              </div>
            </div>

            {/* Discount Display */}
            {formData.price && formData.originalPrice && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-semibold">
                  Discount: {calculateDiscount()}% OFF
                </p>
              </div>
            )}

            {/* Category & Subcategory */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                >
                  <option value="Books">Books</option>
                  <option value="Stationery">Stationery</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Subcategory *
                </label>
                <select
                  name="subcategory"
                  value={formData.subcategory}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                >
                  {productType === 'book' ? (
                    <>
                      <option value="Fiction">Fiction</option>
                      <option value="Non-Fiction">Non-Fiction</option>
                      <option value="Business & Finance">Business & Finance</option>
                      <option value="Self Help">Self Help</option>
                      <option value="Children's Books">Children's Books</option>
                    </>
                  ) : (
                    <>
                      <option value="Writing Instruments">Writing Instruments</option>
                      <option value="Notebooks & Diaries">Notebooks & Diaries</option>
                      <option value="Geometry & Art">Geometry & Art</option>
                      <option value="Office Supplies">Office Supplies</option>
                      <option value="Combo Packs">Combo Packs</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Rating & Review Count */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Rating (1-5)
                </label>
                <input
                  type="number"
                  name="rating"
                  value={formData.rating}
                  onChange={handleChange}
                  min="1"
                  max="5"
                  step="0.1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Number of Reviews
                </label>
                <input
                  type="number"
                  name="reviewCount"
                  value={formData.reviewCount}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                />
              </div>
            </div>

            {/* Image URL */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Image URL (Optional)
              </label>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                placeholder="https://example.com/image.jpg"
              />
              <p className="text-xs text-gray-500 mt-1">
                Leave blank for default image. Use Unsplash or other image URLs.
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F74BA]"
                placeholder="Brief description of the product..."
              />
            </div>

            {/* Checkboxes */}
            <div className="flex space-x-6">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="inStock"
                  checked={formData.inStock}
                  onChange={handleChange}
                  className="w-5 h-5 text-[#1F74BA] border-gray-300 rounded focus:ring-[#1F74BA]"
                />
                <span className="text-sm font-medium text-gray-700">In Stock</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="bestseller"
                  checked={formData.bestseller}
                  onChange={handleChange}
                  className="w-5 h-5 text-[#1F74BA] border-gray-300 rounded focus:ring-[#1F74BA]"
                />
                <span className="text-sm font-medium text-gray-700">Bestseller</span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1F74BA] hover:bg-blue-700 text-white font-bold py-4 rounded-lg transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <span>Adding Product...</span>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    <span>Add Product to Store</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
