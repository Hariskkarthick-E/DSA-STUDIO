"""Verify the committed reference catalogue against its files (no external input needed)."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "content" / "reference"
entries = json.loads((root / "catalogue.json").read_text(encoding="utf-8"))["entries"]
ids = set()
files = set()
for entry in entries:
    assert entry["id"] not in ids, entry["id"]
    ids.add(entry["id"])
    assert entry["kind"] in {"problem", "template", "note"}
    assert entry["blocks"], entry["id"]
    for block in entry["blocks"]:
        path = (root / block["path"]).resolve()
        assert path.is_relative_to(root.resolve()), path
        assert path not in files, path
        files.add(path)
        raw = path.read_bytes()
        assert raw.strip(), path
        assert hashlib.sha256(raw).hexdigest() == block["sha256"], path
        raw.decode("utf-8")
assert {p.resolve() for p in root.rglob("*") if p.suffix in {".cpp", ".txt"}} == files
print(f"PASS: {len(entries)} entries, {len(files)} unchanged reference files")
