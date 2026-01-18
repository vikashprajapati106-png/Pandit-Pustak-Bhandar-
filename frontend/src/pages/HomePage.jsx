import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import CategoryNav from '../components/CategoryNav';
import BannerCarousel from '../components/BannerCarousel';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { getProducts, getCategories, addToCart as addToCartAPI } from '../services/api';
import { toast } from '../hooks/use-toast';

const HomePage = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const filters = {};
        if (selectedCategory) {
          filters.category = selectedCategory;
          // Also check subcategory for more specific filtering
          filters.subcategory = selectedCategory;
        }
        const data = await getProducts(filters);
        setProducts(data);
      } catch (error) {
        console.error('Error loading products:', error);
        toast({
          title: "Error",
          description: "Failed to load products. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory]);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };

    fetchCategories();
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
        description: "Failed to add to cart. Please try again.",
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

  const filteredProducts = selectedCategory
    ? products.filter(p => p.category === selectedCategory || p.subcategory === selectedCategory)
    : products;

  return (
    <div className="min-h-screen bg-[#F1F3F6]">
      <Header cartCount={cartCount} />
      <CategoryNav
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
        categories={categories}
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
            {loading ? 'Loading...' : `${filteredProducts.length} products available`}
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg">Loading products...</p>
          </div>
        )}

        {/* Product Grid */}
        {!loading && (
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
        )}

        {/* No Results */}
        {!loading && filteredProducts.length === 0 && (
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
