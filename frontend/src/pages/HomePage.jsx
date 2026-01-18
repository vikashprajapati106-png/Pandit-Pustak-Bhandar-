import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import CategoryNav from '../components/CategoryNav';
import BannerCarousel from '../components/BannerCarousel';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { products } from '../mockData';
import { toast } from '../hooks/use-toast';

const HomePage = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const filteredProducts = selectedCategory
    ? products.filter((product) => 
        product.category === selectedCategory || product.subcategory === selectedCategory
      )
    : products;

  const handleAddToCart = (product) => {
    setCart([...cart, product]);
    toast({
      title: "कार्ट में जोड़ा गया!",
      description: `${product.title} आपके कार्ट में जोड़ दिया गया है।`,
    });
  };

  const handleAddToWishlist = (product) => {
    if (!wishlist.find((item) => item.id === product.id)) {
      setWishlist([...wishlist, product]);
      toast({
        title: "Wishlist में जोड़ा गया!",
        description: `${product.title} आपकी wishlist में जोड़ दिया गया है।`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F3F6]">
      <Header cartCount={cart.length} />
      <CategoryNav
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
      />

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Banner */}
        <BannerCarousel />

        {/* Category Title */}
        <div className="mt-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {selectedCategory ? selectedCategory : 'All Products'}
          </h2>
          <p className="text-gray-600 mt-1">
            {filteredProducts.length} products available
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
              onAddToWishlist={handleAddToWishlist}
            />
          ))}
        </div>

        {/* No Results */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg">No products found in this category.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default HomePage;
