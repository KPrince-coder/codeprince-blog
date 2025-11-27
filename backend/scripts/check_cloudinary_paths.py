"""Check actual Cloudinary template paths"""
import os

import cloudinary
import cloudinary.api
from dotenv import load_dotenv

load_dotenv()

cloudinary.config(
    cloud_name=os.getenv('CLOUDINARY_CLOUD_NAME'),
    api_key=os.getenv('CLOUDINARY_API_KEY'),
    api_secret=os.getenv('CLOUDINARY_API_SECRET'),
    secure=True
)

print("\nChecking Cloudinary resources with prefix 'og-templates/':")
result = cloudinary.api.resources(
    type='upload', prefix='og-templates/', max_results=10)

print(f"\nFound {len(result.get('resources', []))} resources:\n")
for r in result.get('resources', []):
    print(f"  Public ID: {r['public_id']}")
    print(f"  URL: {r['secure_url']}")
    print()
