import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Menu, Phone, Truck, CreditCard, BookOpen, Package, X, HelpCircle, Info, MapPin } from 'lucide-react';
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
  const [menuOpen, setMenuOpen] = useState(false);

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
              <button 
                onClick={() => setMenuOpen(true)}
                className="text-white"
              >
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

      {/* Side Menu - Account & Help Section */}
      {menuOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setMenuOpen(false)}
          />
          
          {/* Slide-in Menu */}
          <div className="fixed right-0 top-0 bottom-0 w-80 bg-white z-50 shadow-2xl overflow-y-auto">
            {/* Menu Header */}
            <div className="bg-[#3D6B1F] text-white p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Menu</h2>
              <button onClick={() => setMenuOpen(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Menu Content */}
            <div className="p-4">
              {/* Account Section */}
              <div className="mb-6">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="bg-green-100 p-2 rounded-full">
                    <BookOpen className="w-5 h-5 text-green-700" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-800">Account</h3>
                </div>
                <button 
                  onClick={() => {
                    navigate('/login');
                    setMenuOpen(false);
                  }}
                  className="w-full bg-[#3D6B1F] text-white py-3 rounded-lg font-semibold hover:bg-[#2D5016] transition-colors"
                >
                  Login / Sign Up
                </button>
              </div>

              {/* Categories Section */}
              <div className="border-t border-gray-200 pt-4 mb-4">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="bg-blue-100 p-2 rounded-full">
                    <BookOpen className="w-5 h-5 text-blue-700" />
                  </div>
                  <h3 className="font-bold text-gray-800">Categories</h3>
                </div>
                
                <div className="space-y-2">
                  <button 
                    onClick={() => {
                      navigate('/');
                      setMenuOpen(false);
                      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors flex items-center space-x-3"
                  >
                    <span className="text-2xl">📚</span>
                    <div>
                      <p className="font-semibold text-gray-800">All Books</p>
                      <p className="text-xs text-gray-600">View all available books</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      navigate('/');
                      setMenuOpen(false);
                      setTimeout(() => {
                        const element = document.querySelector('h2:has-text("School Books")');
                        element?.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors flex items-center space-x-3"
                  >
                    <span className="text-2xl">📖</span>
                    <div>
                      <p className="font-semibold text-gray-800">School Books</p>
                      <p className="text-xs text-gray-600">NCERT & Educational books</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      navigate('/');
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors flex items-center space-x-3"
                  >
                    <span className="text-2xl">🎯</span>
                    <div>
                      <p className="font-semibold text-gray-800">SSC / Banking</p>
                      <p className="text-xs text-gray-600">Competitive exam books</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      navigate('/');
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-green-50 rounded-lg transition-colors flex items-center space-x-3"
                  >
                    <span className="text-2xl">✏️</span>
                    <div>
                      <p className="font-semibold text-gray-800">Stationery</p>
                      <p className="text-xs text-gray-600">Pens, Notebooks & More</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      navigate('/');
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-orange-50 rounded-lg transition-colors flex items-center space-x-3"
                  >
                    <span className="text-2xl">🔥</span>
                    <div>
                      <p className="font-semibold text-gray-800">Special Offers</p>
                      <p className="text-xs text-gray-600">Best deals & discounts</p>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      navigate('/');
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-purple-50 rounded-lg transition-colors flex items-center space-x-3"
                  >
                    <span className="text-2xl">⭐</span>
                    <div>
                      <p className="font-semibold text-gray-800">Bestsellers</p>
                      <p className="text-xs text-gray-600">Top rated products</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Basic Information */}
              <div className="border-t border-gray-200 pt-4 mb-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Info className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-gray-800">Basic Information</h3>
                </div>
                
                <div className="space-y-3">
                  {/* Wide Book Collection */}
                  <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <BookOpen className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-800">Wide Book Collection</p>
                      <p className="text-sm text-gray-600">Educational & Competitive Exam Books</p>
                    </div>
                  </div>

                  {/* Free Delivery */}
                  <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Truck className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-800">Free Delivery</p>
                      <p className="text-sm text-gray-600">On orders above ₹1000</p>
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Phone className="w-5 h-5 text-orange-600 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-800">Contact Us</p>
                      <a href="tel:9608663140" className="text-lg font-bold text-blue-600">
                        9608663140
                      </a>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <MapPin className="w-5 h-5 text-red-600 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-800">Location</p>
                      <p className="text-sm text-gray-600">BKP, Bihar</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Help Section */}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center space-x-2 mb-3">
                  <HelpCircle className="w-5 h-5 text-purple-600" />
                  <h3 className="font-bold text-gray-800">Help & Support</h3>
                </div>

                <div className="space-y-2">
                  <button className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <p className="font-medium text-gray-700">📦 Order Tracking</p>
                  </button>
                  <button className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <p className="font-medium text-gray-700">🔄 Return Policy</p>
                  </button>
                  <button className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <p className="font-medium text-gray-700">💳 Payment Methods</p>
                  </button>
                  <button className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <p className="font-medium text-gray-700">📞 Customer Support</p>
                  </button>
                  <button className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <p className="font-medium text-gray-700">❓ FAQs</p>
                  </button>
                </div>
              </div>

              {/* Admin Link (Hidden by default) */}
              <div className="border-t border-gray-200 pt-4 mt-4">
                <button 
                  onClick={() => {
                    navigate('/admin');
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <p className="font-medium text-gray-700">⚙️ Admin Panel</p>
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Info Bar - REMOVED (now in menu) */}

      {/* Horizontal Scrolling Categories - Swipeable */}
      <div className="bg-white border-b border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-lg font-bold text-gray-800 mb-3">Shop by Category</h3>
          <div className="flex overflow-x-auto gap-4 pb-2 scrollbar-hide">
            {/* Books Category Card */}
            <div 
              className="min-w-[280px] bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 cursor-pointer hover:scale-105 transition-transform shadow-lg flex-shrink-0"
              onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}
            >
              <div className="flex items-center justify-between">
                <div className="text-white">
                  <BookOpen className="w-12 h-12 mb-2" />
                  <h4 className="text-2xl font-bold mb-1">Books</h4>
                  <p className="text-blue-100 text-sm">Educational & Competitive</p>
                  <button className="mt-3 bg-white text-blue-600 px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-blue-50 transition-colors">
                    Shop Now →
                  </button>
                </div>
                <div className="text-white/20 text-6xl font-bold">📚</div>
              </div>
            </div>

            {/* Stationery Category Card */}
            <div 
              className="min-w-[280px] bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 cursor-pointer hover:scale-105 transition-transform shadow-lg flex-shrink-0"
              onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}
            >
              <div className="flex items-center justify-between">
                <div className="text-white">
                  <Package className="w-12 h-12 mb-2" />
                  <h4 className="text-2xl font-bold mb-1">Stationery</h4>
                  <p className="text-green-100 text-sm">Pens, Notebooks & More</p>
                  <button className="mt-3 bg-white text-green-600 px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-green-50 transition-colors">
                    Shop Now →
                  </button>
                </div>
                <div className="text-white/20 text-6xl font-bold">✏️</div>
              </div>
            </div>

            {/* SSC/Competitive Category Card */}
            <div 
              className="min-w-[280px] bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 cursor-pointer hover:scale-105 transition-transform shadow-lg flex-shrink-0"
              onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}
            >
              <div className="flex items-center justify-between">
                <div className="text-white">
                  <BookOpen className="w-12 h-12 mb-2" />
                  <h4 className="text-2xl font-bold mb-1">SSC/Banking</h4>
                  <p className="text-purple-100 text-sm">Competitive Exam Books</p>
                  <button className="mt-3 bg-white text-purple-600 px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-purple-50 transition-colors">
                    Shop Now →
                  </button>
                </div>
                <div className="text-white/20 text-6xl font-bold">🎯</div>
              </div>
            </div>

            {/* NCERT Category Card */}
            <div 
              className="min-w-[280px] bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 cursor-pointer hover:scale-105 transition-transform shadow-lg flex-shrink-0"
              onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}
            >
              <div className="flex items-center justify-between">
                <div className="text-white">
                  <BookOpen className="w-12 h-12 mb-2" />
                  <h4 className="text-2xl font-bold mb-1">NCERT</h4>
                  <p className="text-orange-100 text-sm">School Textbooks</p>
                  <button className="mt-3 bg-white text-orange-600 px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-orange-50 transition-colors">
                    Shop Now →
                  </button>
                </div>
                <div className="text-white/20 text-6xl font-bold">📖</div>
              </div>
            </div>

            {/* Bestsellers Category Card */}
            <div 
              className="min-w-[280px] bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 cursor-pointer hover:scale-105 transition-transform shadow-lg flex-shrink-0"
              onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}
            >
              <div className="flex items-center justify-between">
                <div className="text-white">
                  <BookOpen className="w-12 h-12 mb-2" />
                  <h4 className="text-2xl font-bold mb-1">Bestsellers</h4>
                  <p className="text-red-100 text-sm">Top Selling Books</p>
                  <button className="mt-3 bg-white text-red-600 px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-red-50 transition-colors">
                    Shop Now →
                  </button>
                </div>
                <div className="text-white/20 text-6xl font-bold">🔥</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add custom CSS for hiding scrollbar */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Products Section */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* School Books Section - Sliding */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
              <BookOpen className="w-6 h-6 text-blue-600" />
              <span>School Books</span>
            </h2>
            <button 
              onClick={() => navigate('/school-books')}
              className="text-[#3D6B1F] font-semibold hover:underline"
            >
              View All →
            </button>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
            {products
              .filter(p => p.type === 'book' && (p.subcategory === 'Educational' || p.category === 'Books'))
              .slice(0, 8)
              .map((product) => (
                <div key={product.id} className="min-w-[200px] flex-shrink-0">
                  <div 
                    onClick={() => navigate(`/product/${product.id}`)}
                    className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden group"
                  >
                    <div className="relative">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {product.discount > 0 && (
                        <span className="absolute top-2 right-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
                          {product.discount}% OFF
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-sm text-gray-800 line-clamp-2 mb-1">
                        {product.title}
                      </h3>
                      <p className="text-xs text-gray-600 mb-2">{product.author || product.brand}</p>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg font-bold text-gray-900">₹{product.price}</span>
                        {product.originalPrice > product.price && (
                          <span className="text-xs text-gray-500 line-through">₹{product.originalPrice}</span>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(product);
                        }}
                        className="w-full bg-[#3D6B1F] hover:bg-[#2D5016] text-white text-sm font-semibold py-2 rounded transition-colors"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* Stationery Section - Sliding */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
              <Package className="w-6 h-6 text-green-600" />
              <span>Stationery Items</span>
            </h2>
            <button 
              onClick={() => navigate('/stationery')}
              className="text-[#3D6B1F] font-semibold hover:underline"
            >
              View All →
            </button>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
            {products
              .filter(p => p.type === 'stationery')
              .slice(0, 8)
              .map((product) => (
                <div key={product.id} className="min-w-[200px] flex-shrink-0">
                  <div 
                    onClick={() => navigate(`/product/${product.id}`)}
                    className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden group"
                  >
                    <div className="relative">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {product.discount > 0 && (
                        <span className="absolute top-2 right-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
                          {product.discount}% OFF
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-sm text-gray-800 line-clamp-2 mb-1">
                        {product.title}
                      </h3>
                      <p className="text-xs text-gray-600 mb-2">{product.brand}</p>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg font-bold text-gray-900">₹{product.price}</span>
                        {product.originalPrice > product.price && (
                          <span className="text-xs text-gray-500 line-through">₹{product.originalPrice}</span>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(product);
                        }}
                        className="w-full bg-[#3D6B1F] hover:bg-[#2D5016] text-white text-sm font-semibold py-2 rounded transition-colors"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* Offers Section - Sliding */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
              <span className="text-2xl">🔥</span>
              <span>Special Offers</span>
            </h2>
            <button className="text-[#3D6B1F] font-semibold hover:underline">
              View All →
            </button>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
            {products
              .filter(p => p.discount >= 30)
              .slice(0, 8)
              .map((product) => (
                <div key={product.id} className="min-w-[200px] flex-shrink-0">
                  <div 
                    onClick={() => navigate(`/product/${product.id}`)}
                    className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden group border-2 border-orange-400"
                  >
                    <div className="relative">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                        OFFER
                      </div>
                      <span className="absolute top-2 right-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
                        {product.discount}% OFF
                      </span>
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-sm text-gray-800 line-clamp-2 mb-1">
                        {product.title}
                      </h3>
                      <p className="text-xs text-gray-600 mb-2">{product.author || product.brand}</p>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg font-bold text-red-600">₹{product.price}</span>
                        <span className="text-xs text-gray-500 line-through">₹{product.originalPrice}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(product);
                        }}
                        className="w-full bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2 rounded transition-colors"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* All Products Grid */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">All Products</h2>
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

        {/* More Information Section */}
        <div className="mt-16 bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">More Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Delivery Info */}
            <div className="flex flex-col items-center text-center p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
              <div className="bg-green-100 p-3 rounded-full mb-3">
                <Truck className="w-8 h-8 text-green-700" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Fast Delivery</h3>
              <p className="text-sm text-gray-600">1-2 days (Local Delivery)</p>
            </div>

            {/* Payment Info */}
            <div className="flex flex-col items-center text-center p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
              <div className="bg-blue-100 p-3 rounded-full mb-3">
                <CreditCard className="w-8 h-8 text-blue-700" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Payment Options</h3>
              <p className="text-sm text-gray-600">Cash on Delivery Available</p>
            </div>

            {/* Book Collection */}
            <div className="flex flex-col items-center text-center p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
              <div className="bg-purple-100 p-3 rounded-full mb-3">
                <BookOpen className="w-8 h-8 text-purple-700" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Wide Collection</h3>
              <p className="text-sm text-gray-600">Educational & Competitive Exam Books</p>
            </div>

            {/* Contact Info */}
            <div className="flex flex-col items-center text-center p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
              <div className="bg-orange-100 p-3 rounded-full mb-3">
                <Phone className="w-8 h-8 text-orange-700" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Contact Us</h3>
              <p className="text-sm text-gray-600 font-semibold">9608663140</p>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">📦 Delivery Information:</h4>
                <ul className="space-y-1 ml-4">
                  <li>• Local delivery within 1-2 days</li>
                  <li>• Free delivery on orders above ₹1000</li>
                  <li>• Secure packaging for all orders</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">💳 Payment Methods:</h4>
                <ul className="space-y-1 ml-4">
                  <li>• Cash on Delivery available</li>
                  <li>• Online payment accepted</li>
                  <li>• 100% secure transactions</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default HomePageNew;
