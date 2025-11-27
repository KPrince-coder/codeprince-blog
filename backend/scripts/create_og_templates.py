"""
Script to create base OG image templates
Run: uv run python scripts/create_og_templates.py
"""
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from PIL import Image, ImageDraw, ImageFont
import os

# Create templates directory (in parent directory)
templates_dir = Path(__file__).parent.parent / "og_templates"
os.makedirs(templates_dir, exist_ok=True)

def create_gradient_template(name, color1, color2, pattern="diagonal"):
    """Create a gradient background template"""
    width, height = 1200, 630
    img = Image.new('RGB', (width, height))
    draw = ImageDraw.Draw(img)
    
    if pattern == "diagonal":
        # Diagonal gradient
        for y in range(height):
            for x in range(width):
                # Calculate position ratio (0 to 1)
                ratio = (x + y) / (width + height)
                
                # Interpolate colors
                r = int(color1[0] + (color2[0] - color1[0]) * ratio)
                g = int(color1[1] + (color2[1] - color1[1]) * ratio)
                b = int(color1[2] + (color2[2] - color1[2]) * ratio)
                
                draw.point((x, y), fill=(r, g, b))
    
    elif pattern == "vertical":
        # Vertical gradient
        for y in range(height):
            ratio = y / height
            r = int(color1[0] + (color2[0] - color1[0]) * ratio)
            g = int(color1[1] + (color2[1] - color1[1]) * ratio)
            b = int(color1[2] + (color2[2] - color1[2]) * ratio)
            draw.rectangle([(0, y), (width, y+1)], fill=(r, g, b))
    
    elif pattern == "horizontal":
        # Horizontal gradient
        for x in range(width):
            ratio = x / width
            r = int(color1[0] + (color2[0] - color1[0]) * ratio)
            g = int(color1[1] + (color2[1] - color1[1]) * ratio)
            b = int(color1[2] + (color2[2] - color1[2]) * ratio)
            draw.rectangle([(x, 0), (x+1, height)], fill=(r, g, b))
    
    img.save(templates_dir / f"{name}.jpg", quality=95)
    print(f"✓ Created {name}.jpg")


def create_solid_template(name, color):
    """Create a solid color template"""
    width, height = 1200, 630
    img = Image.new('RGB', (width, height), color)
    img.save(templates_dir / f"{name}.jpg", quality=95)
    print(f"✓ Created {name}.jpg")


def create_pattern_template(name, base_color, pattern_color):
    """Create a template with geometric patterns"""
    width, height = 1200, 630
    img = Image.new('RGB', (width, height), base_color)
    draw = ImageDraw.Draw(img)
    
    # Draw subtle grid pattern
    spacing = 60
    for x in range(0, width, spacing):
        draw.line([(x, 0), (x, height)], fill=pattern_color, width=1)
    for y in range(0, height, spacing):
        draw.line([(0, y), (width, y)], fill=pattern_color, width=1)
    
    img.save(templates_dir / f"{name}.jpg", quality=95)
    print(f"✓ Created {name}.jpg")


# Create templates
print("Creating OG image templates...\n")

# 1. Modern Blue Gradient
create_gradient_template(
    "modern-blue",
    (26, 35, 126),    # Deep blue
    (102, 126, 234),  # Light blue
    "diagonal"
)

# 2. Sunset Gradient
create_gradient_template(
    "sunset",
    (255, 94, 77),    # Coral
    (255, 154, 158),  # Pink
    "horizontal"
)

# 3. Forest Green
create_gradient_template(
    "forest",
    (16, 78, 56),     # Dark green
    (52, 211, 153),   # Light green
    "vertical"
)

# 4. Purple Dream
create_gradient_template(
    "purple-dream",
    (88, 28, 135),    # Deep purple
    (167, 139, 250),  # Light purple
    "diagonal"
)

# 5. Ocean Blue
create_gradient_template(
    "ocean",
    (7, 89, 133),     # Deep ocean
    (56, 189, 248),   # Sky blue
    "vertical"
)

# 6. Dark Professional
create_solid_template(
    "dark-pro",
    (17, 24, 39)      # Dark gray
)

# 7. Clean White
create_solid_template(
    "clean-white",
    (249, 250, 251)   # Off-white
)

# 8. Tech Grid
create_pattern_template(
    "tech-grid",
    (15, 23, 42),     # Dark blue-gray
    (30, 41, 59)      # Slightly lighter
)

# 9. Warm Gradient
create_gradient_template(
    "warm",
    (251, 146, 60),   # Orange
    (252, 211, 77),   # Yellow
    "horizontal"
)

# 10. Minimal Gray
create_gradient_template(
    "minimal-gray",
    (55, 65, 81),     # Dark gray
    (156, 163, 175),  # Light gray
    "diagonal"
)

print(f"\n✅ Created 10 templates in og_templates/ directory")
print("\nNext steps:")
print("1. Review the templates in og_templates/")
print("2. Upload them to Cloudinary using the upload endpoint")
print("3. Or manually upload to Cloudinary and note the public IDs")
