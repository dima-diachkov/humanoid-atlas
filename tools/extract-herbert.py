"""Rebuild the reduced Figure 14B data. See docs/knee-validation.md for provenance."""
import hashlib
from pathlib import Path
from collections import defaultdict
import sys
import pdfplumber
import numpy as np

if hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest() != "7f5f9402880bab0611afd1b54f672de022ecc9bd22722ac53fdd4422688a3522":
    raise ValueError("Check the paper version and axis calibration before extracting.")

with pdfplumber.open(sys.argv[1],pages=[18]) as pdf:
    curves = pdf.pages[0].curves

def series(color, low, high, y0, factor):
    buckets = defaultdict(list)
    for curve in curves:
        if curve["stroking_color"] == color and low <= curve["top"] and curve["bottom"] <= high:
            for x, y in curve["pts"]:
                buckets[round(x, 4)].append((y - y0) * factor)
    xs = sorted(buckets)
    return (np.array(xs) - 71.902) * 50 / (540.786 - 71.902), np.array([np.mean(buckets[x]) for x in xs])

angle = series((0, 1, 0), 283, 348, 347.3, -100 / (347.3 - 283.444))
torque = series((0, 0, 1), 460, 525, 482.1, 90 / (524.682 - 460.828))

# Use the centre cycle. Figure 14B uses negative knee torque during extension.
times = np.linspace(18.3, 34.3, 321)
for xs, _ in (angle, torque):
    assert xs[0] <= times[0] and xs[-1] >= times[-1]
    assert np.diff(xs[(xs >= times[0]) & (xs <= times[-1])]).max() < .15
pairs = zip(np.interp(times, *angle), np.interp(times, *torque))
rows = [f"  [{q:.2f}, {tau:.2f}]," for q, tau in pairs]
target = Path(__file__).resolve().parents[1] / "src/data/herbertTrace.ts"
target.write_text(
    "// Pierce & Cheng (2015), Fig. 14B, CC BY 4.0. Digitized and sign-adjusted.\n"
    "// See docs/knee-validation.md and tools/extract-herbert.py. Degrees, extension N·m.\n"
    "export const start = 18.3;\nexport const interval = 0.05;\n"
    "export const trace: [number, number][] = [\n" + "\n".join(rows) + "\n];\n",
    encoding="utf-8",
)
