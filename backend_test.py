#!/usr/bin/env python3
"""
Backend API Testing for Yash Bakarania Portfolio
Tests all endpoints using the configured REACT_APP_BACKEND_URL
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

print(f"Testing backend at: {BASE_URL}")

def test_health_endpoint():
    """Test GET /api/health"""
    print("\n=== Testing GET /api/health ===")
    try:
        response = requests.get(f"{BASE_URL}/api/health", timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("status") == "ok" and "db" in data:
                print("✅ Health check passed")
                return True
            else:
                print("❌ Health check failed - invalid response format")
                return False
        else:
            print("❌ Health check failed - wrong status code")
            return False
    except Exception as e:
        print(f"❌ Health check failed with exception: {e}")
        return False

def test_inquiries_post_happy_path():
    """Test POST /api/inquiries with valid data"""
    print("\n=== Testing POST /api/inquiries (Happy Path) ===")
    
    payload = {
        "name": "Jane Director",
        "email": "jane@example.com",
        "company": "Aurora Labs",
        "service": "3D Animation",
        "budget": "$5k–$15k",
        "message": "We'd love a 60s brand film around our new launch."
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/inquiries",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 201:
            data = response.json()
            required_fields = ["id", "name", "email", "company", "service", "budget", "message", "created_at", "source"]
            forbidden_fields = ["_id", "ip_hash", "user_agent"]
            
            # Check required fields
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False, None
            
            # Check forbidden fields
            present_forbidden = [field for field in forbidden_fields if field in data]
            if present_forbidden:
                print(f"❌ Response contains forbidden fields: {present_forbidden}")
                return False, None
            
            # Validate UUID format
            try:
                uuid.UUID(data["id"])
            except ValueError:
                print(f"❌ Invalid UUID format for id: {data['id']}")
                return False, None
            
            # Validate ISO timestamp
            try:
                datetime.fromisoformat(data["created_at"].replace('Z', '+00:00'))
            except ValueError:
                print(f"❌ Invalid ISO timestamp format: {data['created_at']}")
                return False, None
            
            print("✅ POST /api/inquiries happy path passed")
            return True, data["id"]
        else:
            print("❌ POST /api/inquiries failed - wrong status code")
            return False, None
    except Exception as e:
        print(f"❌ POST /api/inquiries failed with exception: {e}")
        return False, None

def test_inquiries_post_validation():
    """Test POST /api/inquiries validation cases"""
    print("\n=== Testing POST /api/inquiries (Validation Cases) ===")
    
    test_cases = [
        {
            "name": "Missing name",
            "payload": {
                "email": "test@example.com",
                "company": "Test Co",
                "service": "3D Animation",
                "budget": "$5k–$15k",
                "message": "Test message here"
            }
        },
        {
            "name": "Invalid email",
            "payload": {
                "name": "Test User",
                "email": "not-an-email",
                "company": "Test Co",
                "service": "3D Animation",
                "budget": "$5k–$15k",
                "message": "Test message here"
            }
        },
        {
            "name": "Invalid service",
            "payload": {
                "name": "Test User",
                "email": "test@example.com",
                "company": "Test Co",
                "service": "Photography",
                "budget": "$5k–$15k",
                "message": "Test message here"
            }
        },
        {
            "name": "Invalid budget",
            "payload": {
                "name": "Test User",
                "email": "test@example.com",
                "company": "Test Co",
                "service": "3D Animation",
                "budget": "$1B",
                "message": "Test message here"
            }
        },
        {
            "name": "Message too short",
            "payload": {
                "name": "Test User",
                "email": "test@example.com",
                "company": "Test Co",
                "service": "3D Animation",
                "budget": "$5k–$15k",
                "message": "Hi"
            }
        }
    ]
    
    all_passed = True
    for test_case in test_cases:
        print(f"\nTesting: {test_case['name']}")
        try:
            response = requests.post(
                f"{BASE_URL}/api/inquiries",
                json=test_case["payload"],
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            print(f"Status Code: {response.status_code}")
            if response.status_code == 422:
                print(f"✅ {test_case['name']} correctly rejected")
            else:
                print(f"❌ {test_case['name']} should return 422, got {response.status_code}")
                print(f"Response: {response.text}")
                all_passed = False
        except Exception as e:
            print(f"❌ {test_case['name']} failed with exception: {e}")
            all_passed = False
    
    return all_passed

def test_inquiries_dedupe():
    """Test POST /api/inquiries deduplication"""
    print("\n=== Testing POST /api/inquiries (Deduplication) ===")
    
    payload = {
        "name": "Dedupe Test User",
        "email": "dedupe@example.com",
        "company": "Dedupe Co",
        "service": "Motion Graphics",
        "budget": "$15k–$40k",
        "message": "This is a unique message for deduplication testing."
    }
    
    try:
        # First submission
        print("Submitting first inquiry...")
        response1 = requests.post(
            f"{BASE_URL}/api/inquiries",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if response1.status_code != 201:
            print(f"❌ First submission failed: {response1.status_code}")
            return False
        
        print("✅ First submission successful")
        
        # Immediate second submission (should be rejected)
        print("Submitting duplicate inquiry...")
        response2 = requests.post(
            f"{BASE_URL}/api/inquiries",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if response2.status_code == 429:
            print("✅ Duplicate correctly rejected with 429")
            
            # Try with different message (should succeed)
            payload["message"] = "This is a different message for the same user."
            print("Submitting with different message...")
            response3 = requests.post(
                f"{BASE_URL}/api/inquiries",
                json=payload,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response3.status_code == 201:
                print("✅ Different message correctly accepted")
                return True
            else:
                print(f"❌ Different message should be accepted, got {response3.status_code}")
                return False
        else:
            print(f"❌ Duplicate should return 429, got {response2.status_code}")
            print(f"Response: {response2.text}")
            return False
            
    except Exception as e:
        print(f"❌ Deduplication test failed with exception: {e}")
        return False

def test_inquiries_get():
    """Test GET /api/inquiries"""
    print("\n=== Testing GET /api/inquiries ===")
    
    try:
        response = requests.get(f"{BASE_URL}/api/inquiries", timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                print(f"✅ GET /api/inquiries returned array with {len(data)} items")
                
                if len(data) > 0:
                    # Check first item structure
                    item = data[0]
                    required_fields = ["id", "name", "email", "company", "service", "budget", "message", "created_at", "source"]
                    forbidden_fields = ["_id", "ip_hash", "user_agent"]
                    
                    missing_fields = [field for field in required_fields if field not in item]
                    if missing_fields:
                        print(f"❌ Missing required fields in response: {missing_fields}")
                        return False
                    
                    present_forbidden = [field for field in forbidden_fields if field in item]
                    if present_forbidden:
                        print(f"❌ Response contains forbidden fields: {present_forbidden}")
                        return False
                    
                    print("✅ Response structure is correct")
                
                # Test pagination
                print("\nTesting pagination...")
                response_paginated = requests.get(f"{BASE_URL}/api/inquiries?skip=0&limit=1", timeout=10)
                if response_paginated.status_code == 200:
                    paginated_data = response_paginated.json()
                    if len(paginated_data) <= 1:
                        print("✅ Pagination with limit=1 works")
                    else:
                        print(f"❌ Pagination failed, expected ≤1 items, got {len(paginated_data)}")
                        return False
                else:
                    print(f"❌ Pagination request failed: {response_paginated.status_code}")
                    return False
                
                # Test limit boundary
                response_large = requests.get(f"{BASE_URL}/api/inquiries?limit=300", timeout=10)
                if response_large.status_code in [200, 422]:  # Either bounded to 200 or rejected
                    if response_large.status_code == 200:
                        large_data = response_large.json()
                        if len(large_data) <= 200:
                            print("✅ Large limit correctly bounded")
                        else:
                            print(f"❌ Large limit not bounded, got {len(large_data)} items")
                            return False
                    else:
                        print("✅ Large limit correctly rejected with 422")
                else:
                    print(f"❌ Large limit test failed: {response_large.status_code}")
                    return False
                
                return True
            else:
                print("❌ GET /api/inquiries should return an array")
                return False
        else:
            print(f"❌ GET /api/inquiries failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ GET /api/inquiries failed with exception: {e}")
        return False

def test_status_endpoints():
    """Test existing /api/status endpoints"""
    print("\n=== Testing /api/status endpoints ===")
    
    try:
        # Test POST /api/status
        print("Testing POST /api/status...")
        post_payload = {"client_name": "tester"}
        response = requests.post(
            f"{BASE_URL}/api/status",
            json=post_payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"POST Status Code: {response.status_code}")
        if response.status_code in [200, 201]:
            data = response.json()
            if "id" in data and "timestamp" in data:
                print("✅ POST /api/status works")
            else:
                print("❌ POST /api/status missing required fields")
                return False
        else:
            print(f"❌ POST /api/status failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
        
        # Test GET /api/status
        print("Testing GET /api/status...")
        response = requests.get(f"{BASE_URL}/api/status", timeout=10)
        print(f"GET Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                print("✅ GET /api/status returns array")
                
                # Test pagination
                response_paginated = requests.get(f"{BASE_URL}/api/status?skip=0&limit=1", timeout=10)
                if response_paginated.status_code == 200:
                    print("✅ GET /api/status pagination works")
                    return True
                else:
                    print(f"❌ GET /api/status pagination failed: {response_paginated.status_code}")
                    return False
            else:
                print("❌ GET /api/status should return array")
                return False
        else:
            print(f"❌ GET /api/status failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Status endpoints test failed with exception: {e}")
        return False

def main():
    """Run all tests"""
    print("=" * 60)
    print("BACKEND API TESTING")
    print("=" * 60)
    
    results = {}
    
    # Test 1: Health check
    results["health"] = test_health_endpoint()
    
    # Test 2: POST /api/inquiries happy path
    success, inquiry_id = test_inquiries_post_happy_path()
    results["inquiries_post_happy"] = success
    
    # Test 3: POST /api/inquiries validation
    results["inquiries_post_validation"] = test_inquiries_post_validation()
    
    # Test 4: POST /api/inquiries deduplication
    results["inquiries_post_dedupe"] = test_inquiries_dedupe()
    
    # Test 5: GET /api/inquiries
    results["inquiries_get"] = test_inquiries_get()
    
    # Test 6: Status endpoints
    results["status_endpoints"] = test_status_endpoints()
    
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
        print("🎉 All tests passed!")
        return True
    else:
        print("⚠️  Some tests failed")
        return False

if __name__ == "__main__":
    main()