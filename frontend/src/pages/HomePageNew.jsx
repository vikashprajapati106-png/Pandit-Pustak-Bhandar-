import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Menu, Phone, Truck, CreditCard, BookOpen, Package } from 'lucide-react';
import Header from '../components/Header';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { getProducts, addToCart as addToCartAPI } from '../services/api';
import { toast } from '../hooks/use-toast';

const HomePageNew = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleAddToCart = async (product) => {
    try {
      await addToCartAPI(product.id, 1);
      setCartCount(prev => prev + 1);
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

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar with Phone */}
      <div className="bg-[#2D5016] text-white py-2">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Phone className="w-4 h-4" />
            <span className="text-sm font-semibold">9608663140</span>
          </div>
          <span className="text-sm">हिंदी</span>
        </div>
      </div>

      {/* Header - Green Theme */}
      <header className="bg-[#3D6B1F] shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          {/* Logo & Cart */}
          <div className="flex items-center justify-between mb-4">
            <div onClick={() => navigate('/')} className="cursor-pointer">
              <h1 className="text-white text-2xl font-bold">Pandit Pustak Bhandar</h1>
              <p className="text-green-100 text-sm">Your Trusted Book Store</p>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => navigate('/cart')}
                className="text-white relative"
              >
                <ShoppingCart className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </button>
              <button className="text-white">
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch}>
            <div className="relative">
              <input
                type="text"
                placeholder="Search books..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pr-12 rounded-lg text-gray-800 focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#C17817] text-white px-4 py-2 rounded-md hover:bg-[#a66614] transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      </header>

      {/* Welcome Section */}
      <div className="bg-gradient-to-b from-[#3D6B1F] to-[#4A7F24] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Welcome to Pandit Pustak Bhandar
          </h2>
          <p className="text-lg md:text-xl text-green-100 mb-8">
            Your trusted source for quality books at affordable prices
          </p>
          
          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 flex items-center space-x-3">
              <Truck className="w-8 h-8" />
              <div className="text-left">
                <p className="font-semibold">1-2 days (Local Delivery)</p>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 flex items-center space-x-3">
              <CreditCard className="w-8 h-8" />
              <div className="text-left">
                <p className="font-semibold">Cash on Delivery</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Bar */}
      <div className="bg-[#6B3410] text-white py-4">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-center items-center gap-6 md:gap-12">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5" />
            <span className="text-sm">Wide Book Collection</span>
          </div>
          <div className="flex items-center space-x-2">
            <Package className="w-5 h-5" />
            <span className="text-sm">Free Delivery ₹1000+</span>
          </div>
          <div className="flex items-center space-x-2">
            <Phone className="w-5 h-5" />
            <span className="text-sm font-semibold">9608663140</span>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Our Collection</h2>
          <p className="text-gray-600">
            {loading ? 'Loading...' : `${products.length} books available`}
          </p>
        </div>

        {loading && (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg">Loading products...</p>
          </div>
        )}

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
      </main>

      <Footer />
    </div>
  );
};

export default HomePageNew;
