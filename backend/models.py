from pydantic import BaseModel, Field, EmailStr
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
    id: Optional[int] = None  # Auto-generate if not provided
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

# User Models
class UserBase(BaseModel):
    email: EmailStr
    name: str
    phone: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: str
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    isActive: bool = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
