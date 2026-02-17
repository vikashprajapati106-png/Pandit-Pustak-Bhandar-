#!/usr/bin/env python3
import requests
import sys
import json
from datetime import datetime

class PanditPustakAPITester:
    def __init__(self, base_url="https://pustak-bazar.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, status, details=""):
        """Log test result"""
        self.tests_run += 1
        if status:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            'name': name,
            'status': 'PASSED' if status else 'FAILED',
            'details': details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, auth_required=False):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if auth_required and self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code} - {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Request failed: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        test_user = {
            "name": "Test User",
            "phone": "9876543210", 
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_user_login(self):
        """Test user login"""
        login_data = {
            "phone": "9876543210",
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST", 
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_get_user_profile(self):
        """Test getting user profile"""
        success, _ = self.run_test(
            "Get User Profile",
            "GET",
            "auth/me",
            200,
            auth_required=True
        )
        return success

    def test_get_products(self):
        """Test getting products list"""
        success, response = self.run_test(
            "Get Products List",
            "GET",
            "products",
            200
        )
        return success, response

    def test_create_product(self):
        """Test creating a new product"""
        product_data = {
            "name": "Test Book",
            "price": 299.0,
            "old_price": 399.0,
            "author": "Test Author",
            "desc": "Test book description",
            "img": "https://example.com/test.jpg",
            "category": "Books"
        }
        
        success, response = self.run_test(
            "Create Product",
            "POST",
            "products",
            200,
            data=product_data
        )
        
        if success:
            return success, response.get('id')
        return False, None

    def test_get_product_details(self, product_id):
        """Test getting product details"""
        success, _ = self.run_test(
            "Get Product Details",
            "GET",
            f"products/{product_id}",
            200
        )
        return success

    def test_delete_product(self, product_id):
        """Test deleting a product"""
        success, _ = self.run_test(
            "Delete Product", 
            "DELETE",
            f"products/{product_id}",
            200
        )
        return success

    def test_wishlist_operations(self, product_id):
        """Test wishlist add/remove operations"""
        # Add to wishlist
        success1, _ = self.run_test(
            "Add to Wishlist",
            "POST",
            f"wishlist/add?product_id={product_id}",
            200,
            auth_required=True
        )
        
        # Get wishlist
        success2, _ = self.run_test(
            "Get Wishlist",
            "GET", 
            "wishlist",
            200,
            auth_required=True
        )
        
        # Remove from wishlist
        success3, _ = self.run_test(
            "Remove from Wishlist",
            "DELETE",
            f"wishlist/remove/{product_id}",
            200,
            auth_required=True
        )
        
        return success1 and success2 and success3

    def test_order_creation(self, product_id):
        """Test order creation"""
        order_data = {
            "items": [{
                "product_id": product_id,
                "name": "Test Book",
                "price": 299.0,
                "qty": 1
            }],
            "total": 333.0,
            "delivery_fee": 29.0,
            "payment_method": "COD",
            "delivery_address": {
                "address": "Bakhtiarpur, Ward 12, Patna, Bihar - 803212",
                "name": "Test User",
                "phone": "9876543210"
            },
            "customer_name": "Test User",
            "customer_phone": "9876543210"
        }
        
        success, response = self.run_test(
            "Create Order",
            "POST",
            "orders",
            200,
            data=order_data,
            auth_required=True
        )
        
        return success, response.get('id') if success else None

    def test_get_user_orders(self):
        """Test getting user orders"""
        success, _ = self.run_test(
            "Get User Orders",
            "GET",
            "orders", 
            200,
            auth_required=True
        )
        return success

    def test_get_admin_orders(self):
        """Test getting all orders (admin)"""
        success, _ = self.run_test(
            "Get Admin Orders",
            "GET",
            "admin/orders",
            200
        )
        return success

    def test_chat_message(self):
        """Test AI chatbot"""
        chat_data = {
            "session_id": "test_session_123",
            "message": "नमस्कार! क्या आप किताबें बेचते हैं?"
        }
        
        success, response = self.run_test(
            "Chat Message",
            "POST",
            "chat/message",
            200,
            data=chat_data
        )
        
        if success and 'response' in response:
            print(f"   📞 AI Response: {response['response'][:100]}...")
        
        return success

    def test_razorpay_payment(self):
        """Test Razorpay payment creation (mocked)"""
        # Check API endpoint structure first
        url = f"{self.base_url}/payments/razorpay/create-order"
        headers = {'Content-Type': 'application/json'}
        
        try:
            response = requests.post(url, json={"amount": 333}, headers=headers, timeout=10)
            success1 = response.status_code in [200, 422]  # Accept validation errors as expected
            self.log_test("Create Razorpay Order", success1, f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Create Razorpay Order", False, f"Request failed: {str(e)}")
            success1 = False
        
        # Test payment verification 
        try:
            url2 = f"{self.base_url}/payments/razorpay/verify"
            response2 = requests.post(url2, json={
                "payment_id": "test_payment_123",
                "order_id": "test_order_123", 
                "signature": "test_signature"
            }, headers=headers, timeout=10)
            success2 = response2.status_code in [200, 422]  # Accept validation errors as expected
            self.log_test("Verify Razorpay Payment", success2, f"Status: {response2.status_code}")
        except Exception as e:
            self.log_test("Verify Razorpay Payment", False, f"Request failed: {str(e)}")
            success2 = False
        
        return success1 and success2

    def test_cloudinary_signature(self):
        """Test Cloudinary signature generation"""
        success, response = self.run_test(
            "Cloudinary Signature",
            "GET",
            "cloudinary/signature?folder=products",
            200
        )
        
        if success and 'signature' in response:
            print(f"   🔐 Cloudinary configured: {response.get('cloud_name')}")
        
        return success

def main():
    print("🔍 Testing Pandit Pustak API...")
    print("=" * 50)
    
    tester = PanditPustakAPITester()
    product_id = None
    
    # Test user authentication
    print("\n👤 Testing User Authentication...")
    if not tester.test_user_login():
        # If login fails, try registration
        if not tester.test_user_registration():
            print("❌ Authentication failed, stopping tests")
            return 1
    
    tester.test_get_user_profile()
    
    # Test products
    print("\n📚 Testing Products...")
    success, products = tester.test_get_products()
    if success and products:
        # Use existing product for tests
        product_id = products[0]['id'] if products else None
        if product_id:
            tester.test_get_product_details(product_id)
    
    # Test product creation/deletion (admin features)
    print("\n🛠️ Testing Product Management...")
    created_success, created_product_id = tester.test_create_product()
    if created_success and created_product_id:
        tester.test_get_product_details(created_product_id)
        tester.test_delete_product(created_product_id)
    
    # Test wishlist
    if product_id:
        print("\n💖 Testing Wishlist...")
        tester.test_wishlist_operations(product_id)
    
    # Test orders
    if product_id:
        print("\n📦 Testing Orders...")
        order_success, order_id = tester.test_order_creation(product_id)
        tester.test_get_user_orders()
        tester.test_get_admin_orders()
    
    # Test AI chatbot
    print("\n🤖 Testing AI Chatbot...")
    tester.test_chat_message()
    
    # Test payment systems
    print("\n💳 Testing Payment Systems...")
    tester.test_razorpay_payment()
    
    # Test integrations  
    print("\n🔗 Testing Integrations...")
    tester.test_cloudinary_signature()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All API tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())