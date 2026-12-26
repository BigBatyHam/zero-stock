# Lowdown

A rare-answer trivia game for two to six players, on laptops or phones.
Play: https://bigbatyham.github.io/zero-stock/lowdown/

`index.html` is the whole game, built from `source/`. To change answers, edit the `source/lists*.txt` files, then run `npm install`, `python3 data.py` and `python3 build.py` in `source/` and copy `dist/web.html` here as `index.html`, along with `dist/version.txt`.

Players connect through two free public MQTT relays (EMQX and HiveMQ). Messages are encrypted with a key made from the game code.
