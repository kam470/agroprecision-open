"""Download verified, licensed reference photos and produce small local WebP copies.
No farm records are accessed. Original attribution and license remain in the manifest.
All six downloads must succeed before replacing any existing assets.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlparse
from hashlib import md5
from PIL import Image, ImageOps
import io
import json
import tempfile
import time

ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/"assets"/"breeds-manifest.json"
OUT=ROOT/"assets"/"breeds"
MAX=12*1024*1024

def get(item):
    filename=item["file"]
    h=md5(filename.encode("utf-8")).hexdigest()
    expected=f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{filename}"
    if item["url"]!=expected:
        raise ValueError("Unverified source path: "+filename)
    req=Request(expected,headers={"User-Agent":"AgroPrecisionOpen/0.5.3 (licensed reference assets; https://github.com/kam470/agroprecision-open)"})
    with urlopen(req,timeout=45) as response:
        if urlparse(response.geturl()).hostname!="upload.wikimedia.org":
            raise ValueError("Unexpected photo host")
        data=response.read(MAX+1)
    if len(data)>MAX:
        raise ValueError("Photo exceeds size limit")
    with Image.open(io.BytesIO(data)) as photo:
        image=ImageOps.exif_transpose(photo).convert("RGB")
        image.thumbnail((1050,1050),Image.Resampling.LANCZOS)
        if min(image.size)<150:
            raise ValueError("Unexpected image dimensions")
        return image

def main():
    rows=json.loads(MANIFEST.read_text(encoding="utf-8"))
    with tempfile.TemporaryDirectory() as folder:
        stage=Path(folder)
        for item in rows:
            image=get(item)
            target=stage/(item["id"]+".webp")
            image.save(target,"WEBP",quality=82,method=4)
            print("Prepared",item["id"],image.size,target.stat().st_size,flush=True)
            time.sleep(.3)
        OUT.mkdir(parents=True,exist_ok=True)
        for path in stage.glob("*.webp"):
            (OUT/path.name).write_bytes(path.read_bytes())

if __name__=="__main__":
    main()
