import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import CategoryNav from '../components/CategoryNav';
import BannerCarousel from '../components/BannerCarousel';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { books } from '../mockData';
import { toast } from '../hooks/use-toast';

const HomePage = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const filteredBooks = selectedCategory
    ? books.filter((book) => book.category === selectedCategory)
    : books;

  const handleAddToCart = (book) => {
    setCart([...cart, book]);
    toast({
      title: "Added to Cart!",
      description: `${book.title} has been added to your cart.`,
    });
  };

  const handleAddToWishlist = (book) => {
    if (!wishlist.find((item) => item.id === book.id)) {
      setWishlist([...wishlist, book]);
      toast({
        title: "Added to Wishlist!",
        description: `${book.title} has been added to your wishlist.`,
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
            {selectedCategory ? selectedCategory : 'All Books'}
          </h2>
          <p className="text-gray-600 mt-1">
            {filteredBooks.length} books available
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBooks.map((book) => (
            <ProductCard
              key={book.id}
              book={book}
              onAddToCart={handleAddToCart}
              onAddToWishlist={handleAddToWishlist}
            />
          ))}
        </div>

        {/* No Results */}
        {filteredBooks.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg">No books found in this category.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default HomePage;
