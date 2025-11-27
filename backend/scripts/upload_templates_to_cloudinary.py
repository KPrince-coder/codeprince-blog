"""
Upload OG templates to Cloudinary
Run: uv run python scripts/upload_templates_to_cloudinary.py
"""
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

import os
import cloudinary
import cloudinary.uploader

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# Configure Cloudinary
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)

def upload_templates():
    """Upload all templates from og_templates directory"""
    # Get og_templates directory (in parent directory)
    templates_dir = Path(__file__).parent.parent / "og_templates"
    
    if not templates_dir.exists():
        print("❌ og_templates directory not found!")
        return
    
    # Get all jpg files
    template_files = list(templates_dir.glob("*.jpg"))
    
    if not template_files:
        print("❌ No template files found in og_templates/")
        return
    
    print(f"Found {len(template_files)} templates to upload\n")
    
    uploaded = []
    failed = []
    
    for template_file in template_files:
        template_name = template_file.stem  # filename without extension
        
        try:
            print(f"Uploading {template_name}...", end=" ")
            
            # Upload to Cloudinary
            result = cloudinary.uploader.upload(
                str(template_file),
                public_id=f"og-templates/{template_name}",
                folder="og-templates",
                overwrite=True,
                resource_type="image",
                tags=["og-template", "blog"]
            )
            
            print(f"✓ Success")
            print(f"  URL: {result['secure_url']}")
            print(f"  Public ID: {result['public_id']}\n")
            
            uploaded.append(template_name)
            
        except Exception as e:
            print(f"✗ Failed: {e}\n")
            failed.append(template_name)
    
    # Summary
    print("\n" + "="*60)
    print("UPLOAD SUMMARY")
    print("="*60)
    print(f"✓ Uploaded: {len(uploaded)}")
    print(f"✗ Failed: {len(failed)}")
    
    if uploaded:
        print("\n✅ Successfully uploaded templates:")
        for name in uploaded:
            print(f"  - {name}")
    
    if failed:
        print("\n❌ Failed to upload:")
        for name in failed:
            print(f"  - {name}")
    
    print("\n" + "="*60)
    print("Next steps:")
    print("1. Test generation with featured image")
    print("2. Test generation with template")
    print("3. Update frontend to use featured_image_url")
    print("="*60)


if __name__ == "__main__":
    print("="*60)
    print("CLOUDINARY TEMPLATE UPLOADER")
    print("="*60)
    print(f"Cloud Name: {os.getenv('CLOUDINARY_CLOUD_NAME')}")
    print(f"Templates Directory: og_templates/")
    print("="*60 + "\n")
    
    upload_templates()
