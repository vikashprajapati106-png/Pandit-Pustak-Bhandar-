import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Package } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { getProducts, addToCart as addToCartAPI } from '../services/api';
import { toast } from '../hooks/use-toast';

const StationeryPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        // Filter for stationery items
        const stationeryItems = data.filter(p => p.type === 'stationery');
        setProducts(stationeryItems);
      } catch (error) {
        console.error('Error loading stationery:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleAddToCart = async (product) => {
    try {
      await addToCartAPI(product.id, 1);
      toast({
        title: "कार्ट में जोड़ा गया!",
        description: `${product.title} आपके कार्ट में जोड़ दिया गया है।`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add to cart.",
        variant: "destructive"
      });
    }
  };

  const handleAddToWishlist = (product) => {
    toast({
      title: "Wishlist में जोड़ा गया!",
      description: `${product.title} आपकी wishlist में जोड़ दिया गया है।`,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#3D6B1F] shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/')}
              className="text-white hover:bg-green-700 p-2 rounded transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-3">
              <Package className="w-8 h-8 text-white" />
              <div>
                <h1 className="text-white text-2xl font-bold">Stationery Items</h1>
                <p className="text-green-100 text-sm">Pens, Notebooks & More</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Info */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            All Stationery Items
          </h2>
          <p className="text-gray-600 mt-1">
            {loading ? 'Loading...' : `${products.length} items available`}
          </p>
        </div>

        {/* Subcategories Filter */}
        <div className="mb-8 bg-white rounded-lg shadow-md p-4">
          <h3 className="font-semibold text-gray-800 mb-3">Filter by Type</h3>
          <div className="flex flex-wrap gap-2">
            {['All', 'Writing Instruments', 'Notebooks & Diaries', 'Geometry & Art', 'Office Supplies', 'Combo Packs'].map((cat) => (
              <button
                key={cat}
                className="px-4 py-2 bg-green-50 hover:bg-[#3D6B1F] hover:text-white text-gray-700 rounded-full text-sm font-medium transition-colors"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-[#3D6B1F]"></div>
            <p className="text-gray-600 mt-4">Loading stationery...</p>
          </div>
        )}

        {/* Products Grid */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                onAddToWishlist={handleAddToWishlist}
              />
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && products.length === 0 && (
          <div className="text-center py-16 bg-white rounded-lg shadow-md">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No stationery items found
            </h3>
            <button
              onClick={() => navigate('/')}
              className="mt-4 bg-[#3D6B1F] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#2D5016] transition-colors"
            >
              Back to Home
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default StationeryPage;
