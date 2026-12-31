#!/usr/bin/env python3
"""Builds the Chrome and Firefox packages from the shared source."""
import json
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def load(name):
    return json.loads((ROOT / 'manifests' / f'{name}.json').read_text(encoding='utf-8'))


for target in ('chrome', 'firefox'):
    manifest = {**load('base'), **load(target)}
    out = ROOT / 'dist' / target
    shutil.rmtree(out, ignore_errors=True)
    shutil.copytree(ROOT / 'src', out, ignore=shutil.ignore_patterns('.DS_Store'))
    shutil.copy(ROOT / 'LICENSE', out)
    text = json.dumps(manifest, indent=2, ensure_ascii=False) + '\n'
    (out / 'manifest.json').write_text(text, encoding='utf-8')
    package = ROOT / 'dist' / f'hoverprice-{target}-{manifest["version"]}.zip'
    with zipfile.ZipFile(package, 'w', zipfile.ZIP_DEFLATED) as z:
        for file in sorted(out.rglob('*')):
            if file.is_file():
                z.write(file, file.relative_to(out).as_posix())
    print('Built', package.relative_to(ROOT))
