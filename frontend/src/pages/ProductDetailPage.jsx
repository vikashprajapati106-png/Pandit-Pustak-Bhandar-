import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Heart, ShoppingCart, Share2, Truck, Shield, RotateCcw } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { getProduct, getProducts, addToCart as addToCartAPI } from '../services/api';
import { toast } from '../hooks/use-toast';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        setLoading(true);
        // Fetch main product
        const productData = await getProduct(parseInt(id));
        setProduct(productData);

        // Fetch related products from same category
        const allProducts = await getProducts({ category: productData.category });
        const related = allProducts.filter(p => p.id !== productData.id).slice(0, 6);
        setRelatedProducts(related);
      } catch (error) {
        console.error('Error loading product:', error);
        toast({
          title: "Error",
          description: "Failed to load product details.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProductData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F1F3F6]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-gray-800">Loading...</h2>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F1F3F6]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-gray-800">Product not found</h2>
          <button
            onClick={() => navigate('/')}
            className="mt-4 bg-[#1F74BA] text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Home
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const handleAddToCart = async () => {
    try {
      await addToCartAPI(product.id, quantity);
      toast({
        title: "कार्ट में जोड़ा गया!",
        description: `${quantity} x ${product.title} आपके कार्ट में जोड़ दिया गया है।`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add to cart.",
        variant: "destructive"
      });
    }
  };

  const handleBuyNow = () => {
    toast({
      title: "Checkout की ओर बढ़ रहे हैं",
      description: "Payment page पर भेजा जा रहा है...",
    });
    setTimeout(() => navigate('/cart'), 1000);
  };

  return (
    <div className="min-h-screen bg-[#F1F3F6]">
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left: Image */}
            <div className="flex justify-center items-start">
              <div className="sticky top-24">
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full max-w-md h-auto rounded-lg shadow-xl"
                />
                <div className="flex gap-4 mt-6">
                  <button className="flex-1 flex items-center justify-center gap-2 border border-gray-300 py-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <Heart className="w-5 h-5" />
                    <span>Wishlist</span>
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 border border-gray-300 py-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <Share2 className="w-5 h-5" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Details */}
            <div>
              {product.bestseller && (
                <span className="inline-block bg-[#F09120] text-white text-sm font-bold px-4 py-1 rounded-full mb-4">
                  Bestseller
                </span>
              )}
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.title}</h1>
              <p className="text-lg text-gray-600 mb-4">
                by {product.type === 'book' ? product.author : product.brand}
              </p>

              {/* Rating */}
              <div className="flex items-center mb-6">
                <div className="flex items-center bg-green-600 text-white text-sm px-3 py-1 rounded">
                  <span className="font-semibold">{product.rating}</span>
                  <Star className="w-4 h-4 ml-1 fill-current" />
                </div>
                <span className="text-sm text-gray-600 ml-3">
                  {product.reviewCount.toLocaleString()} ratings & reviews
                </span>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-4xl font-bold text-gray-900">₹{product.price}</span>
                  {product.originalPrice > product.price && (
                    <>
                      <span className="text-xl text-gray-500 line-through">
                        ₹{product.originalPrice}
                      </span>
                      <span className="text-green-600 font-semibold text-lg">
                        {product.discount}% off
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm text-green-600 font-medium">Inclusive of all taxes</p>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 mb-8 py-6 border-y border-gray-200">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#1F74BA]" />
                  <div>
                    <p className="text-xs text-gray-600">Free Delivery</p>
                    <p className="font-semibold text-sm">2-3 Days</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 text-[#1F74BA]" />
                  <div>
                    <p className="text-xs text-gray-600">Easy Returns</p>
                    <p className="font-semibold text-sm">7 Days</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#1F74BA]" />
                  <div>
                    <p className="text-xs text-gray-600">Secure</p>
                    <p className="font-semibold text-sm">100%</p>
                  </div>
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 border border-gray-300 rounded-full hover:bg-gray-100 transition-colors font-bold"
                  >
                    -
                  </button>
                  <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 border border-gray-300 rounded-full hover:bg-gray-100 transition-colors font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 mb-8">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-[#F09120] hover:bg-[#e08010] text-white font-bold py-4 rounded-lg transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex-1 bg-[#FB641B] hover:bg-[#e55a15] text-white font-bold py-4 rounded-lg transition-all transform hover:scale-105 shadow-lg"
                >
                  Buy Now
                </button>
              </div>

              {/* Description */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3">Product Details</h3>
                <div className="space-y-2 text-gray-700">
                  <p><span className="font-semibold">Category:</span> {product.category}</p>
                  <p><span className="font-semibold">Type:</span> {product.subcategory}</p>
                  <p><span className="font-semibold">Description:</span> {product.description}</p>
                  <p><span className="font-semibold">Availability:</span> 
                    <span className={`ml-2 ${product.inStock ? 'text-green-600' : 'text-red-600'}`}>
                      {product.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Similar Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {products
              .filter((p) => p.category === product.category && p.id !== product.id)
              .slice(0, 6)
              .map((relatedProduct) => (
                <div
                  key={relatedProduct.id}
                  onClick={() => navigate(`/product/${relatedProduct.id}`)}
                  className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all cursor-pointer p-3"
                >
                  <img
                    src={relatedProduct.image}
                    alt={relatedProduct.title}
                    className="w-full h-40 object-cover rounded mb-2"
                  />
                  <p className="text-sm font-semibold text-gray-800 line-clamp-2">
                    {relatedProduct.title}
                  </p>
                  <p className="text-lg font-bold text-gray-900 mt-1">₹{relatedProduct.price}</p>
                </div>
              ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetailPage;
