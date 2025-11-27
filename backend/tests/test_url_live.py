"""
Test that generated OG URLs actually work with Cloudinary
"""
import sys
import os
import requests

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.cloudinary_og import CloudinaryOGService
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_url_validity():
    """Test that generated URLs return 200 OK"""
    
    # Initialize service
    service = CloudinaryOGService(
        cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
        api_key=os.getenv("CLOUDINARY_API_KEY"),
        api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    )
    
    print("\n" + "=" * 70)
    print("  🧪 TESTING CLOUDINARY URL VALIDITY")
    print("=" * 70 + "\n")
    
    # Test case 1: With featured image
    print("1️⃣  Testing URL with featured image...")
    result1 = service.generate_og_image(
        title="ai agents",
        featured_image_url="https://jsnzosfcrbdhyjiskcnb.supabase.co/storage/v1/object/public/post-images/1764253140312-c1usz9.jpg",
        author_name="Author Name",
    )
    
    print(f"   URL: {result1['url'][:100]}...")
    
    # Test the URL
    try:
        response = requests.head(result1['url'], timeout=10)
        if response.status_code == 200:
            print(f"   ✅ SUCCESS - Status: {response.status_code}")
        else:
            print(f"   ❌ FAILED - Status: {response.status_code}")
            print(f"   Full URL: {result1['url']}")
    except Exception as e:
        print(f"   ❌ ERROR: {e}")
    
    # Test case 2: With category
    print("\n2️⃣  Testing URL with category badge...")
    result2 = service.generate_og_image(
        title="Complete Guide to React Hooks",
        featured_image_url="https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&h=630&fit=crop",
        author_name="Sarah Johnson",
        category="REACT"
    )
    
    print(f"   URL: {result2['url'][:100]}...")
    
    try:
        response = requests.head(result2['url'], timeout=10)
        if response.status_code == 200:
            print(f"   ✅ SUCCESS - Status: {response.status_code}")
        else:
            print(f"   ❌ FAILED - Status: {response.status_code}")
            print(f"   Full URL: {result2['url']}")
    except Exception as e:
        print(f"   ❌ ERROR: {e}")
    
    print("\n" + "=" * 70)
    print("  ✅ URL VALIDATION COMPLETE")
    print("=" * 70 + "\n")

if __name__ == "__main__":
    test_url_validity()
