# kindling.build

The home page and developer docs for Kindling (`Nexus/kindling`). Plain files, nothing to install.

- `index.html`, `live.js`, `style.css`: the home page. It reads the chain from the public nodes.
- `docs/page.html`: the docs. Run `python3 docs/build.py` after changing it or `examples/`.
- `examples/`: the code shown in the docs.
- `chain/kindling.json`: the settings the chain was started with.
- `vendor/lattice-sdk.js`: Lattice's SDK, copied from lattice.build, for the address lookup.
