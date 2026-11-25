# VisionSI project page

Static project page, deployed to GitHub Pages by `.github/workflows/pages.yml` from this folder only.
The rest of the repository is left for the code.

- `index.html`: the page. Full `<head>` with description, canonical URL, Open Graph and Twitter cards,
  `citation_*` tags and JSON-LD (paper, source code, FAQ).
- `data/main_table.json`: numbers of the main results table, from the paper.
- `build.py`: renders the results table into `index.html` as static HTML, so crawlers that do not run
  JavaScript see every number. Run `python website/build.py` after changing the data.
- `static/js/demo-data.js`: data of the interactive demos (training curves, the blur example, the two cases), from the paper's figure sources.
- `static/js/index.js`: the demos (drift chart, blur slider, reliability-weight playground, case explorer), table tabs, figure zoom, copy BibTeX.
- `static/demo/`: images of the demos (the blur frames and the two case images). `static/images/`: paper figures. `static/css/`: style.
- `robots.txt`, `sitemap.xml`, `llms.txt`: indexing and a plain-text summary for answer engines.

Preview locally: `python -m http.server -d website 8000`, then open http://127.0.0.1:8000.
