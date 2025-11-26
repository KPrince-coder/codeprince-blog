"""
Authentication models for request/response validation
"""
from pydantic import BaseModel, EmailStr, ConfigDict


class PasswordResetRequest(BaseModel):
    """Password reset request model"""
    
    model_config = ConfigDict(str_strip_whitespace=True)
    
    email: EmailStr


class PasswordResetResponse(BaseModel):
    """Password reset response model"""
    
    success: bool
    message: str
