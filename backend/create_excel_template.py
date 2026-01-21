#!/usr/bin/env python3
"""
Create a sample Excel template for bulk product upload
"""

import pandas as pd

# Sample data
sample_data = {
    'Book Name': [
        'Rakesh Yadav SSC Mathematics',
        'Lucent General Knowledge',
        'NCERT Class 10 Science',
        'RS Aggarwal Quantitative Aptitude',
        'Objective General English'
    ],
    'Author / लेखक': [
        'Rakesh Yadav',
        'Dr. Binay Karna',
        'NCERT',
        'RS Aggarwal',
        'SP Bakshi'
    ],
    'MRP': [
        450,
        350,
        250,
        500,
        300
    ],
    'Selling Price': [
        315,
        245,
        175,
        375,
        210
    ],
    'Category': [
        'Books',
        'Books',
        'Books',
        'Books',
        'Books'
    ],
    'Subcategory': [
        'Educational',
        'Educational',
        'Educational',
        'Educational',
        'Educational'
    ],
    'Description': [
        'Complete SSC Mathematics preparation book',
        'General Knowledge for competitive exams',
        'NCERT Science textbook for class 10',
        'Complete Quantitative Aptitude guide',
        'English grammar and vocabulary book'
    ],
    'Image URL (Optional)': [
        '',
        '',
        '',
        '',
        ''
    ]
}

# Create DataFrame
df = pd.DataFrame(sample_data)

# Save to Excel
output_file = '/app/backend/books_template.xlsx'
df.to_excel(output_file, index=False)

print(f"✅ Sample Excel template created: {output_file}")
print("\n📋 Template includes 5 sample books")
print("📝 You can modify this file and add your own books")
print("\nTo use this template:")
print("1. Open books_template.xlsx")
print("2. Add/modify book details")
print("3. Run: python bulk_add_from_excel.py books_template.xlsx")
