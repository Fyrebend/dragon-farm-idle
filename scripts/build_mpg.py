# Builds mpg/<year>.json from the EPA's vehicles.csv (fueleconomy.gov).
# Each year file: {"Make": [[model, version, combined, city, highway], ...], ...}
import csv, json, os, sys
from collections import defaultdict

src = sys.argv[1]
by_year = defaultdict(lambda: defaultdict(list))
with open(src, newline="", encoding="utf-8", errors="replace") as f:
    for r in csv.DictReader(f):
        try:
            comb = int(float(r["comb08"]))
        except (ValueError, KeyError):
            continue
        if comb <= 0:
            continue
        cyl = (r.get("cylinders") or "").strip()
        displ = (r.get("displ") or "").strip()
        parts = [r.get("trany", "").strip(), f"{cyl} cyl" if cyl else "", f"{displ} L" if displ else ""]
        version = ", ".join(p for p in parts if p)
        by_year[r["year"]][r["make"].strip()].append(
            [r["model"].strip(), version, comb, int(float(r["city08"])), int(float(r["highway08"]))])

os.makedirs("mpg", exist_ok=True)
for year, makes in by_year.items():
    out = {m: sorted(set(map(tuple, rows))) for m, rows in sorted(makes.items())}
    with open(f"mpg/{year}.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
print("years:", len(by_year))
