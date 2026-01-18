import React, { useState } from 'react';
import { ShoppingCart, User, Search, Heart, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Header = ({ cartCount = 0 }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="bg-[#1F74BA] sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => navigate('/')}
          >
            <div className="text-white">
              <h1 className="text-xl font-bold tracking-tight">Pandit Pustak Bhandar</h1>
              <p className="text-xs text-blue-100">BKP</p>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for books, authors, publishers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2.5 pr-12 rounded text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300 transition-shadow"
              />
              <button
                type="submit"
                className="absolute right-0 top-0 h-full px-4 bg-white hover:bg-gray-50 transition-colors rounded-r"
              >
                <Search className="w-5 h-5 text-[#1F74BA]" />
              </button>
            </div>
          </form>

          {/* Right Section */}
          <div className="flex items-center space-x-6">
            {/* Login */}
            <button 
              onClick={() => navigate('/login')}
              className="flex items-center space-x-2 text-white hover:bg-blue-700 px-4 py-2 rounded transition-colors"
            >
              <User className="w-5 h-5" />
              <span className="font-medium">Login</span>
            </button>

            {/* Wishlist */}
            <button 
              onClick={() => navigate('/wishlist')}
              className="flex items-center space-x-2 text-white hover:bg-blue-700 px-3 py-2 rounded transition-colors"
            >
              <Heart className="w-5 h-5" />
              <span className="hidden lg:inline">Wishlist</span>
            </button>

            {/* Cart */}
            <button 
              onClick={() => navigate('/cart')}
              className="flex items-center space-x-2 text-white hover:bg-blue-700 px-3 py-2 rounded transition-colors relative"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="hidden lg:inline">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#F09120] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
