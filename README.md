# label-sheet-layouts

Exact geometry for common **Avery®-compatible label sheets** (5160, 5163, 5167, L7160 and more) as one JSON file: page size, label size, corner radius, top/left margin and column/row pitch, in **inches, millimetres and PDF points**.

Use it to generate printable label PDFs (reportlab, pdf-lib, jsPDF, PDFKit…), to draw an alignment test sheet, or to check a layout you measured yourself.

> Avery® is a registered trademark of its owner. This project is not affiliated with, endorsed by or sponsored by Avery. Label numbers are used only to identify sheets with a compatible layout.

## Layouts

| Code | Type | Paper | Grid | Label size |
|---|---|---|---|---|
| 5160 | Address labels | Letter | 3 × 10 = 30 | 66.7 × 25.4 mm |
| 5260 | Address labels | Letter | 3 × 10 = 30 | 66.7 × 25.4 mm |
| 8160 | Address labels | Letter | 3 × 10 = 30 | 66.7 × 25.4 mm |
| 18160 | Address labels | Letter | 3 × 10 = 30 | 66.7 × 25.4 mm |
| 94200 | Rectangle labels | Letter | 3 × 10 = 30 | 66.7 × 25.4 mm |
| 5161 | Address labels | Letter | 2 × 10 = 20 | 101.6 × 25.4 mm |
| 5162 | Address labels | Letter | 2 × 7 = 14 | 101.6 × 33.9 mm |
| 5163 | Shipping labels | Letter | 2 × 5 = 10 | 101.6 × 50.8 mm |
| 5164 | Shipping labels | Letter | 2 × 3 = 6 | 101.6 × 84.7 mm |
| 5165 | Full-sheet labels | Letter | 1 × 1 = 1 | 215.9 × 279.4 mm |
| 5167 | Return address labels | Letter | 4 × 20 = 80 | 44.5 × 12.7 mm |
| 5195 | Return address labels | Letter | 4 × 15 = 60 | 44.5 × 16.8 mm |
| 22805 | Square labels | Letter | 4 × 6 = 24 | 38.1 × 38.1 mm |
| L7160 | Address labels | A4 | 3 × 7 = 21 | 63.5 × 38.1 mm |
| L7163 | Address labels | A4 | 2 × 7 = 14 | 99.1 × 38.1 mm |
| L7651 | Mini labels | A4 | 5 × 13 = 65 | 38.1 × 21.2 mm |

Each entry also lists `sameLayoutAs`: other product codes that Avery's own template pages describe as using the same template (for example 5160 ↔ 5260, 8160, 18160…).

## Data format

```json
{
  "id": "avery-5160",
  "code": "5160",
  "title": "Address labels, 1\" × 2-5/8\", 30 per sheet",
  "paper": "US Letter (8.5\" × 11\")",
  "columns": 3, "rows": 10, "perSheet": 30,
  "nativeUnit": "in",
  "inches":      { "page": {"w": 8.5, "h": 11}, "label": {"w": 2.625, "h": 1, "cornerRadius": 0.1},
                   "margin": {"top": 0.5, "left": 0.188}, "pitch": {"x": 2.75, "y": 1} },
  "millimetres": { "...": "same fields in mm" },
  "points":      { "...": "same fields in PDF points (1 in = 72 pt)" },
  "sameLayoutAs": ["5260", "8160", "18160", "..."]
}
```

All positions are measured from the **top-left corner** of the sheet:

- `margin.left` / `margin.top`: sheet edge to the first label's edge.
- `pitch.x` / `pitch.y`: distance from one label's left (top) edge to the next one's. The gap between labels is `pitch - label size`.
- Label *i* (column `c`, row `r`, zero-based) starts at `x = margin.left + c × pitch.x`, `y = margin.top + r × pitch.y`.

## Example: label positions in JavaScript

```js
import data from './layouts.json' with { type: 'json' };

const l = data.layouts.find((x) => x.code === '5160').points;
const boxes = [];
for (let r = 0; r < 10; r++)
  for (let c = 0; c < 3; c++)
    boxes.push({ x: l.margin.left + c * l.pitch.x, y: l.margin.top + r * l.pitch.y, w: l.label.w, h: l.label.h });
// PDF libraries usually put y = 0 at the bottom: use pageHeight - y - h there.
```

## Example: a 5160 sheet with Python + reportlab

```python
import json
from reportlab.pdfgen import canvas

L = next(x for x in json.load(open("layouts.json"))["layouts"] if x["code"] == "5160")
p = L["points"]
c = canvas.Canvas("labels.pdf", pagesize=(p["page"]["w"], p["page"]["h"]))
names = ["Ada Lovelace\n12 Analytical St\nLondon"] * L["perSheet"]
for i, text in enumerate(names):
    col, row = i % L["columns"], i // L["columns"]
    x = p["margin"]["left"] + col * p["pitch"]["x"]
    y = p["page"]["h"] - (p["margin"]["top"] + row * p["pitch"]["y"]) - p["label"]["h"]
    t = c.beginText(x + 9, y + p["label"]["h"] - 16)
    for line in text.split("\n"):
        t.textLine(line)
    c.drawText(t)
c.save()
```

Print at **Actual size / 100 %** (turn off "Fit to page"): a 3 % scale shifts the right-hand column of a 5160 sheet by about 1/4".

## Sources and accuracy

- US Letter layouts were measured from Avery's own blank PDF templates (label outlines read from the PDFs); each entry's `source` field names the file.
- A4 layouts come from published manufacturer template data (label size, margins and pitch in mm) and were cross-checked against the [gLabels](https://github.com/j-evins/glabels-qt) template database.
- Printers differ by up to about 1 mm. Always print one test page on plain paper and hold it against a label sheet before printing a batch.

Found a wrong number or want a layout added? Open an issue with the product code and a link to the manufacturer's template.

## Want to skip the code?

[Kitforge Labs label maker](https://kitforge-labels.pages.dev) is a free browser-based tool built on this data: paste or upload an address list (CSV/Excel), mail-merge it onto any of these layouts and download an exact-size PDF. Nothing is uploaded; it runs in your browser.

## License

Code and data: MIT. Geometry measurements are facts; reuse them freely.

`generate.mjs` regenerates `layouts.json` from the label maker's source (`products/label-maker/src/js/layouts.js` in the Kitforge monorepo).
