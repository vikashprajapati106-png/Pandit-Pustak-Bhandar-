# API Contracts & Backend Implementation Plan

## 1. Database Models (MongoDB)

### Product Model
```python
{
    id: int (auto-increment),
    title: str,
    author/brand: str,
    price: float,
    originalPrice: float,
    discount: int,
    rating: float,
    reviewCount: int,
    image: str (URL),
    category: str (Books/Stationery),
    subcategory: str,
    description: str,
    inStock: bool,
    bestseller: bool,
    type: str (book/stationery)
}
```

### Cart Model
```python
{
    userId: str (session-based for now),
    items: [
        {
            productId: int,
            quantity: int,
            addedAt: datetime
        }
    ],
    updatedAt: datetime
}
```

### Order Model (Future)
```python
{
    orderId: str,
    userId: str,
    items: [],
    totalAmount: float,
    status: str,
    createdAt: datetime
}
```

## 2. API Endpoints

### Products
- `GET /api/products` - Get all products (with filters: category, subcategory, search)
- `GET /api/products/{id}` - Get single product by ID
- `GET /api/categories` - Get all categories

### Cart
- `GET /api/cart/{userId}` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/{itemId}` - Update quantity
- `DELETE /api/cart/{itemId}` - Remove item from cart

## 3. Mock Data Migration

Current mock data in `/app/frontend/src/mockData.js`:
- 18 products (6 books + 12 stationery)
- 8 categories
- 3 banners

**Action:** Seed this data into MongoDB

## 4. Frontend Integration

Files to update:
- `/app/frontend/src/pages/HomePage.jsx` - Replace mock products with API call
- `/app/frontend/src/pages/ProductDetailPage.jsx` - Fetch product from API
- `/app/frontend/src/pages/CartPage.jsx` - Connect to cart API

## 5. Implementation Steps

1. ✅ Create MongoDB models
2. ✅ Seed initial product data
3. ✅ Create product endpoints
4. ✅ Create cart endpoints
5. ✅ Update frontend to use APIs
6. ✅ Test all flows
