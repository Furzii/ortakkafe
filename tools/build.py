#!/usr/bin/env python3
"""src/ -> www/index.html. Kaynaklar: shell.html (oyun arayüzü ve stiller), lobby.html (oda ekranı), game.js (oyun)."""
import pathlib, subprocess, sys
R = pathlib.Path(__file__).resolve().parent.parent / 'src'
out = (R / 'shell.html').read_text()
out = out.replace('<!--LOBBY-->', (R / 'lobby.html').read_text() + (R / 'chat.html').read_text(), 1).replace('/*GAME*/', (R / 'game.js').read_text(), 1)
dst = R.parent / 'www' / 'index.html'
dst.write_text(out)
chk = subprocess.run(['node', '--check', str(R / 'game.js')], capture_output=True, text=True)
if chk.returncode:
    sys.exit('game.js sözdizimi hatası:\n' + chk.stderr)
print('www/index.html yazıldı:', len(out), 'bayt')
