import time
from typing import Any, Dict, List, Optional
from functools import lru_cache

import httpx
from jose import jwt, JWTError
from jose.exceptions import ExpiredSignatureError, JWTClaimsError
from pydantic import BaseModel

from app.core.config import get_settings
from app.core.logging import get_logger


logger = get_logger(__name__)
settings = get_settings()


class TokenPayload(BaseModel):
    sub: str
    email: str
    role: str = "authenticated"
    aud: str
    iss: str
    exp: int
    iat: int
    user_metadata: Optional[Dict[str, Any]] = None
    app_metadata: Optional[Dict[str, Any]] = None


class JWKSKey(BaseModel):
    kty: str
    kid: str
    use: str
    n: str
    e: str
    alg: str


class JWKSResponse(BaseModel):
    keys: List[JWKSKey]


_jwks_cache: Optional[JWKSResponse] = None
_jwks_cache_time: float = 0
JWKS_CACHE_TTL = 3600  # 1 hour


async def fetch_jwks() -> JWKSResponse:
    global _jwks_cache, _jwks_cache_time

    current_time = time.time()
    if _jwks_cache and (current_time - _jwks_cache_time) < JWKS_CACHE_TTL:
        return _jwks_cache

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(settings.supabase_jwks_url)
        response.raise_for_status()
        _jwks_cache = JWKSResponse(**response.json())
        _jwks_cache_time = current_time
        logger.info("jwks_refreshed", key_count=len(_jwks_cache.keys))
        return _jwks_cache


def get_signing_key(kid: str, jwks: JWKSResponse) -> Optional[str]:
    for key in jwks.keys:
        if key.kid == kid:
            return jwt.algorithms.RSAAlgorithm.from_jwk(key.model_dump_json())
    return None


async def validate_token(token: str) -> TokenPayload:
    try:
        unverified_header = jwt.get_unverified_header(token)
    except JWTError as e:
        logger.warning("jwt_invalid_header", error=str(e))
        raise InvalidTokenException("Invalid token header") from e

    kid = unverified_header.get("kid")
    if not kid:
        logger.warning("jwt_missing_kid")
        raise InvalidTokenException("Token missing key ID")

    jwks = await fetch_jwks()
    signing_key = get_signing_key(kid, jwks)
    if not signing_key:
        logger.warning("jwt_key_not_found", kid=kid)
        await fetch_jwks()
        jwks = await fetch_jwks()
        signing_key = get_signing_key(kid, jwks)
        if not signing_key:
            raise InvalidTokenException("Signing key not found")

    try:
        payload = jwt.decode(
            token,
            signing_key,
            algorithms=[settings.jwt_algorithm],
            audience=settings.supabase_jwt_audience,
            issuer=settings.supabase_jwt_issuer,
            options={
                "verify_signature": True,
                "verify_aud": True,
                "verify_iss": True,
                "verify_exp": True,
                "verify_iat": True,
                "require_exp": True,
                "require_iat": True,
                "require_aud": True,
                "require_iss": True,
                "require_sub": True,
            },
        )
    except ExpiredSignatureError as e:
        logger.warning("jwt_expired")
        raise ExpiredTokenException() from e
    except JWTClaimsError as e:
        logger.warning("jwt_invalid_claims", error=str(e))
        raise InvalidTokenException(f"Invalid token claims: {e}") from e
    except JWTError as e:
        logger.warning("jwt_decode_error", error=str(e))
        raise InvalidTokenException("Token validation failed") from e

    return TokenPayload(**payload)


class AuthenticatedUser(BaseModel):
    id: str
    email: str
    role: str
    user_metadata: Optional[Dict[str, Any]] = None
    app_metadata: Optional[Dict[str, Any]] = None

    @classmethod
    def from_token_payload(cls, payload: TokenPayload) -> "AuthenticatedUser":
        return cls(
            id=payload.sub,
            email=payload.email,
            role=payload.role,
            user_metadata=payload.user_metadata,
            app_metadata=payload.app_metadata,
        )


async def get_current_user_from_token(authorization: Optional[str]) -> AuthenticatedUser:
    if not authorization:
        raise AuthenticationRequiredException()

    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise InvalidTokenException("Invalid authorization header format")

    payload = await validate_token(token)
    return AuthenticatedUser.from_token_payload(payload)