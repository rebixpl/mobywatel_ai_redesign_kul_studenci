#!/usr/bin/env python3
"""Sprawdza lokalne odnośniki, dowody i integralność analizowanych źródeł."""
import csv
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
DOC = ROOT / 'dokumentacja'
errors = []
links = 0
for source in [ROOT / 'README.md', *DOC.rglob('*.md')]:
    for target in re.findall(r'\[[^\]]*\]\(([^)]+)\)', source.read_text(encoding='utf-8')):
        if re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*://', target) or target.startswith('#'):
            continue
        relative = unquote(target.split('#')[0].strip('<>'))
        if not relative:
            continue
        path = (source.parent / relative).resolve()
        links += 1
        if not path.exists():
            errors.append('%s -> %s' % (source.relative_to(ROOT), target))

json_count = 0
for source in (DOC / 'dowody').glob('*.json'):
    json.loads(source.read_text(encoding='utf-8'))
    json_count += 1

shots = sorted((DOC / 'dowody/zrzuty').glob('*.jpg'))
for source in shots:
    data = source.read_bytes()
    if not (data.startswith(b'\xff\xd8') and data.endswith(b'\xff\xd9')):
        errors.append('Niepoprawny JPEG: ' + source.name)

inventory = json.loads((DOC / 'dowody/inwentarz-prototypu.json').read_text(encoding='utf-8'))
checked = 0
for item in inventory['file_inventory']:
    path = ROOT / 'koncepcja_ze_strony_konkursu/mobywatel-ai' / item['path']
    if not path.exists() or len(path.read_bytes()) != item['bytes']:
        errors.append('Zmieniony rozmiar źródła prototypu: ' + item['path'])
    if item.get('sha256'):
        checked += 1
        if hashlib.sha256(path.read_bytes()).hexdigest() != item['sha256']:
            errors.append('Zmieniony SHA prototypu: ' + item['path'])

github_checked = 0
with (DOC / 'dowody/repo-fajfer-sha256.tsv').open(encoding='utf-8') as stream:
    for item in csv.DictReader(stream, delimiter='\t'):
        path = ROOT / 'materialy_zrodlowe/fajfer-mObywatel' / item['path']
        github_checked += 1
        if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest() != item['sha256']:
            errors.append('Niezgodna kopia GitHuba: ' + item['path'])

http = json.loads((DOC / 'dowody/runtime-http.json').read_text(encoding='utf-8'))
if not http.get('passed'):
    errors.append('Brak udanego sprawdzenia HTTP')
result = {'passed': not errors, 'local_links': links, 'json_files': json_count,
          'screenshots': len(shots), 'dom_snapshots': len(list((DOC / 'dowody').glob('[0-9][0-9]-*.txt'))),
          'prototype_files_with_sha256': checked, 'github_files_with_sha256': github_checked,
          'http_checks': len(http['checks']), 'errors': errors}
print(json.dumps(result, ensure_ascii=False, indent=2))
raise SystemExit(0 if not errors else 1)
