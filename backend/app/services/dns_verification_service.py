import asyncio
import ipaddress

import dns.asyncresolver
import dns.exception
import dns.resolver

from app.core.config import get_settings
from app.core.network_security import VerificationFailure, destination, public_address

_dns_slots = asyncio.Semaphore(8)


def resolver():
    configured = get_settings().verification_dns_resolver
    instance = dns.asyncresolver.Resolver(configure=configured is None)
    if configured:
        instance.nameservers = [str(ipaddress.ip_address(configured))]
    instance.timeout = 2
    instance.lifetime = 3
    return instance


def record_name(origin):
    parts, _ = destination(origin)
    host = parts.hostname
    try:
        ipaddress.ip_address(host)
    except ValueError:
        name = "_bugpilot-verification." + host
        if len(name) <= 253:
            return name
    raise VerificationFailure("dns_hostname_required", "DNS verification requires a public hostname.")


async def resolve(name, kind, *, missing=False):
    try:
        async with asyncio.timeout(4):
            async with _dns_slots:
                return await resolver().resolve(name + ".", kind, search=False)
    except (dns.resolver.NXDOMAIN, dns.resolver.NoAnswer):
        if missing:
            return []
        raise VerificationFailure("not_found", "The verification record was not found.") from None
    except (dns.exception.DNSException, TimeoutError, OSError, ValueError):
        raise VerificationFailure("dns_unavailable", "The DNS resolver could not complete the lookup.") from None


async def txt_tokens(origin):
    answer = await resolve(record_name(origin), "TXT")
    prefix = b"bugpilot-verification="
    return [value[len(prefix):] for record in answer if (value := b"".join(record.strings)).startswith(prefix)]


async def addresses(host):
    try:
        ipaddress.ip_address(host)
    except ValueError:
        sets = await asyncio.gather(resolve(host, "A", missing=True), resolve(host, "AAAA", missing=True))
        values = [record.address for records in sets for record in records]
    else:
        values = [host]
    if not values:
        raise VerificationFailure("dns_unavailable", "The verification hostname has no public addresses.")
    return [public_address(value) for value in values]
