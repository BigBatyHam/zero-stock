# Blackmail

An online lying and betrayal game for three players, on their own phones.
Play: https://bigbatyham.github.io/zero-stock/blackmail/

`index.html` is the whole game, built from `source/`. To change it, edit `source/src`, then run `npm install` and `python3 build.py` in `source/` and copy `dist/index.html` here.

Phones connect through two free public MQTT relays (EMQX and HiveMQ). Messages are encrypted with a key made from the lobby code.
