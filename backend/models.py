from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

# Product Models
class Product(BaseModel):
    id: int
    title: str
    author: Optional[str] = None
    brand: Optional[str] = None
    price: float
    originalPrice: float
    discount: int
    rating: float
    reviewCount: int
    image: str
    category: str
    subcategory: str
    description: str
    inStock: bool = True
    bestseller: bool = False
    type: str  # book or stationery

class ProductCreate(BaseModel):
    title: str
    author: Optional[str] = None
    brand: Optional[str] = None
    price: float
    originalPrice: float
    discount: int
    rating: float
    reviewCount: int
    image: str
    category: str
    subcategory: str
    description: str
    inStock: bool = True
    bestseller: bool = False
    type: str

# Cart Models
class CartItem(BaseModel):
    productId: int
    quantity: int
    addedAt: datetime = Field(default_factory=datetime.utcnow)

class Cart(BaseModel):
    userId: str
    items: List[CartItem] = []
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

class AddToCartRequest(BaseModel):
    userId: str
    productId: int
    quantity: int = 1

class UpdateCartRequest(BaseModel):
    quantity: int

# Category Model
class Category(BaseModel):
    id: int
    name: str
    icon: str
