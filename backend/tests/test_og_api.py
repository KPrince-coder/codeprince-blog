"""
Test OG Image API Endpoints
Tests the actual FastAPI endpoints
Run: uv run python tests/test_og_api.py (requires backend running)
"""
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

import requests
import json

BASE_URL = "http://localhost:8000"

def print_section(title):
    print("\n" + "="*70)
    print(f"  {title}")
    print("="*70)

def test_generate_with_featured_image():
    """Test /api/og-images/generate with featured image"""
    print_section("TEST 1: Generate with Featured Image")
    
    payload = {
        "title": "Complete Guide to React Hooks",
        "featured_image_url": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&h=630&fit=crop",
        "author_name": "Sarah Johnson",
        "author_avatar": "https://i.pravatar.cc/150?img=5",
        "category": "React"
    }
    
    print("\n📤 Request:")
    print(json.dumps(payload, indent=2))
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/og-images/generate",
            json=payload,
            timeout=30
        )
        
        print(f"\n📥 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("\n✅ Success!")
            print(f"\nFull URL:")
            print(f"  {data['url']}")
            print(f"\nPreview URL:")
            print(f"  {data['preview_url']}")
            print(f"\nDimensions: {data['width']}x{data['height']}")
            print(f"Format: {data['format']}")
            return True
        else:
            print(f"\n❌ Error: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("\n❌ Error: Could not connect to backend")
        print("   Make sure the backend is running: uv run fastapi dev app/main.py")
        return False
    except Exception as e:
        print(f"\n❌ Error: {e}")
        return False

def test_generate_with_template():
    """Test /api/og-images/generate with template"""
    print_section("TEST 2: Generate with Template")
    
    payload = {
        "title": "10 Python Tips for Beginners",
        "template": "modern-blue",
        "author_name": "Mike Chen",
        "author_avatar": "https://i.pravatar.cc/150?img=12",
        "category": "Python"
    }
    
    print("\n📤 Request:")
    print(json.dumps(payload, indent=2))
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/og-images/generate",
            json=payload,
            timeout=30
        )
        
        print(f"\n📥 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("\n✅ Success!")
            print(f"\nFull URL:")
            print(f"  {data['url']}")
            print(f"\nPreview URL:")
            print(f"  {data['preview_url']}")
            return True
        else:
            print(f"\n❌ Error: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("\n❌ Error: Could not connect to backend")
        return False
    except Exception as e:
        print(f"\n❌ Error: {e}")
        return False

def test_list_templates():
    """Test /api/og-images/templates"""
    print_section("TEST 3: List Templates")
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/og-images/templates",
            timeout=30
        )
        
        print(f"\n📥 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            templates = response.json()
            print(f"\n✅ Found {len(templates)} templates:")
            for template in templates:
                print(f"\n  • {template['display_name']}")
                print(f"    Name: {template['name']}")
                print(f"    Thumbnail: {template['thumbnail_url'][:60]}...")
            return True
        else:
            print(f"\n❌ Error: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("\n❌ Error: Could not connect to backend")
        return False
    except Exception as e:
        print(f"\n❌ Error: {e}")
        return False

def test_minimal():
    """Test minimal generation"""
    print_section("TEST 4: Minimal (Title Only)")
    
    payload = {
        "title": "The Future of Web Development",
        "featured_image_url": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&h=630&fit=crop"
    }
    
    print("\n📤 Request:")
    print(json.dumps(payload, indent=2))
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/og-images/generate",
            json=payload,
            timeout=30
        )
        
        print(f"\n📥 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("\n✅ Success!")
            print(f"\nURL: {data['url'][:80]}...")
            return True
        else:
            print(f"\n❌ Error: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("\n❌ Error: Could not connect to backend")
        return False
    except Exception as e:
        print(f"\n❌ Error: {e}")
        return False

def main():
    print("\n" + "🚀 "*35)
    print("  OG IMAGE API - ENDPOINT TESTS")
    print("🚀 "*35)
    
    print(f"\n🌐 Testing API at: {BASE_URL}")
    print("   Make sure backend is running!")
    
    results = []
    
    # Run tests
    results.append(("Featured Image", test_generate_with_featured_image()))
    results.append(("Template", test_generate_with_template()))
    results.append(("List Templates", test_list_templates()))
    results.append(("Minimal", test_minimal()))
    
    # Summary
    print_section("📊 TEST SUMMARY")
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    print(f"\n  Passed: {passed}/{total}")
    
    for test_name, result in results:
        status = "✅" if result else "❌"
        print(f"  {status} {test_name}")
    
    if passed == total:
        print("\n" + "="*70)
        print("  🎉 ALL API TESTS PASSED!")
        print("="*70)
        print("\n✨ The OG Image system is fully functional!")
        print("\n🎯 Next Steps:")
        print("  1. Update frontend to use the API")
        print("  2. Add featured_image_url to post creation/editing")
        print("  3. Display OG image preview in editor")
    else:
        print("\n" + "="*70)
        print("  ⚠️  SOME TESTS FAILED")
        print("="*70)
        print("\n💡 Troubleshooting:")
        print("  • Make sure backend is running: uv run fastapi dev app/main.py")
        print("  • Check Cloudinary credentials in .env")
        print("  • Verify templates were uploaded successfully")

if __name__ == "__main__":
    main()
