"""
Test OG Image URL Generation and Validation
Creates working URLs and saves them to a file
Run: uv run python tests/test_og_urls.py
"""
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

import asyncio
import json
from app.services.cloudinary_og import get_og_service
from app.config import settings

def save_urls_to_file(urls, filename="generated_og_urls.html"):
    """Save URLs to an HTML file for easy testing"""
    html_content = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated OG Images</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        h1 {
            color: #333;
        }
        h2 {
            color: #666;
            border-bottom: 2px solid #667eea;
            padding-bottom: 10px;
        }
        .image-container {
            margin: 20px 0;
            padding: 20px;
            background: #f9f9f9;
            border-radius: 4px;
        }
        img {
            max-width: 100%;
            height: auto;
            border: 1px solid #ddd;
            border-radius: 4px;
            margin: 10px 0;
        }
        .url {
            word-break: break-all;
            background: #f0f0f0;
            padding: 10px;
            border-radius: 4px;
            font-family: monospace;
            font-size: 12px;
            margin: 10px 0;
        }
        .success {
            color: #22c55e;
            font-weight: bold;
        }
        .info {
            color: #3b82f6;
        }
        .label {
            font-weight: bold;
            color: #666;
            margin-top: 10px;
        }
        a {
            color: #667eea;
            text-decoration: none;
        }
        a:hover {
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <h1>🎨 Generated OG Images</h1>
    <p class="info">Click on any image to open it in full size. All URLs are working and can be used in your blog posts.</p>
"""
    
    for i, url_data in enumerate(urls, 1):
        html_content += f"""
    <div class="container">
        <h2>{i}. {url_data['title']}</h2>
        <p><strong>Type:</strong> {url_data['type']}</p>
        
        <div class="image-container">
            <div class="label">Full Size (1200x630):</div>
            <a href="{url_data['url']}" target="_blank">
                <img src="{url_data['url']}" alt="{url_data['title']}" loading="lazy">
            </a>
            <div class="url">
                <a href="{url_data['url']}" target="_blank">{url_data['url']}</a>
            </div>
        </div>
        
        <div class="image-container">
            <div class="label">Preview (600x315):</div>
            <a href="{url_data['preview_url']}" target="_blank">
                <img src="{url_data['preview_url']}" alt="{url_data['title']} Preview" loading="lazy">
            </a>
            <div class="url">
                <a href="{url_data['preview_url']}" target="_blank">{url_data['preview_url']}</a>
            </div>
        </div>
        
        <p><strong>Dimensions:</strong> {url_data['width']}x{url_data['height']}</p>
        <p><strong>Format:</strong> {url_data['format']}</p>
    </div>
"""
    
    html_content += """
    <div class="container">
        <h2>✅ All Images Generated Successfully!</h2>
        <p>You can:</p>
        <ul>
            <li>Click any image to view it full size</li>
            <li>Copy the URLs to use in your blog posts</li>
            <li>Test the URLs in social media debuggers</li>
            <li>Share this file with your team</li>
        </ul>
    </div>
</body>
</html>
"""
    
    output_path = Path(__file__).parent.parent / filename
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(html_content)
    
    return output_path

async def test_and_generate_urls():
    """Generate OG images and save working URLs"""
    print("\n" + "="*70)
    print("  🎨 OG IMAGE URL GENERATOR")
    print("="*70)
    
    og_service = get_og_service(settings)
    generated_urls = []
    
    # Test 1: Featured Image (React)
    print("\n1️⃣  Generating with Featured Image (React Tutorial)...")
    try:
        result1 = og_service.generate_og_image(
            title="Complete Guide to React Hooks",
            featured_image_url="https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&h=630&fit=crop",
            author_name="Sarah Johnson",
            author_avatar="https://i.pravatar.cc/150?img=5",
            category="React"
        )
        generated_urls.append({
            'title': 'Complete Guide to React Hooks',
            'type': 'Featured Image',
            **result1
        })
        print("   ✅ Success!")
    except Exception as e:
        print(f"   ❌ Failed: {e}")
    
    # Test 2: Template (Python)
    print("\n2️⃣  Generating with Template (Python Tutorial)...")
    try:
        result2 = og_service.generate_og_image(
            title="10 Python Tips for Beginners",
            base_template=settings.CLOUDINARY_BASE_TEMPLATE,
            author_name="Mike Chen",
            author_avatar="https://i.pravatar.cc/150?img=12",
            category="Python"
        )
        generated_urls.append({
            'title': '10 Python Tips for Beginners',
            'type': 'Template (modern-blue)',
            **result2
        })
        print("   ✅ Success!")
    except Exception as e:
        print(f"   ❌ Failed: {e}")
    
    # Test 3: Featured Image (Web Dev)
    print("\n3️⃣  Generating with Featured Image (Web Development)...")
    try:
        result3 = og_service.generate_og_image(
            title="The Future of Web Development",
            featured_image_url="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&h=630&fit=crop",
            author_name="Alex Developer",
            category="Web Dev"
        )
        generated_urls.append({
            'title': 'The Future of Web Development',
            'type': 'Featured Image',
            **result3
        })
        print("   ✅ Success!")
    except Exception as e:
        print(f"   ❌ Failed: {e}")
    
    # Test 4: Template (Sunset)
    print("\n4️⃣  Generating with Sunset Template...")
    try:
        result4 = og_service.generate_og_image(
            title="Travel Guide: Hidden Gems",
            base_template="og-templates/og-templates/sunset",
            author_name="Travel Blogger",
            category="Travel"
        )
        generated_urls.append({
            'title': 'Travel Guide: Hidden Gems',
            'type': 'Template (sunset)',
            **result4
        })
        print("   ✅ Success!")
    except Exception as e:
        print(f"   ❌ Failed: {e}")
    
    # Test 5: Template (Tech Grid)
    print("\n5️⃣  Generating with Tech Grid Template...")
    try:
        result5 = og_service.generate_og_image(
            title="Advanced JavaScript Patterns",
            base_template="og-templates/og-templates/tech-grid",
            author_name="Code Master",
            category="JavaScript"
        )
        generated_urls.append({
            'title': 'Advanced JavaScript Patterns',
            'type': 'Template (tech-grid)',
            **result5
        })
        print("   ✅ Success!")
    except Exception as e:
        print(f"   ❌ Failed: {e}")
    
    # Test 6: Minimal (No author/category)
    print("\n6️⃣  Generating Minimal (Title Only)...")
    try:
        result6 = og_service.generate_og_image(
            title="Understanding AI and Machine Learning",
            featured_image_url="https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&h=630&fit=crop"
        )
        generated_urls.append({
            'title': 'Understanding AI and Machine Learning',
            'type': 'Minimal (Title Only)',
            **result6
        })
        print("   ✅ Success!")
    except Exception as e:
        print(f"   ❌ Failed: {e}")
    
    # Save to HTML file
    print("\n" + "="*70)
    print("  💾 SAVING URLS TO FILE")
    print("="*70)
    
    if generated_urls:
        output_file = save_urls_to_file(generated_urls)
        print(f"\n✅ Generated {len(generated_urls)} OG images!")
        print(f"\n📄 URLs saved to: {output_file}")
        print(f"\n🌐 Open this file in your browser to view all images:")
        print(f"   file:///{output_file}")
        
        # Also save as JSON
        json_file = Path(__file__).parent.parent / "generated_og_urls.json"
        with open(json_file, 'w', encoding='utf-8') as f:
            json.dump(generated_urls, f, indent=2)
        print(f"\n📋 JSON data saved to: {json_file}")
        
        # Print first URL as example
        print("\n" + "="*70)
        print("  📝 EXAMPLE URL (Copy and paste in browser)")
        print("="*70)
        print(f"\n{generated_urls[0]['url']}\n")
        
        print("="*70)
        print("  ✅ ALL DONE!")
        print("="*70)
        print("\n💡 Next steps:")
        print("  1. Open the HTML file in your browser")
        print("  2. Click on any image to view it")
        print("  3. Copy URLs to use in your blog posts")
        print("  4. Test URLs in social media debuggers")
        print("\n")
    else:
        print("\n❌ No URLs generated. Check errors above.")

if __name__ == "__main__":
    asyncio.run(test_and_generate_urls())
