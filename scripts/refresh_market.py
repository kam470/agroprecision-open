"""Update public poultry wholesale references from DANE's weekly annex.

Never invent prices, infer a farm-gate price or replace the last good file on failure.
Requires Python 3.11+ and openpyxl. No credentials or farm records are read.
"""
import datetime as dt
import html
import io
import json
import math
from pathlib import Path
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data" / "market-prices.json"
HOSTS = {"www.dane.gov.co", "dane.gov.co"}
PREFIX = "/files/operaciones/SIPSA/"
BASE = "https://www.dane.gov.co"
LISTING = BASE + "/index.php/estadisticas-por-tema/agropecuario/sistema-de-informacion-de-precios-sipsa/mayoristas-boletin-semanal-1/boletin-mayorista-semanal-"
FILENAME = re.compile(r"anex-SIPSASemanal-(\d{1,2})([a-z]{3,4})(\d{1,2})([a-z]{3,4})-(\d{4})\.xlsx", re.I)
MONTHS = dict(zip(("ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"), range(1,13)))
TARGETS = {"pollo entero fresco sin visceras":"fresh", "pollo entero congelado sin visceras":"frozen"}

def normalized(value):
    if value is None:
        return ""
    value = str(value).strip().lower()
    return " ".join("".join(c for c in unicodedata.normalize("NFKD", value) if not unicodedata.combining(c)).split())

def product(value):
    key = re.sub(r"\s*\(continuacion\)\s*$", "", normalized(value))
    return TARGETS.get(key)

def period(url):
    m = FILENAME.fullmatch(urllib.parse.urlparse(url).path.rsplit("/",1)[-1])
    if not m:
        raise ValueError("Unknown DANE annex filename")
    a, am, b, bm, yr = m.groups()
    end = dt.date(int(yr), MONTHS[bm.lower()[:3]], int(b))
    start = dt.date(int(yr) - (MONTHS[am.lower()[:3]] > end.month), MONTHS[am.lower()[:3]], int(a))
    if not 4 <= (end-start).days <= 7:
        raise ValueError("Unexpected weekly period")
    return start, end

def trusted(url, annex=False):
    p = urllib.parse.urlparse(url)
    return p.scheme == "https" and p.hostname in HOSTS and (not annex or (p.path.startswith(PREFIX) and FILENAME.fullmatch(p.path.rsplit("/",1)[-1])))

def download(url, max_bytes, annex=False):
    if not trusted(url, annex):
        raise ValueError("Non-DANE URL")
    req = urllib.request.Request(url, headers={"User-Agent":"AgroPrecisionOpen/0.5.1 (public DANE SIPSA market data)"})
    with urllib.request.urlopen(req, timeout=35) as response:
        if not trusted(response.geturl(), annex):
            raise ValueError("Unexpected redirect")
        content = response.read(max_bytes+1)
    if len(content) > max_bytes:
        raise ValueError("Source exceeds size limit")
    return content

def annex_links(page, listing, today):
    urls = set()
    for href in re.findall(r'href\s*=\s*["\']([^"\']+)["\']', page, flags=re.I):
        u = urllib.parse.urljoin(listing, html.unescape(href))
        if not trusted(u, True):
            continue
        try:
            _, end = period(u)
            if end <= today:
                urls.add(u)
        except (ValueError, KeyError):
            continue
    return sorted(urls, key=lambda u: period(u)[1], reverse=True)

def price(value):
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, (float,int)):
        n = float(value)
    elif isinstance(value, str):
        s=value.strip().replace(" ","")
        # Accept plain integers or unambiguous Colombian thousands notation.
        if re.fullmatch(r"\d{1,3}(?:\.\d{3})+(?:,\d+)?",s):
            s=s.replace(".","").replace(",",".")
        elif re.fullmatch(r"\d+(?:,\d+)?",s):
            s=s.replace(",",".")
        else:
            return None
        n=float(s)
    else:
        return None
    return n if math.isfinite(n) and 100 <= n <= 1000000 else None

def header(row):
    names=[normalized(v) for v in row]
    def find(pattern):
        return next((i for i,x in enumerate(names) if re.fullmatch(pattern,x)),None)
    low=find(r"(?:precio\s+)?minimo(?:\s*\([^)]*\))?(?:\s+kg)?")
    high=find(r"(?:precio\s+)?maximo(?:\s*\([^)]*\))?(?:\s+kg)?")
    mid=find(r"(?:precio\s+)?(?:medio|promedio)(?:\s*\([^)]*\))?(?:\s+kg)?")
    if None in (low,high,mid):
        return None
    combined=find(r"productos?\s+y\s+mercados?")
    prod=find(r"productos?|articulos?|nombre del producto")
    plaza=find(r"mercados?(?: mayoristas?)?|plazas?|fuentes?")
    if combined is None and (prod is None or plaza is None):
        return None
    return (combined,prod,plaza,low,mid,high)

def extract(rows):
    """Only extract exact target product headings with three valid price columns."""
    indices=None
    current=None
    records=[]
    pending_header=None
    for row in rows:
        # DANE weekly annex uses a merged parent heading "Pesos por kilogramo"
        # above separate minimum, maximum and mean column labels.
        labels=[normalized(v) for v in row]
        if any(x in ("producto","productos") for x in labels) and any(x in ("mercado mayorista","mercados mayoristas","mercado","mercados") for x in labels) and "pesos por kilogramo" in labels:
            pending_header=row
            indices=None
            current=None
            continue
        if pending_header is not None:
            width=max(len(row),len(pending_header))
            merged=tuple((row[i] if i<len(row) and normalized(row[i]) else pending_header[i] if i<len(pending_header) else None) for i in range(width))
            pending_header=None
            new=header(merged)
            if new:
                indices=new
                current=None
                continue
        new=header(row)
        if new:
            indices=new
            current=None
            continue
        if indices is None:
            continue
        combined,prod,plaza,low,mid,high=indices
        def get(i):
            return row[i] if i is not None and i<len(row) else None
        lo,av,hi=[price(get(i)) for i in (low,mid,high)]
        has_prices=all(x is not None for x in (lo,av,hi))
        if combined is not None:
            raw=get(combined)
            if not normalized(raw):
                continue
            if not has_prices:
                # A non-price row is a new product heading or note. Never carry
                # the old product across an unrecognised heading.
                current=product(raw)
                continue
            market=str(raw).strip()
        else:
            raw=get(prod)
            if normalized(raw):
                current=product(raw)
            place=get(plaza)
            if not normalized(place):
                continue
            market=str(place).strip()
        if not current or not has_prices or not lo<=av<=hi:
            continue
        if normalized(market).startswith(("total","promedio","fuente","nota","precio")) or product(market) or len(market)>200:
            continue
        if len(market)<3:
            continue
        records.append({"channel":current,"place":market,"mean":av,"min":lo,"max":hi})
    return records

def combine(sheets):
    found={}
    for rows in sheets:
        for r in extract(rows):
            k=(r["channel"],normalized(r["place"]))
            if k in found and any(found[k][v]!=r[v] for v in ("min","mean","max")):
                raise ValueError("Conflicting duplicate prices")
            found[k]=r
    rows=sorted(found.values(),key=lambda r:(r["channel"],r["place"]))
    # Fail closed if a changed annex layout only yields a fragment of the dataset.
    if any(sum(r["channel"]==c for r in rows)<3 for c in ("fresh","frozen")):
        raise ValueError("Could not verify at least three distinct plazas for each product")
    return rows

def main():
    from openpyxl import load_workbook
    today=dt.datetime.now(ZoneInfo("America/Bogota")).date()
    previous=json.loads(OUTPUT.read_text(encoding="utf-8"))
    candidates=[]
    for year in [today.year] + ([today.year-1] if today.month==1 else []):
        listing=LISTING+str(year)
        page=download(listing,3_000_000).decode("utf-8",errors="replace")
        candidates.extend(annex_links(page,listing,today))
    if not candidates:
        raise RuntimeError("No published weekly annex found")
    url=max(candidates,key=lambda u:period(u)[1])
    start,end=period(url)
    prior=dt.date.fromisoformat(previous["periodEnd"])
    if end<prior:
        raise RuntimeError("Official listing is older than cached data")
    if end==prior and previous["sourceUrl"]==url:
        print("Already current:",end)
        return
    content=download(url,15_000_000,annex=True)
    if content[:2]!=b"PK":
        raise ValueError("Not an XLSX workbook")
    book=load_workbook(io.BytesIO(content),read_only=True,data_only=True)
    try:
        rows=combine(sheet.iter_rows(values_only=True) for sheet in book.worksheets)
    except ValueError:
        # Diagnostics only for the public DANE workbook, never local farm data.
        for sheet in book.worksheets:
            sample=[]
            for i,row in enumerate(sheet.iter_rows(values_only=True)):
                if i<13:
                    sample.append((i+1,tuple(str(v)[:100] for v in row[:15])))
                if any(product(v) for v in row):
                    sample.append(("target",i+1,tuple(str(v)[:100] for v in row[:15])))
                    break
            print("Workbook layout:",sheet.title,sample,flush=True)
        raise
    finally:
        book.close()
    payload={"periodStart":start.isoformat(),"periodEnd":end.isoformat(),"source":"DANE–SIPSA · anexo semanal (extracción automática)", "sourceUrl":url,"officialUrl":LISTING+str(end.year),"rows":rows}
    temp=OUTPUT.with_suffix(".tmp")
    temp.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    temp.replace(OUTPUT)
    print("Updated",len(rows),"references for",end)

if __name__=="__main__":
    try:
        main()
    except Exception as exc:
        print("Market update failed; last valid snapshot retained:",str(exc),file=sys.stderr)
        sys.exit(1)
