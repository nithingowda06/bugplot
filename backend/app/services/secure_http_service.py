"""Bounded same-origin proof fetch, with no redirect or proxy support."""
import asyncio
import socket
import ssl

import h11

from app.core.network_security import VerificationFailure, destination
from app.services.dns_verification_service import addresses

_http_slots = asyncio.Semaphore(8)
_tls = ssl.create_default_context()


async def fetch_proof(origin, *, file):
    parts, port = destination(origin)
    path = "/.well-known/bugpilot-verification.txt" if file else "/"
    limit = 2048 if file else 256 * 1024
    expected = b"text/plain" if file else b"text/html"
    try:
        async with asyncio.timeout(8):
            async with _http_slots:
                targets = await addresses(parts.hostname)
                reader, writer = await asyncio.wait_for(asyncio.open_connection(
                    targets[0], port, flags=socket.AI_NUMERICHOST,
                    ssl=_tls if parts.scheme == "https" else None,
                    server_hostname=parts.hostname if parts.scheme == "https" else None,
                ), timeout=3)
                try:
                    return await exchange(reader, writer, parts.netloc, path, limit, expected)
                finally:
                    writer.close()
    except (TimeoutError, OSError, h11.ProtocolError):
        raise VerificationFailure("http_unavailable", "The verification endpoint could not be read safely.") from None


async def exchange(reader, writer, authority, path, limit, expected):
    connection = h11.Connection(h11.CLIENT, max_incomplete_event_size=16 * 1024)
    writer.write(connection.send(h11.Request(method="GET", target=path, headers=[
        ("Host", authority), ("Connection", "close"), ("Accept-Encoding", "identity"),
        ("Accept", expected), ("User-Agent", "BugPilot-Verification"),
    ])) + connection.send(h11.EndOfMessage()))
    await writer.drain()
    body = bytearray()
    while True:
        event = connection.next_event()
        if event is h11.NEED_DATA:
            data = await reader.read(8192)
            connection.receive_data(data)
        elif isinstance(event, h11.Response):
            headers = dict(event.headers)
            if event.status_code != 200:
                raise VerificationFailure("unexpected_status", "The proof URL must return HTTP 200 without redirecting.")
            if (headers.get(b"content-type", b"").split(b";", 1)[0].strip().lower() != expected
                    or headers.get(b"content-encoding", b"identity").lower() != b"identity"):
                raise VerificationFailure("unexpected_content", "The proof URL returned an unexpected content type or encoding.")
            if int(headers.get(b"content-length", b"0")) > limit:
                raise VerificationFailure("response_too_large", "The verification response exceeded the size limit.")
        elif isinstance(event, h11.Data):
            body.extend(event.data)
            if len(body) > limit:
                raise VerificationFailure("response_too_large", "The verification response exceeded the size limit.")
        elif isinstance(event, h11.EndOfMessage):
            return bytes(body)
        else:
            raise VerificationFailure("unexpected_response", "The proof URL returned an unexpected response.")
