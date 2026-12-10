#!/usr/bin/env python3
"""Add verified bills: python3 tools/add.py new.json [more.json ...]
Each JSON = one bill (or a list). Fields: restaurant, area, date, date_source, total, covers, subtotal,
service, vat, fees, items[{name,qty,price}], source, source_url, image_src (local path), posted, notes.
Validates math, alcohol words, Ramadan words, dedupes vs the site + the user's old folder, copies the image,
rebuilds data.js. Prints ACCEPT/REJECT per bill."""
import json, sys, re, shutil, subprocess, datetime, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BJ = os.path.join(ROOT, "tools/bills.json")
OLD = json.load(open(os.path.join(ROOT, "tools/old_index.json")))
ALC = re.compile(r"\b(wine|beer|champagne|prosecco|(?<!shrimp )(?<!prawn )cocktail|vodka|whisk(e)?y|gin|rum|tequila|sake|soju|cava|rose wine|rosé|spritz|aperol|negroni|margarita|(?<!virgin )(?<!pass )mojito|martini|bourbon|cognac|brandy|lager|ipa|stella|heineken|corona|moet|moët|dom perignon|veuve|petrus|sauvignon|chardonnay|merlot|cabernet|pinot|malbec|shiraz|riesling|bellini|sangria|hennessy|baileys|jagermeister|absolut|grey goose|belvedere|patron|don julio|glenfiddich|macallan|johnnie walker|chivas|bucket of)\b", re.I)
RAM = re.compile(r"\b(suhoor|sohour|iftar|ramadan|سحور|فطور رمضان|إفطار|افطار|رمضان)\b", re.I)
def num(x): return None if x in (None, "") else float(x)
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:40]
bills = json.load(open(BJ))
RAMD={2015:("06-18","07-16"),2016:("06-06","07-05"),2017:("05-27","06-24"),2018:("05-16","06-14"),2019:("05-06","06-03"),2020:("04-24","05-23"),2021:("04-13","05-12"),2022:("04-02","05-01"),2023:("03-23","04-20"),2024:("03-11","04-09"),2025:("03-01","03-29"),2026:("02-18","03-19")}
def in_ram(d):
    try: y=int(d[:4]); return y in RAMD and RAMD[y][0]<=d[5:10]<=RAMD[y][1]
    except Exception: return False
def check(b):
    errs = []
    for k in ("restaurant", "total", "source", "image_src"):
        if not b.get(k): errs.append(f"missing {k}")
    if errs: return errs
    t = num(b["total"]); st = num(b.get("subtotal"))
    if not (600 <= t <= 4000): errs.append(f"total {t} outside 600-4000")
    items = b.get("items") or []
    if len(items) < (1 if b.get("single_item_ok") else 2): errs.append("need full item list")
    isum = sum(num(i.get("price", 0)) or 0 for i in items)  # price = line amount
    if st is not None and items and abs(isum - st) > max(2, st * 0.01) and not b.get("math_note"):
        errs.append(f"items sum {isum:.2f} != subtotal {st}")
    parts = [num(b.get(k)) or 0 for k in ("service", "vat", "fees")]
    base = st if st is not None else isum
    if abs(base + sum(parts) - num(b.get("discount_neg") or 0) - t) > max(2, t * 0.01) and not b.get("math_note"):
        errs.append(f"subtotal {base}+fees {sum(parts):.2f} != total {t} (add math_note if VAT-inclusive)")
    text = " ".join([b.get("notes", "")] + [i.get("name", "") for i in items])
    itext = " ".join(i.get("name", "") for i in items)
    if ALC.search(itext): errs.append(f"alcohol word: {ALC.search(itext).group(0)}")
    if in_ram(b.get("date") or ""): errs.append("date falls in Ramadan")
    if RAM.search(re.sub(r"not ramadan[^.;)]*", "", (text + " " + b.get("restaurant", "")), flags=re.I)): errs.append("Ramadan bill")
    if not os.path.exists(b["image_src"]): errs.append("image_src not found")
    # dedupe vs site
    for o in bills:
        if abs(o["total"] - t) < 0.6 and (o.get("date") == b.get("date") or slug(o["restaurant"]) == slug(b["restaurant"])):
            errs.append(f"duplicate of site bill {o['id']}")
        if b.get("source_url") and o.get("source_url") == b["source_url"] and abs(o["total"] - t) < 0.6:
            errs.append(f"same source as {o['id']}")
    # dedupe vs old folder (OCR index)
    STOP = {"restaurant","restaurants","dubai","cafe","café","grill","kitchen","house","lounge","bistro","steakhouse","branch","mall","the","and","llc","bar","seafood","food"}
    rw = set(w for w in re.findall(r"[a-z]{4,}", b["restaurant"].lower())) - STOP
    for o in OLD:
        if any(abs(a - t) < 0.6 for a in o["amounts"]):
            if (b.get("date") and b["date"] in o["dates"]) or (rw & set(o["words"])):
                errs.append(f"in user's old folder: {o['file']}")
    return errs
added = []
for path in sys.argv[1:]:
    data = json.load(open(path)); data = data if isinstance(data, list) else [data]
    for b in data:
        errs = check(b)
        if errs:
            print("REJECT", b.get("restaurant"), b.get("total"), "|", "; ".join(errs)); continue
        bid = f"{slug(b['restaurant'])}-{b.get('date') or 'nodate'}-{int(round(num(b['total'])))}"
        ext = os.path.splitext(b["image_src"])[1].lower() or ".jpg"
        dest = f"images/{bid}{'.jpg' if ext in ('.png','.jpeg','.webp') else ext}"
        subprocess.run(["sips", "-s", "format", "jpeg", "-Z", "1800", b["image_src"], "--out", os.path.join(ROOT, dest)], capture_output=True)
        rec = {k: v for k, v in b.items() if k not in ("image_src", "discount_neg")}
        rec["notes"] = re.sub(r"\s*(Second evidence frame[^:]*|Zoom crop|Image)?:?\s*/Users/\S+", "", rec.get("notes", "")).strip()
        rec.update(id=bid, image=dest, total=num(b["total"]), alcohol="None on the bill",
                   added=datetime.date.today().isoformat())
        bills.append(rec); added.append(bid); print("ACCEPT", bid)
bills.sort(key=lambda x: x.get("date") or "0000", reverse=True)
json.dump(bills, open(BJ, "w"), indent=1, ensure_ascii=False)
with open(os.path.join(ROOT, "data.js"), "w") as f:
    f.write("// Generated from tools/bills.json by tools/add.py — newest first.\nwindow.INVOICES = ")
    json.dump(bills, f, indent=1, ensure_ascii=False); f.write(";\n")
n34 = sum(1 for x in bills if 3000 <= x["total"] <= 4000); n63 = sum(1 for x in bills if 600 <= x["total"] < 3000)
print(f"TOTAL {len(bills)} bills | 3000-4000: {n34} | 600-3000: {n63} | added now: {len(added)}")
