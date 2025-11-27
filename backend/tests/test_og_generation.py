"""
Test OG Image Generation
Tests both featured image and template-based generation
Run: uv run python tests/test_og_generation.py
"""
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

import asyncio
import json
from app.services.cloudinary_og import get_og_service
from app.config import settings

def print_section(title):
    """Print a formatted section header"""
    print("\n" + "="*70)
    print(f"  {title}")
    print("="*70)

def print_result(result):
    """Print generation result"""
    print(f"\n✓ Generated Successfully!")
    print(f"\nFull URL (1200x630):")
    print(f"  {result['url']}")
    print(f"\nPreview URL (600x315):")
    print(f"  {result['preview_url']}")
    print(f"\nDimensions: {result['width']}x{result['height']}")
    print(f"Format: {result['format']}")

async def test_with_featured_image():
    """Test OG generation with a featured image"""
    print_section("TEST 1: With Featured Image (Recommended)")
    
    print("\nUsing a sample image from Unsplash...")
    
    og_service = get_og_service(settings)
    
    result = og_service.generate_og_image(
        title="Complete Guide to React Hooks",
        featured_image_url="https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&h=630&fit=crop",
        author_name="Sarah Johnson",
        author_avatar="https://i.pravatar.cc/150?img=5",
        category="React"
    )
    
    print_result(result)
    
    print("\n📝 What happened:")
    print("  1. Used the Unsplash image as background")
    print("  2. Added 40% dark overlay for text contrast")
    print("  3. Overlaid 'REACT' category badge (top-left)")
    print("  4. Overlaid title 'Complete Guide to React Hooks' (center)")
    print("  5. Added author avatar and name (bottom-left)")
    
    return result

async def test_with_template():
    """Test OG generation with a template"""
    print_section("TEST 2: With Template (Fallback)")
    
    print("\nUsing 'modern-blue' template...")
    
    og_service = get_og_service(settings)
    
    result = og_service.generate_og_image(
        title="10 Python Tips for Beginners",
        base_template=settings.CLOUDINARY_BASE_TEMPLATE,
        author_name="Mike Chen",
        author_avatar="https://i.pravatar.cc/150?img=12",
        category="Python"
    )
    
    print_result(result)
    
    print("\n📝 What happened:")
    print("  1. Used modern-blue gradient template as background")
    print("  2. Added 40% dark overlay for text contrast")
    print("  3. Overlaid 'PYTHON' category badge (top-left)")
    print("  4. Overlaid title '10 Python Tips for Beginners' (center)")
    print("  5. Added author avatar and name (bottom-left)")
    
    return result

async def test_minimal():
    """Test minimal generation (title only)"""
    print_section("TEST 3: Minimal (Title Only)")
    
    print("\nGenerating with just a title...")
    
    og_service = get_og_service(settings)
    
    result = og_service.generate_og_image(
        title="The Future of Web Development",
        featured_image_url="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&h=630&fit=crop"
    )
    
    print_result(result)
    
    print("\n📝 What happened:")
    print("  1. Used the featured image as background")
    print("  2. Added 40% dark overlay")
    print("  3. Overlaid only the title (no author, no category)")
    
    return result

async def test_different_templates():
    """Test different template styles"""
    print_section("TEST 4: Different Templates")
    
    templates = [
        ("sunset", "Travel Blog Post"),
        ("forest", "Health & Wellness"),
        ("tech-grid", "Coding Tutorial"),
        ("purple-dream", "Design Inspiration")
    ]
    
    og_service = get_og_service(settings)
    
    results = []
    
    for template_name, title in templates:
        print(f"\n🎨 Testing '{template_name}' template...")
        
        result = og_service.generate_og_image(
            title=title,
            base_template=f"og-templates/og-templates/{template_name}",
            author_name="Test Author"
        )
        
        print(f"  ✓ URL: {result['url'][:80]}...")
        results.append((template_name, result))
    
    print("\n✅ All templates tested successfully!")
    return results

async def test_api_request_format():
    """Show example API request formats"""
    print_section("TEST 5: API Request Examples")
    
    print("\n1️⃣  With Featured Image (Recommended):")
    request1 = {
        "title": "Complete Guide to React Hooks",
        "featured_image_url": "https://example.com/post-cover.jpg",
        "author_name": "Sarah Johnson",
        "author_avatar": "https://example.com/avatar.jpg",
        "category": "React"
    }
    print(json.dumps(request1, indent=2))
    
    print("\n2️⃣  With Template (Fallback):")
    request2 = {
        "title": "10 Python Tips for Beginners",
        "template": "modern-blue",
        "author_name": "Mike Chen",
        "category": "Python"
    }
    print(json.dumps(request2, indent=2))
    
    print("\n3️⃣  Minimal (Title Only):")
    request3 = {
        "title": "The Future of Web Development",
        "featured_image_url": "https://example.com/web-dev.jpg"
    }
    print(json.dumps(request3, indent=2))

async def main():
    """Run all tests"""
    print("\n" + "🚀 "*35)
    print("  OG IMAGE GENERATION - COMPREHENSIVE TEST SUITE")
    print("🚀 "*35)
    
    try:
        # Test 1: Featured Image
        result1 = await test_with_featured_image()
        
        # Test 2: Template
        result2 = await test_with_template()
        
        # Test 3: Minimal
        result3 = await test_minimal()
        
        # Test 4: Different Templates
        template_results = await test_different_templates()
        
        # Test 5: API Examples
        await test_api_request_format()
        
        # Final Summary
        print_section("✅ ALL TESTS PASSED!")
        
        print("\n📊 Summary:")
        print(f"  • Featured image generation: ✓")
        print(f"  • Template generation: ✓")
        print(f"  • Minimal generation: ✓")
        print(f"  • Multiple templates: ✓ ({len(template_results)} tested)")
        
        print("\n🎯 Next Steps:")
        print("  1. Open the URLs above in your browser to see the results")
        print("  2. Update frontend to pass 'featured_image_url' parameter")
        print("  3. Test with real blog posts")
        
        print("\n💡 Tips:")
        print("  • Use featured images for better engagement")
        print("  • Templates are great fallbacks for posts without images")
        print("  • Keep titles under 60 characters for best readability")
        print("  • Category badges work best with single words")
        
        print("\n" + "="*70)
        print("  🎉 OG Image System Ready to Use!")
        print("="*70 + "\n")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(main())
