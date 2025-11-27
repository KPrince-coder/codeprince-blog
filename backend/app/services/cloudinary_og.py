"""
Cloudinary OG Image Service
Generates dynamic Open Graph images with text overlays, logos, and branding
"""

import urllib.parse

import cloudinary
import cloudinary.api
import cloudinary.uploader
from cloudinary.utils import cloudinary_url


class CloudinaryOGService:
    """Service for generating OG images using Cloudinary transformations"""

    def __init__(self, cloud_name: str, api_key: str, api_secret: str):
        """
        Initialize Cloudinary configuration

        Args:
            cloud_name: Cloudinary cloud name
            api_key: Cloudinary API key
            api_secret: Cloudinary API secret
        """
        cloudinary.config(
            cloud_name=cloud_name, api_key=api_key, api_secret=api_secret, secure=True
        )
        self.cloud_name = cloud_name

    def generate_og_image(
        self,
        title: str,
        featured_image_url: str | None = None,
        base_template: str = "blog-og-template",
        author_name: str | None = None,
        author_avatar: str | None = None,
        category: str | None = None,
        logo_url: str | None = None,
        template: str | None = None,
    ) -> dict:
        """
        Generate OG image URL with dynamic overlays

        Args:
            title: Post title (max 60 chars recommended)
            featured_image_url: URL of post's featured image (used as background)
            base_template: Cloudinary public ID of base template (fallback if no featured image)
            author_name: Author name to display
            author_avatar: URL of author avatar
            category: Post category for badge
            logo_url: Custom logo URL (not used - kept for backward compatibility)
            template: Specific template to use (overrides base_template)

        Returns:
            dict: {
                "url": "full_size_url",
                "preview_url": "preview_url",
                "width": 1200,
                "height": 630,
                "format": "jpg"
            }
        """

        # Helper to encode text for Cloudinary URLs
        def encode_text(text):
            return (
                text.replace(" ", "%20")
                .replace(":", "%3A")
                .replace("'", "%27")
                .replace('"', "%22")
                .replace(",", "%2C")
                .replace("/", "%2F")
            )

        # Build transformation parts list
        transformation_parts = []

        # 1. Base image with professional darkening for text contrast
        transformation_parts.append("c_fill,g_center,h_630,q_auto:good,w_1200")
        transformation_parts.append("e_brightness:-45")
        transformation_parts.append("e_contrast:15")
        transformation_parts.append("e_sharpen:80")

        # 2. Category Badge - Modern design with vibrant color
        # 2. Category Badge - Premium "Dark Glass" Design
        if category:
            cat_text = encode_text(category.upper()[:20])
            transformation_parts.append(
                f"l_text:Roboto_26_bold:{cat_text},"
                f"co_rgb:ffffff,"
                # Dark semi-transparent background (80% opacity)
                f"b_rgb:000000cc,"
                f"bo_12px_solid_rgb:000000cc,"  # Matching padding
                f"g_north_west,x_60,y_60"
            )

        # 3. Title - Modern & Clean Typography
        title_text = encode_text(title[:70])

        # Subtle drop shadow for depth
        transformation_parts.append(
            f"l_text:Roboto_74_bold:{title_text},"
            f"co_rgb:00000080,"  # Soft shadow
            f"c_fit,w_1050,"
            f"g_center,y_-15"
        )

        # Main title in crisp white
        transformation_parts.append(
            f"l_text:Roboto_74_bold:{title_text},"
            f"co_rgb:ffffff,"
            f"c_fit,w_1050,"
            f"g_center,y_-20"
        )

        # 4. Author name with minimalist styling
        if author_name:
            author_text = encode_text(f"By {author_name[:40]}")

            # Clean pill-shaped background
            transformation_parts.append(
                f"l_text:Roboto_24_medium:{author_text},"
                f"co_rgb:ffffff,"
                f"b_rgb:000000aa,"  # Semi-transparent black
                f"bo_15px_solid_rgb:000000aa,"
                f"g_south_west,x_60,y_60"
            )

        # Join all parts
        transformation_str = "/".join(transformation_parts)

        # Generate Full URL
        if featured_image_url:
            # For external URLs, use fetch format
            encoded_url = urllib.parse.quote(featured_image_url, safe="")
            full_url = f"https://res.cloudinary.com/{self.cloud_name}/image/fetch/{transformation_str}/f_jpg/{encoded_url}"
        else:
            # For Cloudinary templates - use provided template or fallback to default
            template_to_use = template if template else base_template

            # Ensure template has correct folder prefix if not present
            # Templates are stored as og-templates/og-templates/name due to upload script
            if "/" not in template_to_use and not template_to_use.startswith(
                "og-templates"
            ):
                template_to_use = f"og-templates/og-templates/{template_to_use}"

            full_url = f"https://res.cloudinary.com/{self.cloud_name}/image/upload/{transformation_str}/{template_to_use}.jpg"

        # Generate Preview URL (600x315) - scaled down version
        preview_parts = []
        preview_parts.append("c_fill,g_center,h_315,q_auto:low,w_600")
        preview_parts.append("e_brightness:-45")
        preview_parts.append("e_contrast:15")
        preview_parts.append("e_sharpen:80")

        if category:
            cat_text = encode_text(category.upper()[:15])
            preview_parts.append(
                f"l_text:Arial_13_bold:{cat_text},"
                f"co_rgb:ffffff,"
                f"b_rgb:667eea,"
                f"bo_9px_solid_rgb:667eea,"
                f"g_north_west,x_30,y_30"
            )

        title_text = encode_text(title[:60])
        # Shadow
        preview_parts.append(
            f"l_text:Arial_38_bold:{title_text},co_rgb:000000,c_fit,w_525,g_center,y_-9"
        )
        # Main text
        preview_parts.append(
            f"l_text:Arial_38_bold:{title_text},"
            f"co_rgb:ffffff,"
            f"c_fit,w_525,"
            f"g_center,y_-11"
        )

        if author_name:
            author_text = encode_text(f"By {author_name[:40]}")
            preview_parts.append(
                f"l_text:Arial_15:{author_text},"
                f"co_rgb:ffffff,"
                f"b_rgb:000000,"
                f"bo_11px_solid_rgb:000000dd,"
                f"g_south_west,x_30,y_30"
            )

        preview_transformation_str = "/".join(preview_parts)

        if featured_image_url:
            preview_url = f"https://res.cloudinary.com/{self.cloud_name}/image/fetch/{preview_transformation_str}/f_jpg/{encoded_url}"
        else:
            preview_url = f"https://res.cloudinary.com/{self.cloud_name}/image/upload/{preview_transformation_str}/{template_to_use}.jpg"

        return {
            "url": full_url,
            "preview_url": preview_url,
            "width": 1200,
            "height": 630,
            "format": "jpg",
        }

    def upload_template(self, file_path: str, template_name: str) -> str:
        """
        Upload a new OG template to Cloudinary

        Args:
            file_path: Path to template image file
            template_name: Public ID for the template

        Returns:
            str: Cloudinary public ID
        """
        result = cloudinary.uploader.upload(
            file_path,
            public_id=template_name,
            folder="og-templates",
            overwrite=True,
            resource_type="image",
        )
        return result["public_id"]

    def list_templates(self) -> list:
        """
        List available OG templates

        Returns:
            list: List of template info dicts
        """
        try:
            result = cloudinary.api.resources(
                type="upload",
                prefix="og-templates/",
                max_results=50,
            )

            templates = []
            for resource in result.get("resources", []):
                # Generate thumbnail
                thumb_url, _ = cloudinary_url(
                    resource["public_id"],
                    width=300,
                    height=157,
                    crop="fill",
                )

                templates.append(
                    {
                        "name": resource["public_id"].split("/")[-1],
                        "display_name": resource["public_id"]
                        .split("/")[-1]
                        .replace("-", " ")
                        .title(),
                        "thumbnail_url": thumb_url,
                        "description": f"Template: {resource['public_id']}",
                    }
                )

            return templates
        except Exception as e:
            print(f"Error listing templates: {e}")
            return []

    def delete_template(self, template_name: str) -> bool:
        """
        Delete an OG template

        Args:
            template_name: Template public ID

        Returns:
            bool: Success status
        """
        try:
            cloudinary.uploader.destroy(f"og-templates/{template_name}")
            return True
        except Exception as e:
            print(f"Error deleting template: {e}")
            return False


# Singleton instance
_og_service: CloudinaryOGService | None = None
_last_config: tuple | None = None


def get_og_service(settings) -> CloudinaryOGService:
    """
    Get or create CloudinaryOGService instance

    Args:
        settings: Application settings with Cloudinary config

    Returns:
        CloudinaryOGService instance

    Raises:
        ValueError: If Cloudinary credentials not configured
    """
    global _og_service, _last_config

    current_config = (
        settings.CLOUDINARY_CLOUD_NAME,
        settings.CLOUDINARY_API_KEY,
        settings.CLOUDINARY_API_SECRET,
    )

    if _og_service is None or _last_config != current_config:
        if not all(
            [
                settings.CLOUDINARY_CLOUD_NAME,
                settings.CLOUDINARY_API_KEY,
                settings.CLOUDINARY_API_SECRET,
            ]
        ):
            raise ValueError(
                "Cloudinary credentials not configured. "
                "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env"
            )

        _og_service = CloudinaryOGService(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
        )
        _last_config = current_config

    return _og_service
