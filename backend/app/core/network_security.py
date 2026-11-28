"""Outbound verification destination policy."""
import ipaddress
from urllib.parse import urlsplit

from app.services.url_validation_service import normalize_url


class VerificationFailure(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code
        self.message = message


def destination(origin):
    try:
        parts = urlsplit(normalize_url(origin))
    except ValueError as exc:
        raise VerificationFailure("unsafe_destination", "The verification origin is unavailable.") from exc
    port = parts.port or (443 if parts.scheme == "https" else 80)
    if port != (443 if parts.scheme == "https" else 80) or parts.path != "/" or parts.query:
        raise VerificationFailure("unsafe_destination", "Verification requires a standard HTTP or HTTPS origin.")
    return parts, port


def public_address(value):
    address = ipaddress.ip_address(value)
    # Reject translation and transition ranges to avoid bypassing IPv4 egress policy.
    blocked = ("64:ff9b::/96", "64:ff9b:1::/48", "2001::/23", "2002::/16", "192.0.0.0/24", "192.88.99.0/24")
    if (not address.is_global or address.is_multicast or address.is_reserved
            or getattr(address, "is_site_local", False) or getattr(address, "ipv4_mapped", None)
            or any(address in ipaddress.ip_network(net) for net in blocked)
            or str(address) == "168.63.129.16"):
        raise VerificationFailure("unsafe_destination", "The origin resolves to a blocked network.")
    return address.compressed
