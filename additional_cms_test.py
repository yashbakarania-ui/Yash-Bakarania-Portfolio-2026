#!/usr/bin/env python3
"""
Additional Admin CMS Tests - Testing other CRUD endpoints and DELETE inquiries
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

print(f"Testing additional admin CMS features at: {BASE_URL}")

# Admin credentials
ADMIN_USERNAME = "Yash Bakarania"
ADMIN_PASSWORD = "Yash@2002"

# Get access token
def get_access_token():
    payload = {"username": ADMIN_USERNAME, "password": ADMIN_PASSWORD}
    response = requests.post(f"{BASE_URL}/api/admin/login", json=payload, timeout=10)
    if response.status_code == 200:
        return response.json()["access_token"]
    return None

def test_admin_testimonials_crud():
    """Test admin CRUD for testimonials"""
    print("\n=== Testing Admin Testimonials CRUD ===")
    
    access_token = get_access_token()
    if not access_token:
        print("❌ Could not get access token")
        return False
    
    headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}
    created_id = None
    
    try:
        # POST testimonial
        print("Testing POST /api/admin/testimonials...")
        payload = {
            "quote": "Amazing work on our brand video! Exceeded expectations.",
            "name": "Sarah Johnson",
            "role": "Marketing Director at TechCorp",
            "order": 999
        }
        
        response = requests.post(f"{BASE_URL}/api/admin/testimonials", json=payload, headers=headers, timeout=10)
        print(f"POST Status: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            created_id = data.get("id")
            print("✅ POST testimonials successful")
        else:
            print(f"❌ POST testimonials failed: {response.text}")
            return False
        
        # PUT testimonial
        if created_id:
            print(f"Testing PUT /api/admin/testimonials/{created_id}...")
            payload["quote"] = "Updated: Amazing work on our brand video!"
            
            response = requests.put(f"{BASE_URL}/api/admin/testimonials/{created_id}", json=payload, headers=headers, timeout=10)
            print(f"PUT Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ PUT testimonials successful")
            else:
                print(f"❌ PUT testimonials failed: {response.text}")
                return False
        
        # DELETE testimonial
        if created_id:
            print(f"Testing DELETE /api/admin/testimonials/{created_id}...")
            response = requests.delete(f"{BASE_URL}/api/admin/testimonials/{created_id}", headers=headers, timeout=10)
            print(f"DELETE Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ DELETE testimonials successful")
                return True
            else:
                print(f"❌ DELETE testimonials failed: {response.text}")
                return False
        
        return True
        
    except Exception as e:
        print(f"❌ Testimonials CRUD test failed: {e}")
        return False

def test_admin_services_crud():
    """Test admin CRUD for services"""
    print("\n=== Testing Admin Services CRUD ===")
    
    access_token = get_access_token()
    if not access_token:
        print("❌ Could not get access token")
        return False
    
    headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}
    created_id = None
    
    try:
        # POST service
        print("Testing POST /api/admin/services...")
        payload = {
            "number": "/ 05",
            "title": "Test Service",
            "blurb": "A test service for API testing",
            "tags": ["testing", "api", "automation"],
            "order": 999
        }
        
        response = requests.post(f"{BASE_URL}/api/admin/services", json=payload, headers=headers, timeout=10)
        print(f"POST Status: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            created_id = data.get("id")
            print("✅ POST services successful")
        else:
            print(f"❌ POST services failed: {response.text}")
            return False
        
        # PUT service
        if created_id:
            print(f"Testing PUT /api/admin/services/{created_id}...")
            payload["title"] = "Updated Test Service"
            
            response = requests.put(f"{BASE_URL}/api/admin/services/{created_id}", json=payload, headers=headers, timeout=10)
            print(f"PUT Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ PUT services successful")
            else:
                print(f"❌ PUT services failed: {response.text}")
                return False
        
        # DELETE service
        if created_id:
            print(f"Testing DELETE /api/admin/services/{created_id}...")
            response = requests.delete(f"{BASE_URL}/api/admin/services/{created_id}", headers=headers, timeout=10)
            print(f"DELETE Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ DELETE services successful")
                return True
            else:
                print(f"❌ DELETE services failed: {response.text}")
                return False
        
        return True
        
    except Exception as e:
        print(f"❌ Services CRUD test failed: {e}")
        return False

def test_admin_skills_crud():
    """Test admin CRUD for skills"""
    print("\n=== Testing Admin Skills CRUD ===")
    
    access_token = get_access_token()
    if not access_token:
        print("❌ Could not get access token")
        return False
    
    headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}
    created_id = None
    
    try:
        # POST skill
        print("Testing POST /api/admin/skills...")
        payload = {
            "name": "Test Skill",
            "level": 85,
            "family": "Testing",
            "years": 3,
            "order": 999
        }
        
        response = requests.post(f"{BASE_URL}/api/admin/skills", json=payload, headers=headers, timeout=10)
        print(f"POST Status: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            created_id = data.get("id")
            print("✅ POST skills successful")
        else:
            print(f"❌ POST skills failed: {response.text}")
            return False
        
        # PUT skill
        if created_id:
            print(f"Testing PUT /api/admin/skills/{created_id}...")
            payload["level"] = 90
            
            response = requests.put(f"{BASE_URL}/api/admin/skills/{created_id}", json=payload, headers=headers, timeout=10)
            print(f"PUT Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ PUT skills successful")
            else:
                print(f"❌ PUT skills failed: {response.text}")
                return False
        
        # DELETE skill
        if created_id:
            print(f"Testing DELETE /api/admin/skills/{created_id}...")
            response = requests.delete(f"{BASE_URL}/api/admin/skills/{created_id}", headers=headers, timeout=10)
            print(f"DELETE Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ DELETE skills successful")
                return True
            else:
                print(f"❌ DELETE skills failed: {response.text}")
                return False
        
        return True
        
    except Exception as e:
        print(f"❌ Skills CRUD test failed: {e}")
        return False

def test_admin_journey_crud():
    """Test admin CRUD for journey"""
    print("\n=== Testing Admin Journey CRUD ===")
    
    access_token = get_access_token()
    if not access_token:
        print("❌ Could not get access token")
        return False
    
    headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}
    created_id = None
    
    try:
        # POST journey
        print("Testing POST /api/admin/journey...")
        payload = {
            "year": "2024",
            "chapter": "Testing Phase",
            "title": "API Testing Journey",
            "body": "Learning to test APIs thoroughly and systematically.",
            "tag": "testing",
            "order": 999
        }
        
        response = requests.post(f"{BASE_URL}/api/admin/journey", json=payload, headers=headers, timeout=10)
        print(f"POST Status: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            created_id = data.get("id")
            print("✅ POST journey successful")
        else:
            print(f"❌ POST journey failed: {response.text}")
            return False
        
        # PUT journey
        if created_id:
            print(f"Testing PUT /api/admin/journey/{created_id}...")
            payload["title"] = "Updated API Testing Journey"
            
            response = requests.put(f"{BASE_URL}/api/admin/journey/{created_id}", json=payload, headers=headers, timeout=10)
            print(f"PUT Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ PUT journey successful")
            else:
                print(f"❌ PUT journey failed: {response.text}")
                return False
        
        # DELETE journey
        if created_id:
            print(f"Testing DELETE /api/admin/journey/{created_id}...")
            response = requests.delete(f"{BASE_URL}/api/admin/journey/{created_id}", headers=headers, timeout=10)
            print(f"DELETE Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ DELETE journey successful")
                return True
            else:
                print(f"❌ DELETE journey failed: {response.text}")
                return False
        
        return True
        
    except Exception as e:
        print(f"❌ Journey CRUD test failed: {e}")
        return False

def test_admin_seo_singleton():
    """Test admin SEO singleton endpoints"""
    print("\n=== Testing Admin SEO Singleton ===")
    
    access_token = get_access_token()
    if not access_token:
        print("❌ Could not get access token")
        return False
    
    headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}
    
    try:
        # PUT SEO
        print("Testing PUT /api/admin/seo...")
        payload = {
            "title": "Test SEO Title",
            "description": "Test SEO description for API testing",
            "keywords": "test, api, seo, testing",
            "og_image": "https://example.com/test-og.jpg",
            "og_url": "https://example.com/test",
            "twitter_handle": "@testhandle",
            "theme_color": "#FF0000",
            "favicon_url": "https://example.com/favicon.ico"
        }
        
        response = requests.put(f"{BASE_URL}/api/admin/seo", json=payload, headers=headers, timeout=10)
        print(f"PUT SEO Status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ PUT SEO successful")
        else:
            print(f"❌ PUT SEO failed: {response.text}")
            return False
        
        # GET SEO
        print("Testing GET /api/admin/seo...")
        response = requests.get(f"{BASE_URL}/api/admin/seo", headers=headers, timeout=10)
        print(f"GET SEO Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("title") == "Test SEO Title":
                print("✅ GET SEO successful")
            else:
                print("❌ GET SEO did not return updated data")
                return False
        else:
            print(f"❌ GET SEO failed: {response.text}")
            return False
        
        # Verify public endpoint reflects change
        print("Verifying public SEO endpoint reflects change...")
        response = requests.get(f"{BASE_URL}/api/content/seo", timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data.get("title") == "Test SEO Title":
                print("✅ Public SEO endpoint reflects admin changes")
                return True
            else:
                print("❌ Public SEO endpoint does not reflect admin changes")
                return False
        else:
            print(f"❌ Public SEO endpoint failed: {response.status_code}")
            return False
        
    except Exception as e:
        print(f"❌ SEO singleton test failed: {e}")
        return False

def test_delete_inquiry():
    """Test DELETE /api/inquiries/{id}"""
    print("\n=== Testing DELETE /api/inquiries/{id} ===")
    
    access_token = get_access_token()
    if not access_token:
        print("❌ Could not get access token")
        return False
    
    headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}
    
    try:
        # First create an inquiry to delete
        print("Creating inquiry to delete...")
        inquiry_payload = {
            "name": "Delete Test User",
            "email": "delete@example.com",
            "company": "Delete Co",
            "service": "Editing",
            "budget": "< $5k",
            "message": "This inquiry will be deleted for testing purposes."
        }
        
        response = requests.post(f"{BASE_URL}/api/inquiries", json=inquiry_payload, timeout=10)
        if response.status_code != 201:
            print(f"❌ Could not create inquiry for deletion test: {response.status_code}")
            return False
        
        inquiry_id = response.json()["id"]
        print(f"Created inquiry with ID: {inquiry_id}")
        
        # Now delete it
        print(f"Testing DELETE /api/inquiries/{inquiry_id}...")
        response = requests.delete(f"{BASE_URL}/api/inquiries/{inquiry_id}", headers=headers, timeout=10)
        print(f"DELETE Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("ok") and data.get("deleted") == inquiry_id:
                print("✅ DELETE inquiry successful")
                return True
            else:
                print("❌ DELETE inquiry invalid response format")
                return False
        else:
            print(f"❌ DELETE inquiry failed: {response.text}")
            return False
        
    except Exception as e:
        print(f"❌ DELETE inquiry test failed: {e}")
        return False

def main():
    """Run additional admin CMS tests"""
    print("=" * 60)
    print("ADDITIONAL ADMIN CMS TESTING")
    print("=" * 60)
    
    results = {}
    
    # Test all CRUD endpoints
    results["testimonials_crud"] = test_admin_testimonials_crud()
    results["services_crud"] = test_admin_services_crud()
    results["skills_crud"] = test_admin_skills_crud()
    results["journey_crud"] = test_admin_journey_crud()
    
    # Test SEO singleton
    results["seo_singleton"] = test_admin_seo_singleton()
    
    # Test DELETE inquiry
    results["delete_inquiry"] = test_delete_inquiry()
    
    # Summary
    print("\n" + "=" * 60)
    print("ADDITIONAL TEST SUMMARY")
    print("=" * 60)
    
    for test_name, passed in results.items():
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{test_name}: {status}")
    
    total_tests = len(results)
    passed_tests = sum(results.values())
    print(f"\nOverall: {passed_tests}/{total_tests} additional tests passed")
    
    if passed_tests == total_tests:
        print("🎉 All additional admin CMS tests passed!")
        return True
    else:
        print("⚠️  Some additional admin CMS tests failed")
        return False

if __name__ == "__main__":
    main()