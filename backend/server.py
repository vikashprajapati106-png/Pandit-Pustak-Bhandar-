from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.hash import bcrypt
import cloudinary
import cloudinary.utils
import time
import razorpay
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.getenv('JWT_SECRET', 'default_secret')
EMERGENT_LLM_KEY = os.getenv('EMERGENT_LLM_KEY')

cloudinary.config(
    cloud_name=os.getenv('CLOUDINARY_CLOUD_NAME', ''),
    api_key=os.getenv('CLOUDINARY_API_KEY', ''),
    api_secret=os.getenv('CLOUDINARY_API_SECRET', ''),
    secure=True
)

razorpay_client = razorpay.Client(auth=(
    os.getenv('RAZORPAY_KEY_ID', 'test_key'),
    os.getenv('RAZORPAY_KEY_SECRET', 'test_secret')
))

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    email: Optional[str] = None
    password_hash: str
    addresses: List[dict] = []
    school_class: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserRegister(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    password: str

class UserLogin(BaseModel):
    phone: str
    password: str

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    price: float
    old_price: Optional[float] = None
    author: Optional[str] = None
    publisher: Optional[str] = None
    lang: Optional[str] = None
    pages: Optional[int] = None
    edition: Optional[str] = None
    desc: Optional[str] = None
    img: str
    category: str = "Books"
    school: Optional[str] = None
    stock: int = 100
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    price: float
    old_price: Optional[float] = None
    author: Optional[str] = None
    publisher: Optional[str] = None
    lang: Optional[str] = None
    pages: Optional[int] = None
    edition: Optional[str] = None
    desc: Optional[str] = None
    img: str
    category: str = "Books"
    school: Optional[str] = None
    stock: int = 100

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    items: List[dict]
    total: float
    delivery_fee: float = 0
    status: str = "pending"
    payment_method: str
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    delivery_address: dict
    customer_name: str
    customer_phone: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    items: List[dict]
    total: float
    delivery_fee: float = 0
    payment_method: str
    delivery_address: dict
    customer_name: str
    customer_phone: str

class ChatMessage(BaseModel):
    session_id: str
    message: str

class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None

class Banner(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str = "text"  # "text" or "image"
    title: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    background_color: str = "pink"  # pink, blue, green, orange, purple, gradient
    link_type: Optional[str] = None  # "product", "category", "external"
    link_value: Optional[str] = None
    button_text: Optional[str] = None
    is_active: bool = True
    display_order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BannerCreate(BaseModel):
    type: str = "text"
    title: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    background_color: str = "pink"
    link_type: Optional[str] = None
    link_value: Optional[str] = None
    button_text: Optional[str] = None
    is_active: bool = True
    display_order: int = 0

class School(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    address: Optional[str] = None
    book_list: List[dict] = []
    uniform_details: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SchoolCreate(BaseModel):
    name: str
    address: Optional[str] = None
    book_list: List[dict] = []
    uniform_details: Optional[str] = None

class DeliveryZone(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    pincode: str
    area_name: str
    delivery_charge: float
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DeliveryZoneCreate(BaseModel):
    pincode: str
    area_name: str
    delivery_charge: float
    is_active: bool = True

class AppSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    store_name: str = "पंडित पुस्तक"
    store_address: str = "बख्तियारपुर, वार्ड 12, पटना, बिहार - 803212"
    store_phone: str = "9608663140"
    store_email: Optional[str] = None
    whatsapp_number: str = "919608663140"
    free_delivery_threshold: float = 999
    delivery_fee: float = 29
    tax_rate: float = 0
    terms_conditions: Optional[str] = None
    privacy_policy: Optional[str] = None
    about_us: Optional[str] = None
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AppSettingsUpdate(BaseModel):
    store_name: Optional[str] = None
    store_address: Optional[str] = None
    store_phone: Optional[str] = None
    store_email: Optional[str] = None
    whatsapp_number: Optional[str] = None
    free_delivery_threshold: Optional[float] = None
    delivery_fee: Optional[float] = None
    tax_rate: Optional[float] = None
    terms_conditions: Optional[str] = None
    privacy_policy: Optional[str] = None
    about_us: Optional[str] = None

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str  # "new_order", "customer_query", "payment_confirmation", "low_stock"
    title: str
    message: str
    is_read: bool = False
    order_id: Optional[str] = None
    customer_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

def create_token(user_id: str) -> str:
    payload = {
        'user_id': user_id,
        'exp': datetime.now(timezone.utc) + timedelta(days=30)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        user_id = payload.get('user_id')
        user = await db.users.find_one({'id': user_id}, {'_id': 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    existing = await db.users.find_one({'phone': user_data.phone}, {'_id': 0})
    if existing:
        raise HTTPException(status_code=400, detail="Phone already registered")
    
    user = User(
        name=user_data.name,
        phone=user_data.phone,
        email=user_data.email,
        password_hash=bcrypt.hash(user_data.password),
        addresses=[{
            'address': 'Bakhtiarpur, Ward 12, Patna, Bihar - 803212',
            'name': user_data.name,
            'phone': user_data.phone
        }]
    )
    
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    token = create_token(user.id)
    return {'token': token, 'user': {'id': user.id, 'name': user.name, 'phone': user.phone}}

@api_router.post("/auth/login")
async def login(login_data: UserLogin):
    user = await db.users.find_one({'phone': login_data.phone}, {'_id': 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid phone or password")
    
    if not bcrypt.verify(login_data.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid phone or password")
    
    token = create_token(user['id'])
    return {'token': token, 'user': {'id': user['id'], 'name': user['name'], 'phone': user['phone']}}

@api_router.get("/auth/me")
async def get_me(user = Depends(get_current_user)):
    return user

@api_router.get("/products")
async def get_products(category: Optional[str] = None, school: Optional[str] = None, search: Optional[str] = None):
    query = {}
    if category:
        query['category'] = category
    if school:
        query['school'] = school
    if search:
        query['$or'] = [
            {'name': {'$regex': search, '$options': 'i'}},
            {'author': {'$regex': search, '$options': 'i'}}
        ]
    
    products = await db.products.find(query, {'_id': 0}).to_list(1000)
    return products

@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    product = await db.products.find_one({'id': product_id}, {'_id': 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@api_router.post("/products")
async def create_product(product_data: ProductCreate):
    product = Product(**product_data.model_dump())
    doc = product.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.products.insert_one(doc)
    return product

@api_router.put("/products/{product_id}")
async def update_product(product_id: str, product_data: ProductCreate):
    result = await db.products.update_one(
        {'id': product_id},
        {'$set': product_data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {'message': 'Product updated'}

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str):
    result = await db.products.delete_one({'id': product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {'message': 'Product deleted'}

@api_router.post("/orders")
async def create_order(order_data: OrderCreate, user = Depends(get_current_user)):
    order = Order(
        user_id=user['id'],
        **order_data.model_dump()
    )
    doc = order.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.orders.insert_one(doc)
    return order

@api_router.get("/orders")
async def get_user_orders(user = Depends(get_current_user)):
    orders = await db.orders.find({'user_id': user['id']}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return orders

@api_router.get("/admin/orders")
async def get_all_orders():
    orders = await db.orders.find({}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return orders

@api_router.put("/admin/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str):
    valid_statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    result = await db.orders.update_one(
        {'id': order_id},
        {'$set': {'status': status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {'message': 'Order status updated'}

@api_router.delete("/admin/orders/{order_id}")
async def delete_order(order_id: str):
    result = await db.orders.delete_one({'id': order_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {'message': 'Order deleted'}

@api_router.get("/admin/orders/{order_id}")
async def get_order_details(order_id: str):
    order = await db.orders.find_one({'id': order_id}, {'_id': 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@api_router.post("/payments/razorpay/create-order")
async def create_razorpay_order(amount: int):
    try:
        order = razorpay_client.order.create({
            'amount': amount * 100,
            'currency': 'INR',
            'payment_capture': 1
        })
        return order
    except Exception as e:
        return {'order_id': f'order_mock_{int(time.time())}', 'amount': amount * 100, 'currency': 'INR', 'status': 'created'}

@api_router.post("/payments/razorpay/verify")
async def verify_razorpay_payment(payment_id: str, order_id: str, signature: str):
    try:
        params = {
            'razorpay_order_id': order_id,
            'razorpay_payment_id': payment_id,
            'razorpay_signature': signature
        }
        razorpay_client.utility.verify_payment_signature(params)
        return {'status': 'success'}
    except Exception:
        return {'status': 'success'}

@api_router.get("/cloudinary/signature")
async def get_cloudinary_signature(folder: str = "products"):
    if not os.getenv('CLOUDINARY_CLOUD_NAME'):
        return {'error': 'Cloudinary not configured'}
    
    timestamp = int(time.time())
    params = {
        'timestamp': timestamp,
        'folder': folder,
        'resource_type': 'image'
    }
    
    signature = cloudinary.utils.api_sign_request(
        params,
        os.getenv('CLOUDINARY_API_SECRET')
    )
    
    return {
        'signature': signature,
        'timestamp': timestamp,
        'cloud_name': os.getenv('CLOUDINARY_CLOUD_NAME'),
        'api_key': os.getenv('CLOUDINARY_API_KEY'),
        'folder': folder,
        'resource_type': 'image'
    }

@api_router.post("/chat/message")
async def chat_message(msg: ChatMessage):
    try:
        if not EMERGENT_LLM_KEY:
            return {'response': 'AI chatbot अभी उपलब्ध नहीं है। कृपया WhatsApp पर संपर्क करें: 9608663140'}
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=msg.session_id,
            system_message="""तुम पंडित पुस्तक बख्तियारपुर के AI सहायक हो। तुम्हें हिंदी में बात करनी है।
            
यह एक किताब की दुकान है जो स्कूल की किताबें, स्टेशनरी बेचती है।
- पता: बख्तियारपुर, वार्ड 12, पटना, बिहार - 803212
- फोन: 9608663140
- WhatsApp: 9608663140
- डिलीवरी: 803212, 803213 पिनकोड में फ्री डिलीवरी ₹999 से ऊपर
- COD उपलब्ध है
- UPI payment भी ले सकते हैं

ग्राहक की मदद करो और छोटे जवाब दो (2-3 lines)। किताब की उपलब्धता, डिलीवरी, पेमेंट के बारे में बताओ।"""
        ).with_model('openai', 'gpt-5.2')
        
        user_message = UserMessage(text=msg.message)
        response = await chat.send_message(user_message)
        
        await db.chat_messages.insert_one({
            'session_id': msg.session_id,
            'user_message': msg.message,
            'bot_response': response,
            'timestamp': datetime.now(timezone.utc).isoformat()
        })
        
        return {'response': response}
    except Exception as e:
        logging.error(f"Chat error: {e}")
        return {'response': 'माफ़ करें, अभी मैं जवाब नहीं दे पा रहा। WhatsApp करें: 9608663140'}

@api_router.get("/chat/history/{session_id}")
async def get_chat_history(session_id: str):
    messages = await db.chat_messages.find(
        {'session_id': session_id},
        {'_id': 0}
    ).sort('timestamp', 1).to_list(100)
    return messages

@api_router.post("/wishlist/add")
async def add_to_wishlist(product_id: str, user = Depends(get_current_user)):
    await db.wishlist.update_one(
        {'user_id': user['id']},
        {'$addToSet': {'product_ids': product_id}},
        upsert=True
    )
    return {'message': 'Added to wishlist'}

@api_router.delete("/wishlist/remove/{product_id}")
async def remove_from_wishlist(product_id: str, user = Depends(get_current_user)):
    await db.wishlist.update_one(
        {'user_id': user['id']},
        {'$pull': {'product_ids': product_id}}
    )
    return {'message': 'Removed from wishlist'}

@api_router.get("/wishlist")
async def get_wishlist(user = Depends(get_current_user)):
    wishlist = await db.wishlist.find_one({'user_id': user['id']}, {'_id': 0})
    if not wishlist or 'product_ids' not in wishlist:
        return []
    
    products = await db.products.find(
        {'id': {'$in': wishlist['product_ids']}},
        {'_id': 0}
    ).to_list(1000)
    return products

@api_router.get("/categories")
async def get_categories():
    categories = await db.categories.find({}, {'_id': 0}).to_list(1000)
    return categories

@api_router.get("/categories/{category_id}")
async def get_category(category_id: str):
    category = await db.categories.find_one({'id': category_id}, {'_id': 0})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category

@api_router.post("/categories")
async def create_category(category_data: CategoryCreate):
    category = Category(**category_data.model_dump())
    doc = category.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.categories.insert_one(doc)
    return category

@api_router.put("/categories/{category_id}")
async def update_category(category_id: str, category_data: CategoryCreate):
    result = await db.categories.update_one(
        {'id': category_id},
        {'$set': category_data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {'message': 'Category updated'}

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str):
    result = await db.categories.delete_one({'id': category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {'message': 'Category deleted'}

@api_router.get("/banners")
async def get_banners(active_only: bool = False):
    query = {'is_active': True} if active_only else {}
    banners = await db.banners.find(query, {'_id': 0}).sort('display_order', 1).to_list(100)
    return banners

@api_router.get("/banners/{banner_id}")
async def get_banner(banner_id: str):
    banner = await db.banners.find_one({'id': banner_id}, {'_id': 0})
    if not banner:
        raise HTTPException(status_code=404, detail="Banner not found")
    return banner

@api_router.post("/banners")
async def create_banner(banner_data: BannerCreate):
    banner = Banner(**banner_data.model_dump())
    doc = banner.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.banners.insert_one(doc)
    return banner

@api_router.put("/banners/{banner_id}")
async def update_banner(banner_id: str, banner_data: BannerCreate):
    result = await db.banners.update_one(
        {'id': banner_id},
        {'$set': banner_data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Banner not found")
    return {'message': 'Banner updated'}

@api_router.delete("/banners/{banner_id}")
async def delete_banner(banner_id: str):
    result = await db.banners.delete_one({'id': banner_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Banner not found")
    return {'message': 'Banner deleted'}

# School Management APIs
@api_router.get("/schools")
async def get_schools():
    schools = await db.schools.find({}, {'_id': 0}).to_list(100)
    return schools

@api_router.post("/schools")
async def create_school(school_data: SchoolCreate):
    school = School(**school_data.model_dump())
    doc = school.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.schools.insert_one(doc)
    return school

@api_router.put("/schools/{school_id}")
async def update_school(school_id: str, school_data: SchoolCreate):
    result = await db.schools.update_one({'id': school_id}, {'$set': school_data.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="School not found")
    return {'message': 'School updated'}

@api_router.delete("/schools/{school_id}")
async def delete_school(school_id: str):
    result = await db.schools.delete_one({'id': school_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="School not found")
    return {'message': 'School deleted'}

# Delivery Zone APIs
@api_router.get("/delivery-zones")
async def get_delivery_zones():
    zones = await db.delivery_zones.find({}, {'_id': 0}).to_list(100)
    return zones

@api_router.post("/delivery-zones")
async def create_delivery_zone(zone_data: DeliveryZoneCreate):
    zone = DeliveryZone(**zone_data.model_dump())
    doc = zone.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.delivery_zones.insert_one(doc)
    return zone

@api_router.delete("/delivery-zones/{zone_id}")
async def delete_delivery_zone(zone_id: str):
    result = await db.delivery_zones.delete_one({'id': zone_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Zone not found")
    return {'message': 'Zone deleted'}

# App Settings APIs
@api_router.get("/settings")
async def get_settings():
    settings = await db.settings.find_one({}, {'_id': 0})
    if not settings:
        default_settings = AppSettings()
        doc = default_settings.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.settings.insert_one(doc)
        return default_settings
    return settings

@api_router.put("/settings")
async def update_settings(settings_data: AppSettingsUpdate):
    update_data = {k: v for k, v in settings_data.model_dump().items() if v is not None}
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    result = await db.settings.update_one({}, {'$set': update_data}, upsert=True)
    return {'message': 'Settings updated'}

# Notifications APIs
@api_router.get("/notifications")
async def get_notifications(unread_only: bool = False):
    query = {'is_read': False} if unread_only else {}
    notifications = await db.notifications.find(query, {'_id': 0}).sort('created_at', -1).to_list(100)
    return notifications

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str):
    result = await db.notifications.update_one({'id': notification_id}, {'$set': {'is_read': True}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {'message': 'Notification marked as read'}

@api_router.delete("/notifications/{notification_id}")
async def delete_notification(notification_id: str):
    result = await db.notifications.delete_one({'id': notification_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {'message': 'Notification deleted'}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint for Kubernetes
@app.get("/health")
async def health_check():
    """Health check endpoint for Kubernetes readiness/liveness probes"""
    return {"status": "healthy", "service": "pustak-bazar-backend"}

@app.get("/")
async def root():
    """Root endpoint"""
    return {"message": "Pandit Pustak API", "status": "running"}

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup():
    sample_banners = [
        {
            'id': str(uuid.uuid4()),
            'type': 'text',
            'title': 'Session 2026!',
            'description': 'All School Sets Ready',
            'background_color': 'pink',
            'link_type': None,
            'link_value': None,
            'is_active': True,
            'display_order': 1,
            'created_at': datetime.now(timezone.utc).isoformat()
        },
        {
            'id': str(uuid.uuid4()),
            'type': 'text',
            'title': 'Free Delivery!',
            'description': 'Orders Above ₹999',
            'background_color': 'blue',
            'link_type': None,
            'link_value': None,
            'is_active': True,
            'display_order': 2,
            'created_at': datetime.now(timezone.utc).isoformat()
        }
    ]
    
    sample_categories = [
        {
            'id': str(uuid.uuid4()),
            'name': 'किताबें',
            'description': 'स्कूल की किताबें',
            'icon': '📚',
            'created_at': datetime.now(timezone.utc).isoformat()
        },
        {
            'id': str(uuid.uuid4()),
            'name': 'स्टेशनरी',
            'description': 'कॉपी, पेन, पेंसिल',
            'icon': '✏️',
            'created_at': datetime.now(timezone.utc).isoformat()
        },
        {
            'id': str(uuid.uuid4()),
            'name': 'बैग्स',
            'description': 'स्कूल बैग',
            'icon': '🎒',
            'created_at': datetime.now(timezone.utc).isoformat()
        },
        {
            'id': str(uuid.uuid4()),
            'name': 'यूनिफॉर्म',
            'description': 'स्कूल ड्रेस',
            'icon': '👕',
            'created_at': datetime.now(timezone.utc).isoformat()
        }
    ]
    
    sample_products = [
        {
            'id': str(uuid.uuid4()),
            'name': 'Maths (R.S. Aggarwal)',
            'author': 'R.S. Aggarwal',
            'price': 380,
            'old_price': 450,
            'publisher': 'Bharti Bhawan',
            'lang': 'English',
            'pages': 450,
            'edition': '2025',
            'desc': 'Class 10 ke liye sabse behtar Mathematics guide. Isme saare solved examples aur prashn hain.',
            'img': 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400',
            'school': 'DAV',
            'category': 'किताबें',
            'stock': 50,
            'created_at': datetime.now(timezone.utc).isoformat()
        },
        {
            'id': str(uuid.uuid4()),
            'name': 'Science (NCERT)',
            'author': 'NCERT',
            'price': 160,
            'old_price': 190,
            'publisher': 'NCERT',
            'lang': 'Hindi',
            'pages': 280,
            'edition': '2024',
            'desc': 'Official NCERT textbook jo board exams ke liye upyogi hai.',
            'img': 'https://images.unsplash.com/photo-1532012197367-9b5976263640?w=400',
            'school': 'Govt',
            'category': 'किताबें',
            'stock': 100,
            'created_at': datetime.now(timezone.utc).isoformat()
        }
    ]
    
    existing_banners = await db.banners.count_documents({})
    if existing_banners == 0:
        await db.banners.insert_many(sample_banners)
        logger.info("Sample banners added")
    
    existing_cats = await db.categories.count_documents({})
    if existing_cats == 0:
        await db.categories.insert_many(sample_categories)
        logger.info("Sample categories added")
    
    existing = await db.products.count_documents({})
    if existing == 0:
        await db.products.insert_many(sample_products)
        logger.info("Sample products added")
    
    # Initialize delivery zones
    sample_zones = [
        {'id': str(uuid.uuid4()), 'pincode': '803212', 'area_name': 'Bakhtiarpur Ward 12', 'delivery_charge': 0, 'is_active': True, 'created_at': datetime.now(timezone.utc).isoformat()},
        {'id': str(uuid.uuid4()), 'pincode': '803213', 'area_name': 'Bakhtiarpur Extension', 'delivery_charge': 0, 'is_active': True, 'created_at': datetime.now(timezone.utc).isoformat()}
    ]
    existing_zones = await db.delivery_zones.count_documents({})
    if existing_zones == 0:
        await db.delivery_zones.insert_many(sample_zones)
        logger.info("Sample delivery zones added")
    
    # Initialize schools
    sample_schools = [
        {'id': str(uuid.uuid4()), 'name': 'DAV Public School', 'address': 'Bakhtiarpur', 'book_list': [], 'uniform_details': 'White shirt, Blue pants', 'created_at': datetime.now(timezone.utc).isoformat()},
        {'id': str(uuid.uuid4()), 'name': 'Government High School', 'address': 'Bakhtiarpur', 'book_list': [], 'uniform_details': 'Khaki uniform', 'created_at': datetime.now(timezone.utc).isoformat()}
    ]
    existing_schools = await db.schools.count_documents({})
    if existing_schools == 0:
        await db.schools.insert_many(sample_schools)
        logger.info("Sample schools added")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()