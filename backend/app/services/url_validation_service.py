"""Offline URL normalization for project configuration."""
import ipaddress
import re
from urllib.parse import urlsplit, urlunsplit

import idna


def normalize_url(value: str) -> str:
    if len(value) > 2048 or re.search(r"[\s\\\x00-\x1f\x7f]", value):
        raise ValueError("Enter a valid public HTTP or HTTPS URL")
    try:
        parts = urlsplit(value)
        host = parts.hostname
        port = parts.port
    except ValueError as exc:
        raise ValueError("Invalid URL host or port") from exc
    if parts.scheme not in ("http", "https") or not host or "@" in parts.netloc or "%" in parts.netloc or port == 0:
        raise ValueError("Use HTTP or HTTPS with a public host and without credentials")
    if parts.netloc.startswith("[") and not re.fullmatch(r"\[[^\]]+\](?::[0-9]+)?", parts.netloc):
        raise ValueError("Invalid IPv6 authority")
    if parts.netloc.endswith(":"):
        raise ValueError("Invalid URL port")
    host = host.removesuffix(".")
    try:
        address = ipaddress.ip_address(host)
    except ValueError:
        if "[" in parts.netloc or ":" in host:
            raise ValueError("Invalid IP address") from None
        try:
            host = idna.encode(host, uts46=True, std3_rules=True).decode("ascii").lower()
        except UnicodeError as exc:
            raise ValueError("Invalid domain name") from exc
        labels = host.split(".")
        if (len(host) > 253 or len(labels) < 2 or
            any(not re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label) for label in labels) or
            re.fullmatch(r"[0-9]+|0x[0-9a-f]*", labels[-1]) or
            labels[-1] in {"localhost", "local", "internal", "lan", "home", "onion", "invalid", "test"}):
            raise ValueError("Use an unambiguous public hostname")
        authority = host
    else:
        candidate = getattr(address, "ipv4_mapped", None) or address
        if (not candidate.is_global or candidate.is_multicast or candidate.is_reserved
                or getattr(candidate, "is_site_local", False)):
            raise ValueError("Private and reserved addresses are unavailable")
        authority = f"[{address.compressed}]" if address.version == 6 else str(address)
    if port and port != {"http": 80, "https": 443}[parts.scheme]:
        authority += f":{port}"
    return urlunsplit((parts.scheme, authority, parts.path or "/", parts.query, ""))


def origin(value: str) -> str:
    parts = urlsplit(value)
    return f"{parts.scheme}://{parts.netloc}"
