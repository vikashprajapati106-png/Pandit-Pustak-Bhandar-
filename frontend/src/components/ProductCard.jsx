import React from 'react';
import { Star, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ book, onAddToCart, onAddToWishlist }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden group">
      <div className="relative">
        <img
          src={book.image}
          alt={book.title}
          className="w-full h-72 object-cover cursor-pointer group-hover:scale-105 transition-transform duration-300"
          onClick={() => navigate(`/product/${book.id}`)}
        />
        {book.bestseller && (
          <span className="absolute top-2 left-2 bg-[#F09120] text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
            Bestseller
          </span>
        )}
        {book.discount > 0 && (
          <span className="absolute top-2 right-2 bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
            {book.discount}% OFF
          </span>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToWishlist(book);
          }}
          className="absolute top-12 right-2 bg-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
        >
          <Heart className="w-5 h-5 text-gray-700 hover:text-red-500 transition-colors" />
        </button>
      </div>

      <div className="p-4">
        <h3
          className="font-semibold text-gray-800 text-base mb-1 line-clamp-2 cursor-pointer hover:text-[#1F74BA] transition-colors"
          onClick={() => navigate(`/product/${book.id}`)}
        >
          {book.title}
        </h3>
        <p className="text-sm text-gray-600 mb-2">{book.author}</p>
        <p className="text-xs text-gray-500 mb-3">{book.category}</p>

        {/* Rating */}
        <div className="flex items-center mb-3">
          <div className="flex items-center bg-green-600 text-white text-xs px-2 py-1 rounded">
            <span className="font-semibold">{book.rating}</span>
            <Star className="w-3 h-3 ml-1 fill-current" />
          </div>
          <span className="text-xs text-gray-500 ml-2">({book.reviewCount.toLocaleString()})</span>
        </div>

        {/* Price */}
        <div className="flex items-center mb-4">
          <span className="text-2xl font-bold text-gray-900">₹{book.price}</span>
          {book.originalPrice > book.price && (
            <>
              <span className="text-sm text-gray-500 line-through ml-2">₹{book.originalPrice}</span>
            </>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(book);
          }}
          className="w-full bg-[#F09120] hover:bg-[#e08010] text-white font-semibold py-3 rounded-lg transition-all transform hover:scale-105 shadow-md"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
