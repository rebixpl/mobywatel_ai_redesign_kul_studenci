#!/usr/bin/env python3
"""Lokalny tryb audytu pobranego prototypu, bez modeli i bez Keychain."""
import os
import sys
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'koncepcja_ze_strony_konkursu/mobywatel-ai/serwer'))

# Nie ufamy odziedziczonym ustawieniom ścieżki plików statycznych/logów.
os.environ.pop('MOCKUP', None)
import server

# Tylko w pamięci procesu audytu. Żadnych zmian w dostarczonym kodzie.
server.k = lambda name: None
server.agent.klucz = lambda name, env: None
server.LOG = str(ROOT / 'dokumentacja/dowody/runtime-agent.jsonl')
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8790

if __name__ == '__main__':
    print('AUDYT: scenariusze bez kluczy API i bez odczytu Keychain.', flush=True)
    print('http://127.0.0.1:%d/aplikacja?osoba=marta' % port, flush=True)
    try:
        server.ThreadingHTTPServer(('127.0.0.1', port), server.H).serve_forever()
    except KeyboardInterrupt:
        print('\nZatrzymano serwer audytu.')
