#!/usr/bin/env python3
"""Writes docs/index.html from page.html, with the code from examples/ so the page and the tested files cannot differ."""
import html, pathlib, re
here = pathlib.Path(__file__).parent
page = (here / "page.html").read_text()
page = re.sub(r"\{\{(.+?)\}\}", lambda m: f'<div class="code"><p class="name">{m[1]}</p><pre><code>{html.escape((here.parent / m[1]).read_text().rstrip(), quote=False)}</code></pre></div>', page)
page = page.replace("<!--toc-->", "".join(f"<b>{m[1]}</b>" if m[1] else f'<a href="#{m[2]}">{m[3]}</a>' for m in re.finditer(r'<!--group (.+?)-->|<h2 id="(.+?)">(.+?)</h2>', page)))
(here / "index.html").write_text(page)
