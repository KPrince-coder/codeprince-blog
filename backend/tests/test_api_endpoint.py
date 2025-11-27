"""
Test the OG Images API endpoint directly
"""
import requests
import json

API_URL = "http://localhost:8000"

def test_generate_endpoint():
    """Test the /api/og-images/generate endpoint"""
    
    print("\n" + "=" * 70)
    print("  🧪 TESTING OG IMAGES API ENDPOINT")
    print("=" * 70 + "\n")
    
    # Test data
    payload = {
        "title": "ai agents",
        "featured_image_url": "https://jsnzosfcrbdhyjiskcnb.supabase.co/storage/v1/object/public/post-images/1764253140312-c1usz9.jpg",
        "author_name": "Author Name",
        "category": None,
        "template": "modern-blue"
    }
    
    print("1️⃣  Testing POST /api/og-images/generate")
    print(f"   Payload: {json.dumps(payload, indent=2)}\n")
    
    try:
        response = requests.post(
            f"{API_URL}/api/og-images/generate",
            json=payload,
            timeout=10
        )
        
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ SUCCESS\n")
            print(f"   Response:")
            print(f"   - URL: {data['url'][:80]}...")
            print(f"   - Preview URL: {data['preview_url'][:80]}...")
            print(f"   - Width: {data['width']}")
            print(f"   - Height: {data['height']}")
            print(f"   - Format: {data['format']}\n")
            
            # Test if the URL actually works
            print("2️⃣  Testing if generated URL is accessible...")
            img_response = requests.head(data['url'], timeout=10)
            if img_response.status_code == 200:
                print(f"   ✅ Image URL is accessible (Status: {img_response.status_code})\n")
            else:
                print(f"   ❌ Image URL failed (Status: {img_response.status_code})\n")
                print(f"   Full URL: {data['url']}\n")
        else:
            print(f"   ❌ FAILED\n")
            print(f"   Response: {response.text}\n")
            
    except requests.exceptions.ConnectionError:
        print("   ❌ ERROR: Cannot connect to backend server")
        print("   Make sure the backend is running on http://localhost:8000\n")
    except Exception as e:
        print(f"   ❌ ERROR: {e}\n")
    
    print("=" * 70)
    print("  ✅ TEST COMPLETE")
    print("=" * 70 + "\n")

if __name__ == "__main__":
    test_generate_endpoint()
