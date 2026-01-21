from fastapi import FastAPI, APIRouter, HTTPException, Query, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List, Optional
from models import (
    Product, ProductCreate, Cart, AddToCartRequest, UpdateCartRequest, 
    Category, UserCreate, UserLogin, User, Token
)
from seed_data import products_seed, categories_seed
from datetime import datetime
from auth import get_password_hash, verify_password, create_access_token, verify_token
import uuid


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Security
security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """Get current authenticated user from JWT token"""
    token = credentials.credentials
    payload = verify_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    email = payload.get("sub")
    if email is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.users.find_one({"email": email})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user


# Authentication Endpoints
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    """Register a new user"""
    try:
        # Check if user already exists
        existing_user = await db.users.find_one({"email": user_data.email})
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Create new user
        user_dict = user_data.dict()
        user_dict["password"] = get_password_hash(user_data.password)
        user_dict["id"] = str(uuid.uuid4())
        user_dict["createdAt"] = datetime.utcnow()
        user_dict["isActive"] = True
        
        await db.users.insert_one(user_dict)
        
        # Create access token
        access_token = create_access_token(data={"sub": user_data.email})
        
        return {"access_token": access_token, "token_type": "bearer"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error during registration: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    """Login user and return JWT token"""
    try:
        # Find user
        user = await db.users.find_one({"email": user_data.email})
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )
        
        # Verify password
        if not verify_password(user_data.password, user["password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )
        
        # Create access token
        access_token = create_access_token(data={"sub": user["email"]})
        
        return {"access_token": access_token, "token_type": "bearer"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error during login: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/auth/me", response_model=User)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    return {
        "id": current_user["id"],
        "email": current_user["email"],
        "name": current_user["name"],
        "phone": current_user.get("phone"),
        "createdAt": current_user["createdAt"],
        "isActive": current_user["isActive"]
    }



# Seed database with initial data
@api_router.post("/seed-data")
async def seed_database():
    """Seed the database with initial products and categories"""
    try:
        # Clear existing data
        await db.products.delete_many({})
        await db.categories.delete_many({})
        
        # Insert products
        await db.products.insert_many(products_seed)
        
        # Insert categories
        await db.categories.insert_many(categories_seed)
        
        return {
            "message": "Database seeded successfully",
            "products": len(products_seed),
            "categories": len(categories_seed)
        }
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Product Endpoints
@api_router.get("/products", response_model=List[Product])
async def get_products(
    category: Optional[str] = Query(None),
    subcategory: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    bestseller: Optional[bool] = Query(None)
):
    """Get all products with optional filters"""
    try:
        query = {}
        
        if category:
            query["category"] = category
        if subcategory:
            query["subcategory"] = subcategory
        if bestseller is not None:
            query["bestseller"] = bestseller
        if search:
            query["$or"] = [
                {"title": {"$regex": search, "$options": "i"}},
                {"description": {"$regex": search, "$options": "i"}},
                {"author": {"$regex": search, "$options": "i"}},
                {"brand": {"$regex": search, "$options": "i"}}
            ]
        
        # Fetch products with projection (exclude MongoDB's _id)
        products = await db.products.find(query, {"_id": 0}).to_list(1000)
        return products
    except Exception as e:
        logger.error(f"Error fetching products: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: int):
    """Get a single product by ID"""
    try:
        product = await db.products.find_one({"id": product_id})
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        return product
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching product: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/products", response_model=Product)
async def create_product(product: ProductCreate):
    """Create a new product"""
    try:
        # Check if product ID already exists
        existing = await db.products.find_one({"id": product.id}) if hasattr(product, 'id') else None
        if existing:
            raise HTTPException(status_code=400, detail="Product ID already exists")
        
        # Generate new ID if not provided
        if not hasattr(product, 'id') or not product.id:
            # Get the highest ID and increment
            highest = await db.products.find_one(sort=[("id", -1)])
            new_id = (highest["id"] + 1) if highest else 1
            product_dict = product.dict()
            product_dict["id"] = new_id
        else:
            product_dict = product.dict()
        
        # Insert product
        await db.products.insert_one(product_dict)
        
        return product_dict
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating product: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    """Get all categories"""
    try:
        categories = await db.categories.find().to_list(100)
        return categories
    except Exception as e:
        logger.error(f"Error fetching categories: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Cart Endpoints
@api_router.get("/cart/{user_id}")
async def get_cart(user_id: str):
    """Get user's cart with product details"""
    try:
        cart = await db.carts.find_one({"userId": user_id})
        if not cart:
            return {"userId": user_id, "items": [], "total": 0}
        
        # Batch fetch all products at once (Fix N+1 query problem)
        product_ids = [item["productId"] for item in cart.get("items", [])]
        
        if not product_ids:
            return {"userId": user_id, "items": [], "total": 0}
        
        # Fetch all products in one query with projection
        products = await db.products.find(
            {"id": {"$in": product_ids}},
            {"_id": 0}  # Exclude MongoDB's _id field
        ).to_list(None)
        
        # Create a dictionary for O(1) lookup
        products_dict = {p["id"]: p for p in products}
        
        # Build cart items with product details
        cart_items = []
        total = 0
        
        for item in cart.get("items", []):
            product = products_dict.get(item["productId"])
            if product:
                cart_items.append({
                    "product": product,
                    "quantity": item["quantity"],
                    "addedAt": item.get("addedAt")
                })
                total += product["price"] * item["quantity"]
        
        return {
            "userId": user_id,
            "items": cart_items,
            "total": total,
            "updatedAt": cart.get("updatedAt")
        }
    except Exception as e:
        logger.error(f"Error fetching cart: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/cart")
async def add_to_cart(request: AddToCartRequest):
    """Add item to cart"""
    try:
        # Check if product exists
        product = await db.products.find_one({"id": request.productId})
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Find or create cart
        cart = await db.carts.find_one({"userId": request.userId})
        
        if cart:
            # Check if product already in cart
            item_exists = False
            for item in cart["items"]:
                if item["productId"] == request.productId:
                    item["quantity"] += request.quantity
                    item_exists = True
                    break
            
            if not item_exists:
                cart["items"].append({
                    "productId": request.productId,
                    "quantity": request.quantity,
                    "addedAt": datetime.utcnow()
                })
            
            cart["updatedAt"] = datetime.utcnow()
            await db.carts.update_one(
                {"userId": request.userId},
                {"$set": cart}
            )
        else:
            # Create new cart
            new_cart = {
                "userId": request.userId,
                "items": [{
                    "productId": request.productId,
                    "quantity": request.quantity,
                    "addedAt": datetime.utcnow()
                }],
                "updatedAt": datetime.utcnow()
            }
            await db.carts.insert_one(new_cart)
        
        return {"message": "Item added to cart successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error adding to cart: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.put("/cart/{user_id}/{product_id}")
async def update_cart_item(user_id: str, product_id: int, request: UpdateCartRequest):
    """Update cart item quantity"""
    try:
        cart = await db.carts.find_one({"userId": user_id})
        if not cart:
            raise HTTPException(status_code=404, detail="Cart not found")
        
        item_found = False
        for item in cart["items"]:
            if item["productId"] == product_id:
                if request.quantity <= 0:
                    cart["items"].remove(item)
                else:
                    item["quantity"] = request.quantity
                item_found = True
                break
        
        if not item_found:
            raise HTTPException(status_code=404, detail="Item not found in cart")
        
        cart["updatedAt"] = datetime.utcnow()
        await db.carts.update_one(
            {"userId": user_id},
            {"$set": cart}
        )
        
        return {"message": "Cart updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating cart: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.delete("/cart/{user_id}/{product_id}")
async def remove_from_cart(user_id: str, product_id: int):
    """Remove item from cart"""
    try:
        cart = await db.carts.find_one({"userId": user_id})
        if not cart:
            raise HTTPException(status_code=404, detail="Cart not found")
        
        cart["items"] = [item for item in cart["items"] if item["productId"] != product_id]
        cart["updatedAt"] = datetime.utcnow()
        
        await db.carts.update_one(
            {"userId": user_id},
            {"$set": cart}
        )
        
        return {"message": "Item removed from cart successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error removing from cart: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Keep the hello world endpoint
@api_router.get("/")
async def root():
    return {"message": "Pandit Pustak Bhandar BKP API - Books & Stationery"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()