import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { getProducts, addToCart as addToCartAPI } from '../services/api';
import { toast } from '../hooks/use-toast';

const OffersPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        // Filter for products with high discount (30% or more)
        const offerProducts = data.filter(p => p.discount >= 30);
        setProducts(offerProducts);
      } catch (error) {
        console.error('Error loading offers:', error);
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
      <header className="bg-gradient-to-r from-red-600 to-orange-600 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/')}
              className="text-white hover:bg-red-700 p-2 rounded transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-3">
              <span className="text-4xl">🔥</span>
              <div>
                <h1 className="text-white text-2xl font-bold">Special Offers</h1>
                <p className="text-orange-100 text-sm">Best Deals & Discounts (30% or More)</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Promo Banner */}
      <div className="bg-gradient-to-r from-yellow-400 to-orange-400 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            🎉 Limited Time Offers! 🎉
          </h2>
          <p className="text-gray-800 font-semibold">
            Save up to 50% on selected products • Free Delivery on ₹1000+
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Info */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            All Special Offers
          </h2>
          <p className="text-gray-600 mt-1">
            {loading ? 'Loading...' : `${products.length} products with amazing discounts`}
          </p>
        </div>

        {/* Discount Filter */}
        <div className="mb-8 bg-white rounded-lg shadow-md p-4">
          <h3 className="font-semibold text-gray-800 mb-3">Filter by Discount</h3>
          <div className="flex flex-wrap gap-2">
            {['All Offers', '30% or More', '40% or More', '50% or More'].map((filter) => (
              <button
                key={filter}
                className="px-4 py-2 bg-orange-50 hover:bg-red-600 hover:text-white text-gray-700 rounded-full text-sm font-medium transition-colors"
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-red-600"></div>
            <p className="text-gray-600 mt-4">Loading offers...</p>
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
            <span className="text-6xl mb-4 block">🔥</span>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No offers available right now
            </h3>
            <p className="text-gray-600 mb-6">Check back soon for amazing deals!</p>
            <button
              onClick={() => navigate('/')}
              className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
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

export default OffersPage;
