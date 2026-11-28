from collections import OrderedDict
from time import monotonic

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Bound per-process burst traffic. Use a shared ingress limit across replicas."""

    def __init__(self, app, prefix: str):
        super().__init__(app)
        self.prefix = prefix
        self.buckets: OrderedDict[str, tuple[float, float]] = OrderedDict()

    async def dispatch(self, request, call_next):
        if request.method == "OPTIONS" or not request.url.path.startswith(self.prefix + "/"):
            return await call_next(request)
        address = request.client.host if request.client else "unknown"
        now = monotonic()
        remaining, last = self.buckets.get(address, (180.0, now))
        available = min(180.0, remaining + (now - last) * 3)
        if available < 1:
            return JSONResponse(
                {"success": False, "error": {"code": "RATE_LIMITED", "message": "Try again shortly"},
                 "request_id": getattr(request.state, "request_id", None)},
                status_code=429, headers={"Retry-After": "1"},
            )
        self.buckets[address] = (available - 1, now)
        self.buckets.move_to_end(address)
        if len(self.buckets) > 4096:
            self.buckets.popitem(last=False)
        return await call_next(request)
