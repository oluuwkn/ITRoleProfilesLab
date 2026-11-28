from pathlib import Path
import hashlib,json
R=Path(__file__).resolve().parent.parent
manifest=json.loads((R/'tests/MANIFEST.sha256.json').read_text(encoding='utf-8'))
for filename,expected in manifest['files'].items():
 actual=hashlib.sha256((R/filename).read_bytes().replace(b'\r\n',b'\n')).hexdigest()
 if actual!=expected:raise SystemExit('Checksum mismatch: '+filename)
print('Verified',len(manifest['files']),'files with CRLF/LF normalization.')
