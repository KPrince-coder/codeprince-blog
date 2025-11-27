"""
Test if generated Cloudinary URLs are valid and accessible
Run: uv run python tests/test_url_validity.py
"""
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

import requests
import json

def test_url(url, title):
    """Test if a URL is accessible"""
    print(f"\n Testing: {title}")
    print(f"   URL: {url[:80]}...")
    
    try:
        response = requests.head(url, timeout=10, allow_redirects=True)
        
        if response.status_code == 200:
            print(f"   ✅ Status: {response.status_code} OK")
            print(f"   📦 Content-Type: {response.headers.get('Content-Type', 'unknown')}")
            print(f"   📏 Content-Length: {response.headers.get('Content-Length', 'unknown')} bytes")
            return True
        else:
            print(f"   ❌ Status: {response.status_code}")
            return False
            
    except requests.exceptions.Timeout:
        print(f"   ⏱️  Timeout - URL might be slow but could still work")
        return False
    except requests.exceptions.RequestException as e:
        print(f"   ❌ Error: {e}")
        return False

def main():
    print("\n" + "="*70)
    print("  🔍 TESTING CLOUDINARY URL VALIDITY")
    print("="*70)
    
    # Load generated URLs
    json_file = Path(__file__).parent.parent / "generated_og_urls.json"
    
    if not json_file.exists():
        print("\n❌ No generated URLs found!")
        print("   Run: uv run python tests/test_og_urls.py first")
        return
    
    with open(json_file, 'r') as f:
        urls_data = json.load(f)
    
    print(f"\n📋 Found {len(urls_data)} generated URLs to test")
    
    results = []
    
    for i, url_data in enumerate(urls_data, 1):
        print(f"\n{'='*70}")
        print(f"  TEST {i}/{len(urls_data)}")
        print(f"{'='*70}")
        
        # Test full URL
        full_result = test_url(url_data['url'], f"{url_data['title']} (Full)")
        
        # Test preview URL
        preview_result = test_url(url_data['preview_url'], f"{url_data['title']} (Preview)")
        
        results.append({
            'title': url_data['title'],
            'full_url_works': full_result,
            'preview_url_works': preview_result
        })
    
    # Summary
    print("\n" + "="*70)
    print("  📊 TEST SUMMARY")
    print("="*70)
    
    total_tests = len(results) * 2  # Full + Preview for each
    passed = sum(1 for r in results if r['full_url_works']) + sum(1 for r in results if r['preview_url_works'])
    
    print(f"\n  Total URLs tested: {total_tests}")
    print(f"  Passed: {passed}")
    print(f"  Failed: {total_tests - passed}")
    
    print("\n  Results by image:")
    for r in results:
        full_status = "✅" if r['full_url_works'] else "❌"
        preview_status = "✅" if r['preview_url_works'] else "❌"
        print(f"    {full_status} {preview_status} {r['title']}")
    
    if passed == total_tests:
        print("\n" + "="*70)
        print("  🎉 ALL URLS ARE WORKING!")
        print("="*70)
        print("\n  ✅ All Cloudinary URLs are valid and accessible")
        print("  ✅ Images are being generated correctly")
        print("  ✅ You can use these URLs in your blog posts")
        print("\n  💡 Open generated_og_urls.html in your browser to see the images")
    else:
        print("\n" + "="*70)
        print("  ⚠️  SOME URLS FAILED")
        print("="*70)
        print("\n  Possible reasons:")
        print("    • Cloudinary credentials might be incorrect")
        print("    • Templates might not be uploaded")
        print("    • Network connectivity issues")
        print("    • URL signing issues")
        print("\n  💡 Try:")
        print("    1. Check Cloudinary credentials in .env")
        print("    2. Re-upload templates: uv run python scripts/upload_templates_to_cloudinary.py")
        print("    3. Check Cloudinary dashboard for errors")

if __name__ == "__main__":
    main()
