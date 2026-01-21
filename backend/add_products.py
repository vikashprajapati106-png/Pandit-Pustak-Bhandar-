#!/usr/bin/env python3
"""
Script to add new products to Pandit Pustak Bhandar database

Usage:
    python add_products.py

This will add sample products. You can modify this script to add your own products.
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]


# Sample products to add
new_products = [
    {
        "id": 201,
        "title": "Think and Grow Rich",
        "author": "Napoleon Hill",
        "price": 299,
        "originalPrice": 499,
        "discount": 40,
        "rating": 4.7,
        "reviewCount": 8542,
        "image": "https://images.unsplash.com/photo-1589829085413-56de8ae18c73",
        "category": "Books",
        "subcategory": "Self Help",
        "description": "The greatest motivational book of all time",
        "inStock": True,
        "bestseller": True,
        "type": "book"
    },
    {
        "id": 202,
        "title": "The 7 Habits of Highly Effective People",
        "author": "Stephen Covey",
        "price": 399,
        "originalPrice": 599,
        "discount": 33,
        "rating": 4.6,
        "reviewCount": 7823,
        "image": "https://images.unsplash.com/photo-1621827979802-6d778e161b28",
        "category": "Books",
        "subcategory": "Self Help",
        "description": "Powerful lessons in personal change",
        "inStock": True,
        "bestseller": True,
        "type": "book"
    },
    {
        "id": 203,
        "title": "Premium Fountain Pen",
        "brand": "Sheaffer",
        "price": 1299,
        "originalPrice": 1999,
        "discount": 35,
        "rating": 4.8,
        "reviewCount": 456,
        "image": "https://images.unsplash.com/photo-1672611496932-341fb6da0b7e",
        "category": "Stationery",
        "subcategory": "Writing Instruments",
        "description": "Premium quality fountain pen with gold nib",
        "inStock": True,
        "bestseller": False,
        "type": "stationery"
    },
    {
        "id": 204,
        "title": "A4 Premium Paper Ream",
        "brand": "JK Copier",
        "price": 299,
        "originalPrice": 450,
        "discount": 34,
        "rating": 4.4,
        "reviewCount": 2345,
        "image": "https://images.unsplash.com/photo-1647559709189-a257be60e147",
        "category": "Stationery",
        "subcategory": "Office Supplies",
        "description": "500 sheets premium quality A4 paper",
        "inStock": True,
        "bestseller": True,
        "type": "stationery"
    },
    {
        "id": 205,
        "title": "The Alchemist",
        "author": "Paulo Coelho",
        "price": 249,
        "originalPrice": 399,
        "discount": 38,
        "rating": 4.8,
        "reviewCount": 12456,
        "image": "https://images.unsplash.com/photo-1629992101753-56d196c8aabb",
        "category": "Books",
        "subcategory": "Fiction",
        "description": "A magical journey of self-discovery",
        "inStock": True,
        "bestseller": True,
        "type": "book"
    }
]


async def add_products():
    """Add new products to the database"""
    try:
        # Check which products already exist
        existing_ids = [p["id"] for p in new_products]
        existing = await db.products.find({"id": {"$in": existing_ids}}).to_list(None)
        existing_ids_in_db = {p["id"] for p in existing}
        
        # Filter out products that already exist
        products_to_add = [p for p in new_products if p["id"] not in existing_ids_in_db]
        
        if not products_to_add:
            print("❌ All products already exist in database!")
            return
        
        # Insert new products
        result = await db.products.insert_many(products_to_add)
        
        print(f"✅ Successfully added {len(result.inserted_ids)} new products!")
        print("\nAdded products:")
        for product in products_to_add:
            print(f"  - {product['title']} (ID: {product['id']})")
        
    except Exception as e:
        print(f"❌ Error adding products: {e}")
    finally:
        client.close()


async def list_all_products():
    """List all products in database"""
    try:
        products = await db.products.find().sort("id", 1).to_list(None)
        print(f"\n📚 Total products in database: {len(products)}\n")
        
        # Group by category
        books = [p for p in products if p["category"] == "Books"]
        stationery = [p for p in products if p["category"] == "Stationery"]
        
        print(f"Books: {len(books)}")
        print(f"Stationery: {len(stationery)}")
        
    except Exception as e:
        print(f"❌ Error listing products: {e}")
    finally:
        client.close()


if __name__ == "__main__":
    print("=" * 50)
    print("Pandit Pustak Bhandar - Add Products")
    print("=" * 50)
    
    # Add products
    asyncio.run(add_products())
    
    # List all products
    asyncio.run(list_all_products())
    
    print("\n✅ Done!")
