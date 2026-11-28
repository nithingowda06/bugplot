import asyncio
import socket

import pytest

from app.core.network_security import VerificationFailure, destination, public_address
from app.services import dns_verification_service as dns, secure_http_service as http
from app.services import verification_service as verification


@pytest.mark.parametrize("address", ["127.0.0.1", "10.0.0.1", "169.254.169.254", "168.63.129.16", "::1",
                                     "fe80::1", "::ffff:8.8.8.8", "64:ff9b::a00:1", "ff02::1"])
def test_network_policy_rejects_internal_and_transition_addresses(address):
    with pytest.raises(VerificationFailure):
        public_address(address)


def test_standard_ports_and_public_ipv6():
    assert public_address("2606:4700:4700::1111") == "2606:4700:4700::1111"
    with pytest.raises(VerificationFailure):
        destination("https://example.com:8443")


class Writer:
    def write(self, data):
        self.request = data

    async def drain(self):
        pass

    def close(self):
        self.closed = True


@pytest.mark.asyncio
async def test_pinned_connection_preserves_tls_identity_and_host(monkeypatch):
    writer = Writer()

    async def fake_addresses(host):
        assert host == "example.com"
        return ["8.8.8.8"]

    async def fake_connect(host, port, **options):
        assert host == "8.8.8.8" and port == 443
        assert options["flags"] == socket.AI_NUMERICHOST
        assert options["server_hostname"] == "example.com" and options["ssl"].check_hostname
        reader = asyncio.StreamReader()
        reader.feed_data(b"HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: 2\r\n\r\nok")
        reader.feed_eof()
        return reader, writer

    monkeypatch.setattr(http, "addresses", fake_addresses)
    monkeypatch.setattr(http.asyncio, "open_connection", fake_connect)
    assert await http.fetch_proof("https://example.com", file=True) == b"ok"
    assert b"GET /.well-known/bugpilot-verification.txt HTTP/1.1" in writer.request
    assert b"Host: example.com" in writer.request and writer.closed


@pytest.mark.asyncio
@pytest.mark.parametrize(("response", "code"), [
    (b"HTTP/1.1 302 Found\r\nLocation: https://example.org/\r\nContent-Length: 0\r\n\r\n", "unexpected_status"),
    (b"HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: 99\r\n\r\n", "response_too_large"),
    (b"HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nTransfer-Encoding: chunked\r\n\r\n5\r\n12345\r\n0\r\n\r\n", "response_too_large"),
    (b"HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: 0\r\n\r\n", "unexpected_content"),
])
async def test_http_response_is_bounded(response, code):
    reader = asyncio.StreamReader()
    reader.feed_data(response)
    reader.feed_eof()
    with pytest.raises(VerificationFailure) as result:
        await http.exchange(reader, Writer(), "example.com", "/", 4, b"text/plain")
    assert result.value.code == code


@pytest.mark.asyncio
async def test_mixed_dns_answers_fail_closed(monkeypatch):
    from types import SimpleNamespace

    async def fake_resolve(name, kind, **kwargs):
        return [SimpleNamespace(address="8.8.8.8" if kind == "A" else "::1")]

    monkeypatch.setattr(dns, "resolve", fake_resolve)
    with pytest.raises(VerificationFailure) as result:
        await dns.addresses("example.com")
    assert result.value.code == "unsafe_destination"


@pytest.mark.asyncio
async def test_timeout_is_safe(monkeypatch):
    async def fake_addresses(host):
        raise TimeoutError("internal resolver details")

    monkeypatch.setattr(http, "addresses", fake_addresses)
    with pytest.raises(VerificationFailure, match="could not be read safely"):
        await http.fetch_proof("https://example.com", file=False)


@pytest.mark.asyncio
async def test_txt_split_records(monkeypatch):
    from types import SimpleNamespace

    async def fake_resolve(name, kind):
        assert name == "_bugpilot-verification.example.com" and kind == "TXT"
        return [SimpleNamespace(strings=(b"unrelated",)),
                SimpleNamespace(strings=(b"bugpilot-verification=", b"proof"))]

    monkeypatch.setattr(dns, "resolve", fake_resolve)
    assert await dns.txt_tokens("https://example.com") == [b"proof"]


@pytest.mark.asyncio
@pytest.mark.parametrize(("method", "body", "expected"), [
    ("file", b"bugpilot-verification=proof\n", True),
    ("file", b"bugpilot-verification=proof\n\n", False),
    ("meta", b'<html><head><meta name="bugpilot-verification" content="proof"></head></html>', True),
    ("meta", b'<html><head></head><body><meta name="bugpilot-verification" content="proof"></body></html>', False),
    ("meta", b'<html><head><template><meta name="bugpilot-verification" content="proof"></template></head></html>', False),
])
async def test_http_proof_parsing(monkeypatch, method, body, expected):
    async def fake_fetch(origin, *, file):
        return body

    monkeypatch.setattr(verification, "fetch_proof", fake_fetch)
    digest = verification.token_hash(b"proof")
    if expected:
        await verification.check_proof(method, "https://example.com", digest)
    else:
        with pytest.raises(VerificationFailure):
            await verification.check_proof(method, "https://example.com", digest)
