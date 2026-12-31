"""Build a TRON3D v1 container. The public reader is a deterrent, not DRM."""

from base64 import b64encode
from pathlib import Path
import gzip
import hashlib
import json
import os
import struct

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

HEADER = b"TRON3D\x01\x00"


def write_model(folder: Path, placements, meshes: bytes):
    # Preserve the original placement numbers. Pad for aligned typed array reads.
    transforms = json.dumps(placements, separators=(",", ":")).encode("ascii")
    payload = struct.pack("<I", len(transforms)) + transforms
    payload += bytes(-len(payload) % 4) + meshes
    key = AESGCM.generate_key(bit_length=256)
    nonce = os.urandom(12)
    compressed = gzip.compress(payload, compresslevel=4, mtime=0)
    sealed = AESGCM(key).encrypt(nonce, compressed, HEADER)
    # Authenticate and compare the round trip before replacing either asset.
    if gzip.decompress(AESGCM(key).decrypt(nonce, sealed, HEADER)) != payload:
        raise ValueError("TRON3D round trip failed")
    container = HEADER + nonce + sealed
    # ASCII transport also works from a local folder without fetch or a server.
    transport = b'document.currentScript.tron3d="' + b64encode(container) + b'";\n'
    (folder / "elite.tron3d.js").write_bytes(transport)
    # Public viewer configuration for this edition, not a server secret.
    edition = {
        "revision": nonce.hex(),
        "material": b64encode(key).decode("ascii"),
        "integrity": "sha384-" + b64encode(hashlib.sha384(transport).digest()).decode(),
    }
    (folder / "edition.js").write_text("const edition = " + json.dumps(edition) + ";\n")
