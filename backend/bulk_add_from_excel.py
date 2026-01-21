#!/usr/bin/env python3
"""
Script to add products from Excel file to Pandit Pustak Bhandar database

Excel Format Required:
Column Names (कोई भी language में हो सकते हैं):
1. Book Name / Title
2. Author / लेखक
3. MRP / Original Price
4. Selling Price / कीमत
5. Discount % (optional - will calculate automatically)
6. Category (optional - default: Books)
7. Subcategory (optional - default: Educational)
8. Image URL (optional)
9. Description (optional)

Usage:
    python bulk_add_from_excel.py your_excel_file.xlsx
"""

import asyncio
import sys
import pandas as pd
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


def read_excel_file(file_path):
    """Read Excel file and return list of products"""
    try:
        # Read Excel file
        df = pd.read_excel(file_path)
        
        print(f"📊 Excel file loaded: {len(df)} rows found")
        print(f"📋 Columns: {list(df.columns)}")
        print()
        
        products = []
        
        # Get the highest product ID in database to generate new IDs
        
        for index, row in df.iterrows():
            # Try to find column names (flexible matching)
            title = None
            author = None
            mrp = None
            selling_price = None
            discount = None
            category = "Books"
            subcategory = "Educational"
            image = ""
            description = ""
            
            # Find title column
            for col in df.columns:
                col_lower = str(col).lower()
                if any(x in col_lower for x in ['title', 'name', 'book', 'नाम']):
                    title = str(row[col]).strip() if pd.notna(row[col]) else None
                    break
            
            # Find author column
            for col in df.columns:
                col_lower = str(col).lower()
                if any(x in col_lower for x in ['author', 'writer', 'लेखक']):
                    author = str(row[col]).strip() if pd.notna(row[col]) else None
                    break
            
            # Find MRP/Original Price column
            for col in df.columns:
                col_lower = str(col).lower()
                if any(x in col_lower for x in ['mrp', 'original', 'मूल']):
                    mrp = float(row[col]) if pd.notna(row[col]) else None
                    break
            
            # Find Selling Price column
            for col in df.columns:
                col_lower = str(col).lower()
                if any(x in col_lower for x in ['selling', 'price', 'कीमत']) and 'original' not in col_lower and 'mrp' not in col_lower:
                    selling_price = float(row[col]) if pd.notna(row[col]) else None
                    break
            
            # Find Discount column
            for col in df.columns:
                col_lower = str(col).lower()
                if any(x in col_lower for x in ['discount', 'छूट', '%']):
                    discount = float(row[col]) if pd.notna(row[col]) else None
                    break
            
            # Find Category column
            for col in df.columns:
                col_lower = str(col).lower()
                if 'category' in col_lower or 'श्रेणी' in col_lower:
                    category = str(row[col]).strip() if pd.notna(row[col]) else "Books"
                    break
            
            # Find Subcategory column
            for col in df.columns:
                col_lower = str(col).lower()
                if 'subcategory' in col_lower or 'उप' in col_lower:
                    subcategory = str(row[col]).strip() if pd.notna(row[col]) else "Educational"
                    break
            
            # Find Image column
            for col in df.columns:
                col_lower = str(col).lower()
                if any(x in col_lower for x in ['image', 'photo', 'picture', 'url', 'फोटो']):
                    image = str(row[col]).strip() if pd.notna(row[col]) else ""
                    break
            
            # Find Description column
            for col in df.columns:
                col_lower = str(col).lower()
                if any(x in col_lower for x in ['description', 'desc', 'विवरण']):
                    description = str(row[col]).strip() if pd.notna(row[col]) else ""
                    break
            
            # Validate required fields
            if not title:
                print(f"⚠️  Row {index + 2}: Skipping - No title found")
                continue
            
            if not author:
                print(f"⚠️  Row {index + 2}: Skipping - No author found")
                continue
            
            if not selling_price or not mrp:
                print(f"⚠️  Row {index + 2}: Skipping - Missing price information")
                continue
            
            # Calculate discount if not provided
            if not discount:
                discount = round(((mrp - selling_price) / mrp) * 100)
            
            # Use default image if not provided
            if not image or image == 'nan':
                image = "https://images.unsplash.com/photo-1589829085413-56de8ae18c73"
            
            # Create default description if not provided
            if not description or description == 'nan':
                description = f"{title} by {author}"
            
            # Create product object
            product = {
                "title": title,
                "author": author,
                "price": float(selling_price),
                "originalPrice": float(mrp),
                "discount": int(discount),
                "rating": 4.5,  # Default rating
                "reviewCount": 100,  # Default review count
                "image": image,
                "category": category,
                "subcategory": subcategory,
                "description": description,
                "inStock": True,
                "bestseller": False,
                "type": "book"
            }
            
            products.append(product)
            print(f"✅ Row {index + 2}: {title} - ₹{selling_price} ({discount}% off)")
        
        print(f"\n📚 Total valid products: {len(products)}")
        return products
        
    except Exception as e:
        print(f"❌ Error reading Excel file: {e}")
        return []


async def add_products_to_db(products):
    """Add products to database"""
    try:
        if not products:
            print("❌ No products to add!")
            return
        
        # Get the highest product ID
        highest = await db.products.find_one(sort=[("id", -1)])
        next_id = (highest["id"] + 1) if highest else 1
        
        # Assign IDs to products
        for i, product in enumerate(products):
            product["id"] = next_id + i
        
        # Insert products
        result = await db.products.insert_many(products)
        
        print(f"\n🎉 Successfully added {len(result.inserted_ids)} products to database!")
        print("\n📋 Added Products:")
        for product in products:
            print(f"  - ID {product['id']}: {product['title']} by {product['author']} - ₹{product['price']}")
        
    except Exception as e:
        print(f"❌ Error adding products to database: {e}")
    finally:
        client.close()


async def main(excel_file):
    """Main function"""
    print("=" * 70)
    print("📚 Pandit Pustak Bhandar - Bulk Add Products from Excel")
    print("=" * 70)
    print()
    
    # Check if file exists
    if not os.path.exists(excel_file):
        print(f"❌ Error: File '{excel_file}' not found!")
        print("\nUsage: python bulk_add_from_excel.py your_file.xlsx")
        return
    
    # Read Excel file
    products = read_excel_file(excel_file)
    
    if not products:
        print("\n❌ No valid products found in Excel file!")
        return
    
    # Confirm before adding
    print("\n" + "=" * 70)
    response = input(f"Add {len(products)} products to database? (yes/no): ")
    
    if response.lower() in ['yes', 'y', 'हां', 'हाँ']:
        await add_products_to_db(products)
        print("\n✅ Done! Check your website to see new products.")
    else:
        print("\n❌ Cancelled. No products added.")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("❌ Error: Please provide Excel file path")
        print("\nUsage: python bulk_add_from_excel.py your_file.xlsx")
        print("\nExample: python bulk_add_from_excel.py books_list.xlsx")
        sys.exit(1)
    
    excel_file = sys.argv[1]
    asyncio.run(main(excel_file))
