from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from supabase import create_client, Client
from app.config import settings

security = HTTPBearer()


def get_supabase() -> Client:
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Security(security),
):
    """
    Verifies the JWT token from Supabase Auth.
    """
    supabase = get_supabase()
    token = credentials.credentials

    try:
        user = supabase.auth.get_user(token)
        if not user:
            raise HTTPException(
                status_code=401, detail="Invalid authentication credentials"
            )
        return user
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))
