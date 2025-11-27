"""
Test direct import of the service to verify code changes
"""
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Force reload of the module
if 'app.services.cloudinary_og' in sys.modules:
    del sys.modules['app.services.cloudinary_og']

from app.services.cloudinary_og import CloudinaryOGService
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_direct_service():
    """Test the service directly"""
    
    print("\n" + "=" * 70)
    print("  🔍 DIRECT SERVICE TEST")
    print("=" * 70 + "\n")
    
    # Initialize service
    service = CloudinaryOGService(
        cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
        api_key=os.getenv("CLOUDINARY_API_KEY"),
        api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    )
    
    print("1️⃣  Generating OG image...")
    result = service.generate_og_image(
        title="ai agents",
        featured_image_url="https://jsnzosfcrbdhyjiskcnb.supabase.co/storage/v1/object/public/post-images/1764253140312-c1usz9.jpg",
        author_name="Author Name",
    )
    
    print(f"\n   Generated URL:")
    print(f"   {result['url']}\n")
    
    # Check if URL contains old broken pattern
    if "l_black,o_40" in result['url']:
        print("   ❌ ERROR: URL contains OLD broken pattern 'l_black,o_40'")
    elif "e_brightness:-30" in result['url']:
        print("   ✅ SUCCESS: URL contains NEW correct pattern 'e_brightness:-30'")
    else:
        print("   ⚠️  WARNING: URL doesn't contain expected patterns")
    
    print("\n" + "=" * 70)
    print("  ✅ TEST COMPLETE")
    print("=" * 70 + "\n")

if __name__ == "__main__":
    test_direct_service()
