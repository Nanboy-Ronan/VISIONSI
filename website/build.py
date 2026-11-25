"""Render the results table into index.html as static HTML.

The numbers come from data/main_table.json (the paper's main table). The table is written
between the TABLE:START and TABLE:END markers so that search and answer-engine crawlers that do
not run JavaScript still see every number. static/js/index.js only switches between the views.

    python website/build.py
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATASETS = ["UMI-VQA", "Super-CLEVR", "EarthReason", "DrivingVQA", "ScreenQA"]
METRICS = ["Acc.", "gIoU", "cIoU"]
START, END = "<!-- TABLE:START -->", "<!-- TABLE:END -->"


def mean(xs):
    return sum(xs) / len(xs)


def views(data):
    """Average over the four models first, then one view per model."""
    avg = {"model": "Average of 4 VLMs", "id": "avg", "groups": []}
    for gi, g in enumerate(data[0]["groups"]):
        rows = []
        for ri, r in enumerate(g["rows"]):
            vals = [mean([m["groups"][gi]["rows"][ri]["vals"][c][0] for m in data]) for c in range(15)]
            rows.append({"name": r["name"], "ours": r["ours"], "vals": vals})
        avg["groups"].append({"group": g["group"], "rows": rows})
    out = [avg]
    for m in data:
        out.append({"model": m["model"], "id": m["model"].lower().replace(".", "").replace("-", ""),
                    "groups": [{"group": g["group"],
                                "rows": [{"name": r["name"], "ours": r["ours"], "vals": [v[0] for v in r["vals"]]}
                                         for r in g["rows"]]} for g in m["groups"]]})
    return out


def with_avg(vals):
    return vals + [mean([vals[d * 3 + k] for d in range(5)]) for k in range(3)]


def marks(rows):
    """best (bold) and second best (underline) per column within one group, on the rounded values"""
    res = [[""] * len(rows[0]) for _ in rows]
    for c in range(len(rows[0])):
        col = [round(r[c] * 10) for r in rows]
        top = sorted(set(col), reverse=True)
        for i, v in enumerate(col):
            res[i][c] = "best" if v == top[0] else ("second" if len(top) > 1 and v == top[1] else "")
    return res


def table(view, hidden):
    h = [f'<table class="res" id="table-{view["id"]}" data-view="{view["id"]}"{" hidden" if hidden else ""}>',
         f'<caption class="sr-only">Main results, {view["model"]}: accuracy, gIoU and cIoU in percent.</caption>',
         '<thead><tr><th></th><th class="name"></th>']
    h += [f'<th colspan="3" class="dsep" scope="colgroup">{d}</th>' for d in DATASETS]
    h.append('<th colspan="3" class="dsep avg" scope="colgroup">Avg.</th></tr><tr><th></th><th class="name" scope="col">Method</th>')
    for i in range(6):
        for k, m in enumerate(METRICS):
            cls = ("dsep" if k == 0 else "") + (" avg" if i == 5 else "")
            h.append(f'<th class="{cls.strip()}" scope="col">{m}</th>')
    h.append("</tr></thead><tbody>")
    for g in view["groups"]:
        full = [with_avg(r["vals"]) for r in g["rows"]]
        mk = marks(full)
        host = "GEPA" if g["group"] == "SI" else "Hyperagents"
        for ri, r in enumerate(g["rows"]):
            cls = " ".join(x for x in ("ours" if r["ours"] else "", "grp-start" if ri == 0 else "") if x)
            h.append(f'<tr class="{cls}">' if cls else "<tr>")
            if ri == 0:
                h.append(f'<td class="grp" rowspan="{len(g["rows"])}">{g["group"]}</td>')
            name = f'VisionSI <span class="on-host">(on {host})</span>' if r["ours"] else r["name"]
            h.append(f'<th class="name" scope="row">{name}</th>')
            for c, v in enumerate(full[ri]):
                cl = [mk[ri][c]] + (["dsep"] if c % 3 == 0 else []) + (["avg"] if c >= 15 else [])
                cl = " ".join(x for x in cl if x)
                h.append(f'<td class="{cl}">{v:.1f}</td>' if cl else f"<td>{v:.1f}</td>")
            h.append("</tr>")
    h.append("</tbody></table>")
    return "".join(h)


def main():
    data = json.loads((HERE / "data" / "main_table.json").read_text())
    vs = views(data)
    tabs = ['<div class="tab-row" id="model-tabs" role="tablist" aria-label="Choose a model">']
    for i, v in enumerate(vs):
        tabs.append(f'<button class="tab-btn{" is-active" if i == 0 else ""}" type="button" role="tab" '
                    f'aria-selected="{"true" if i == 0 else "false"}" aria-controls="table-{v["id"]}" '
                    f'data-view="{v["id"]}">{v["model"]}</button>')
    tabs.append("</div>")
    block = "\n".join(["".join(tabs), '<div class="table-scroll" id="results-table">',
                       *[table(v, i > 0) for i, v in enumerate(vs)], "</div>"])
    page = (HERE / "index.html").read_text()
    a, b = page.index(START) + len(START), page.index(END)
    (HERE / "index.html").write_text(page[:a] + "\n" + block + "\n" + page[b:])
    print("table rendered:", ", ".join(v["model"] for v in vs))


if __name__ == "__main__":
    main()
