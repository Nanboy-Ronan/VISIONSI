# VisionSI project page

Static project page, deployed to GitHub Pages by `.github/workflows/pages.yml` from this folder only.
The rest of the repository is left for the code.

- `index.html`: the page. Full `<head>` with description, canonical URL, Open Graph and Twitter cards,
  `citation_*` tags and JSON-LD (paper, source code, FAQ).
- `data/main_table.json`: numbers of the main results table, from the paper.
- `build.py`: renders the results table into `index.html` as static HTML, so crawlers that do not run
  JavaScript see every number. Run `python website/build.py` after changing the data.
- `static/`: CSS, the small enhancement script (table tabs, figure zoom, copy BibTeX) and figures.
- `robots.txt`, `sitemap.xml`, `llms.txt`: indexing and a plain-text summary for answer engines.

Preview locally: `python -m http.server -d website 8000`, then open http://127.0.0.1:8000.
