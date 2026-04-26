#!/usr/bin/env python3
"""
Admin CMS Backend Testing for Yash Bakarania Portfolio
Tests all admin endpoints and public content endpoints
"""

import requests
import json
import time
from datetime import datetime
import uuid

# Read backend URL from frontend .env
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except Exception as e:
        print(f"Error reading backend URL: {e}")
        return None

BASE_URL = get_backend_url()
if not BASE_URL:
    print("ERROR: Could not read REACT_APP_BACKEND_URL from /app/frontend/.env")
    exit(1)

print(f"Testing admin CMS backend at: {BASE_URL}")

# Admin credentials from the review request
ADMIN_USERNAME = "Yash Bakarania"
ADMIN_PASSWORD = "Yash@2002"

# Global variable to store access token
access_token = None

def test_admin_login_success():
    """Test POST /api/admin/login with correct credentials"""
    global access_token
    print("\n=== Testing POST /api/admin/login (Success) ===")
    
    payload = {
        "username": ADMIN_USERNAME,
        "password": ADMIN_PASSWORD
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            required_fields = ["access_token", "token_type", "expires_in", "user"]
            
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False
            
            if data.get("token_type") != "bearer":
                print(f"❌ Expected token_type 'bearer', got '{data.get('token_type')}'")
                return False
            
            if not isinstance(data.get("user"), dict):
                print(f"❌ Expected user to be dict, got {type(data.get('user'))}")
                return False
            
            access_token = data["access_token"]
            print("✅ Admin login successful")
            return True
        else:
            print("❌ Admin login failed - wrong status code")
            return False
    except Exception as e:
        print(f"❌ Admin login failed with exception: {e}")
        return False

def test_admin_login_failure():
    """Test POST /api/admin/login with wrong credentials"""
    print("\n=== Testing POST /api/admin/login (Wrong Password) ===")
    
    payload = {
        "username": ADMIN_USERNAME,
        "password": "wrongpassword"
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 401:
            print("✅ Wrong password correctly rejected with 401")
            return True
        else:
            print(f"❌ Wrong password should return 401, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Admin login failure test failed with exception: {e}")
        return False

def test_admin_me_with_token():
    """Test GET /api/admin/me with valid token"""
    print("\n=== Testing GET /api/admin/me (With Token) ===")
    
    if not access_token:
        print("❌ No access token available")
        return False
    
    try:
        headers = {"Authorization": f"Bearer {access_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/me", headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            if "username" in data and "role" in data:
                print("✅ Admin me endpoint working with token")
                return True
            else:
                print("❌ Admin me response missing required fields")
                return False
        else:
            print("❌ Admin me failed - wrong status code")
            return False
    except Exception as e:
        print(f"❌ Admin me test failed with exception: {e}")
        return False

def test_admin_me_without_token():
    """Test GET /api/admin/me without token"""
    print("\n=== Testing GET /api/admin/me (Without Token) ===")
    
    try:
        response = requests.get(f"{BASE_URL}/api/admin/me", timeout=10)
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 401:
            print("✅ Admin me correctly rejected without token")
            return True
        else:
            print(f"❌ Admin me should return 401 without token, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Admin me without token test failed with exception: {e}")
        return False

def test_inquiries_get_with_auth():
    """Test GET /api/inquiries with admin auth"""
    print("\n=== Testing GET /api/inquiries (With Auth) ===")
    
    if not access_token:
        print("❌ No access token available")
        return False
    
    try:
        headers = {"Authorization": f"Bearer {access_token}"}
        response = requests.get(f"{BASE_URL}/api/inquiries", headers=headers, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                print(f"✅ GET /api/inquiries with auth returned array with {len(data)} items")
                return True
            else:
                print("❌ GET /api/inquiries should return an array")
                return False
        else:
            print(f"❌ GET /api/inquiries with auth failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ GET /api/inquiries with auth failed with exception: {e}")
        return False

def test_inquiries_get_without_auth():
    """Test GET /api/inquiries without auth"""
    print("\n=== Testing GET /api/inquiries (Without Auth) ===")
    
    try:
        response = requests.get(f"{BASE_URL}/api/inquiries", timeout=10)
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 401:
            print("✅ GET /api/inquiries correctly rejected without auth")
            return True
        else:
            print(f"❌ GET /api/inquiries should return 401 without auth, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ GET /api/inquiries without auth test failed with exception: {e}")
        return False

def test_public_content_endpoints():
    """Test all public content endpoints"""
    print("\n=== Testing Public Content Endpoints ===")
    
    endpoints = [
        "/api/content/works",
        "/api/content/showreel", 
        "/api/content/testimonials",
        "/api/content/services",
        "/api/content/skills",
        "/api/content/journey",
        "/api/content/seo"
    ]
    
    all_passed = True
    
    for endpoint in endpoints:
        print(f"\nTesting {endpoint}...")
        try:
            response = requests.get(f"{BASE_URL}{endpoint}", timeout=10)
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                
                # Check that no _id field is present
                if isinstance(data, list):
                    for item in data:
                        if "_id" in item:
                            print(f"❌ {endpoint} contains forbidden _id field")
                            all_passed = False
                            break
                    else:
                        print(f"✅ {endpoint} working correctly (array)")
                elif isinstance(data, dict):
                    if "_id" in data:
                        print(f"❌ {endpoint} contains forbidden _id field")
                        all_passed = False
                    else:
                        print(f"✅ {endpoint} working correctly (object)")
                else:
                    print(f"❌ {endpoint} returned unexpected data type")
                    all_passed = False
            else:
                print(f"❌ {endpoint} failed: {response.status_code}")
                print(f"Response: {response.text}")
                all_passed = False
        except Exception as e:
            print(f"❌ {endpoint} failed with exception: {e}")
            all_passed = False
    
    return all_passed

def test_admin_works_crud():
    """Test admin CRUD operations for works"""
    print("\n=== Testing Admin Works CRUD ===")
    
    if not access_token:
        print("❌ No access token available")
        return False
    
    headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}
    created_work_id = None
    
    try:
        # Test POST /api/admin/works
        print("\nTesting POST /api/admin/works...")
        work_payload = {
            "index": "TEST-001",
            "title": "Test Animation Project",
            "client": "Test Client",
            "year": "2024",
            "category": "3D Animation",
            "span": "large",
            "poster": "https://example.com/poster.jpg",
            "video_url": "https://example.com/video.mp4",
            "desc": "A test animation project for API testing",
            "order": 999
        }
        
        response = requests.post(f"{BASE_URL}/api/admin/works", json=work_payload, headers=headers, timeout=10)
        print(f"POST Status Code: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            if "id" in data and "created_at" in data and "updated_at" in data:
                created_work_id = data["id"]
                print("✅ POST /api/admin/works successful")
            else:
                print("❌ POST /api/admin/works missing required fields")
                return False
        else:
            print(f"❌ POST /api/admin/works failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        # Test PUT /api/admin/works/{id}
        if created_work_id:
            print(f"\nTesting PUT /api/admin/works/{created_work_id}...")
            work_payload["title"] = "Updated Test Animation Project"
            
            response = requests.put(f"{BASE_URL}/api/admin/works/{created_work_id}", json=work_payload, headers=headers, timeout=10)
            print(f"PUT Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("title") == "Updated Test Animation Project":
                    print("✅ PUT /api/admin/works successful")
                else:
                    print("❌ PUT /api/admin/works did not update correctly")
                    return False
            else:
                print(f"❌ PUT /api/admin/works failed: {response.status_code}")
                print(f"Response: {response.text}")
                return False
        
        # Test DELETE /api/admin/works/{id}
        if created_work_id:
            print(f"\nTesting DELETE /api/admin/works/{created_work_id}...")
            
            response = requests.delete(f"{BASE_URL}/api/admin/works/{created_work_id}", headers=headers, timeout=10)
            print(f"DELETE Status Code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("ok") and data.get("deleted") == created_work_id:
                    print("✅ DELETE /api/admin/works successful")
                    return True
                else:
                    print("❌ DELETE /api/admin/works invalid response")
                    return False
            else:
                print(f"❌ DELETE /api/admin/works failed: {response.status_code}")
                print(f"Response: {response.text}")
                return False
        
        return True
        
    except Exception as e:
        print(f"❌ Admin works CRUD test failed with exception: {e}")
        return False

def test_admin_crud_without_auth():
    """Test admin CRUD endpoints without auth"""
    print("\n=== Testing Admin CRUD Without Auth ===")
    
    endpoints_to_test = [
        ("POST", "/api/admin/works", {"title": "Test", "order": 1}),
        ("PUT", "/api/admin/works/test-id", {"title": "Test", "order": 1}),
        ("DELETE", "/api/admin/works/test-id", None),
        ("POST", "/api/admin/testimonials", {"quote": "Test", "name": "Test", "order": 1}),
        ("DELETE", "/api/inquiries/test-id", None)
    ]
    
    all_passed = True
    
    for method, endpoint, payload in endpoints_to_test:
        print(f"\nTesting {method} {endpoint} without auth...")
        try:
            if method == "POST":
                response = requests.post(f"{BASE_URL}{endpoint}", json=payload, timeout=10)
            elif method == "PUT":
                response = requests.put(f"{BASE_URL}{endpoint}", json=payload, timeout=10)
            elif method == "DELETE":
                response = requests.delete(f"{BASE_URL}{endpoint}", timeout=10)
            
            print(f"Status Code: {response.status_code}")
            
            if response.status_code == 401:
                print(f"✅ {method} {endpoint} correctly rejected without auth")
            else:
                print(f"❌ {method} {endpoint} should return 401 without auth, got {response.status_code}")
                all_passed = False
        except Exception as e:
            print(f"❌ {method} {endpoint} test failed with exception: {e}")
            all_passed = False
    
    return all_passed

def test_admin_singletons():
    """Test admin singleton endpoints (showreel and seo)"""
    print("\n=== Testing Admin Singletons ===")
    
    if not access_token:
        print("❌ No access token available")
        return False
    
    headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}
    
    try:
        # Test PUT /api/admin/showreel
        print("\nTesting PUT /api/admin/showreel...")
        showreel_payload = {
            "title": "Test Showreel 2024",
            "duration": "02:30",
            "poster": "https://example.com/showreel-poster.jpg",
            "youtube_id": "test123456"
        }
        
        response = requests.put(f"{BASE_URL}/api/admin/showreel", json=showreel_payload, headers=headers, timeout=10)
        print(f"PUT Showreel Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("title") == "Test Showreel 2024":
                print("✅ PUT /api/admin/showreel successful")
            else:
                print("❌ PUT /api/admin/showreel did not update correctly")
                return False
        else:
            print(f"❌ PUT /api/admin/showreel failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        # Test GET /api/admin/showreel
        print("\nTesting GET /api/admin/showreel...")
        response = requests.get(f"{BASE_URL}/api/admin/showreel", headers=headers, timeout=10)
        print(f"GET Showreel Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("title") == "Test Showreel 2024":
                print("✅ GET /api/admin/showreel successful")
            else:
                print("❌ GET /api/admin/showreel did not return updated data")
                return False
        else:
            print(f"❌ GET /api/admin/showreel failed: {response.status_code}")
            return False
        
        # Verify public endpoint reflects the change
        print("\nVerifying public showreel endpoint reflects change...")
        response = requests.get(f"{BASE_URL}/api/content/showreel", timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data.get("title") == "Test Showreel 2024":
                print("✅ Public showreel endpoint reflects admin changes")
                return True
            else:
                print("❌ Public showreel endpoint does not reflect admin changes")
                return False
        else:
            print(f"❌ Public showreel endpoint failed: {response.status_code}")
            return False
        
    except Exception as e:
        print(f"❌ Admin singletons test failed with exception: {e}")
        return False

def test_health_and_status():
    """Test health and status endpoints"""
    print("\n=== Testing Health and Status Endpoints ===")
    
    try:
        # Test /api/health
        print("Testing GET /api/health...")
        response = requests.get(f"{BASE_URL}/api/health", timeout=10)
        print(f"Health Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("status") == "ok" and "db" in data:
                print("✅ Health endpoint working")
            else:
                print("❌ Health endpoint invalid response")
                return False
        else:
            print(f"❌ Health endpoint failed: {response.status_code}")
            return False
        
        # Test /api/status
        print("Testing GET /api/status...")
        response = requests.get(f"{BASE_URL}/api/status", timeout=10)
        print(f"Status Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                print("✅ Status endpoint working")
                return True
            else:
                print("❌ Status endpoint should return array")
                return False
        else:
            print(f"❌ Status endpoint failed: {response.status_code}")
            return False
        
    except Exception as e:
        print(f"❌ Health and status test failed with exception: {e}")
        return False

def test_inquiries_post_still_public():
    """Test that POST /api/inquiries is still public (no auth required)"""
    print("\n=== Testing POST /api/inquiries (Still Public) ===")
    
    payload = {
        "name": "Public Test User",
        "email": "public@example.com",
        "company": "Public Co",
        "service": "Motion Graphics",
        "budget": "$5k–$15k",
        "message": "Testing that POST inquiries is still public"
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/inquiries",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 201:
            print("✅ POST /api/inquiries still works without auth")
            return True
        else:
            print(f"❌ POST /api/inquiries should work without auth, got {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ POST /api/inquiries public test failed with exception: {e}")
        return False

def main():
    """Run all admin CMS tests"""
    print("=" * 60)
    print("ADMIN CMS BACKEND TESTING")
    print("=" * 60)
    
    results = {}
    
    # Authentication tests
    results["admin_login_success"] = test_admin_login_success()
    results["admin_login_failure"] = test_admin_login_failure()
    results["admin_me_with_token"] = test_admin_me_with_token()
    results["admin_me_without_token"] = test_admin_me_without_token()
    
    # Inquiries auth tests
    results["inquiries_get_with_auth"] = test_inquiries_get_with_auth()
    results["inquiries_get_without_auth"] = test_inquiries_get_without_auth()
    results["inquiries_post_still_public"] = test_inquiries_post_still_public()
    
    # Public content tests
    results["public_content_endpoints"] = test_public_content_endpoints()
    
    # Admin CRUD tests
    results["admin_works_crud"] = test_admin_works_crud()
    results["admin_crud_without_auth"] = test_admin_crud_without_auth()
    
    # Admin singletons tests
    results["admin_singletons"] = test_admin_singletons()
    
    # Health and status tests
    results["health_and_status"] = test_health_and_status()
    
    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    
    for test_name, passed in results.items():
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{test_name}: {status}")
    
    total_tests = len(results)
    passed_tests = sum(results.values())
    print(f"\nOverall: {passed_tests}/{total_tests} tests passed")
    
    if passed_tests == total_tests:
        print("🎉 All admin CMS tests passed!")
        return True
    else:
        print("⚠️  Some admin CMS tests failed")
        return False

if __name__ == "__main__":
    main()