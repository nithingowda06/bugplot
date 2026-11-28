from typing import Optional
from uuid import UUID

from supabase import create_client, Client
from supabase.lib.client_options import ClientOptions

from app.core.config import get_settings
from app.core.logging import get_logger


logger = get_logger(__name__)
settings = get_settings()


class AuthService:
    def __init__(self):
        self._client: Optional[Client] = None
        self._admin_client: Optional[Client] = None

    @property
    def client(self) -> Client:
        if self._client is None:
            self._client = create_client(
                settings.supabase_url,
                settings.supabase_jwt_issuer,
                options=ClientOptions(
                    auto_refresh_token=False,
                    persist_session=False,
                ),
            )
        return self._client

    @property
    def admin_client(self) -> Client:
        if self._admin_client is None:
            from app.core.config import get_settings
            s = get_settings()
            if not hasattr(s, 'supabase_service_role_key') or not s.supabase_service_role_key:
                raise RuntimeError("Supabase service role key not configured")
            self._admin_client = create_client(
                s.supabase_url,
                s.supabase_service_role_key,
                options=ClientOptions(
                    auto_refresh_token=False,
                    persist_session=False,
                ),
            )
        return self._admin_client

    async def signup(
        self,
        email: str,
        password: str,
        full_name: Optional[str] = None,
    ) -> dict:
        try:
            response = self.client.auth.sign_up({
                "email": email,
                "password": password,
                "options": {
                    "data": {
                        "full_name": full_name,
                    } if full_name else {}
                }
            })
            logger.info("signup_initiated", email=email, user_id=response.user.id if response.user else None)
            return {
                "user": response.user,
                "session": response.session,
                "needs_verification": response.user and not response.user.email_confirmed_at,
            }
        except Exception as e:
            logger.error("signup_failed", email=email, error=str(e))
            raise

    async def signin(self, email: str, password: str) -> dict:
        try:
            response = self.client.auth.sign_in_with_password({
                "email": email,
                "password": password,
            })
            logger.info("signin_success", email=email, user_id=response.user.id if response.user else None)
            return {
                "user": response.user,
                "session": response.session,
            }
        except Exception as e:
            logger.error("signin_failed", email=email, error=str(e))
            raise

    async def signout(self, access_token: str) -> None:
        try:
            self.client.auth.sign_out()
            logger.info("signout_success")
        except Exception as e:
            logger.error("signout_failed", error=str(e))
            raise

    async def verify_otp(self, email: str, token: str, type: str = "signup") -> dict:
        try:
            response = self.client.auth.verify_otp({
                "email": email,
                "token": token,
                "type": type,
            })
            logger.info("otp_verified", email=email, user_id=response.user.id if response.user else None)
            return {
                "user": response.user,
                "session": response.session,
            }
        except Exception as e:
            logger.error("otp_verification_failed", email=email, error=str(e))
            raise

    async def resend_otp(self, email: str, type: str = "signup") -> dict:
        try:
            response = self.client.auth.resend({
                "email": email,
                "type": type,
            })
            logger.info("otp_resent", email=email)
            return response
        except Exception as e:
            logger.error("otp_resend_failed", email=email, error=str(e))
            raise

    async def reset_password_request(self, email: str, redirect_to: Optional[str] = None) -> dict:
        try:
            response = self.client.auth.reset_password_for_email(
                email,
                options={"redirect_to": redirect_to} if redirect_to else {}
            )
            logger.info("password_reset_requested", email=email)
            return response
        except Exception as e:
            logger.error("password_reset_request_failed", email=email, error=str(e))
            raise

    async def update_password(self, access_token: str, new_password: str) -> dict:
        try:
            response = self.client.auth.update_user({
                "password": new_password,
            })
            logger.info("password_updated", user_id=response.user.id if response.user else None)
            return response
        except Exception as e:
            logger.error("password_update_failed", error=str(e))
            raise

    async def get_user(self, access_token: str) -> dict:
        try:
            response = self.client.auth.get_user(access_token)
            return {"user": response.user}
        except Exception as e:
            logger.error("get_user_failed", error=str(e))
            raise

    async def refresh_session(self, refresh_token: str) -> dict:
        try:
            response = self.client.auth.refresh_session(refresh_token)
            logger.info("session_refreshed", user_id=response.user.id if response.user else None)
            return {
                "user": response.user,
                "session": response.session,
            }
        except Exception as e:
            logger.error("session_refresh_failed", error=str(e))
            raise


auth_service = AuthService()