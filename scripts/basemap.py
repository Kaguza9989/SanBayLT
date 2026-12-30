import json
import urllib.parse
import urllib.request

q = '[out:json][timeout:25];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary)$"](10.60,106.75,11.08,107.24);way["waterway"="river"](10.60,106.75,11.08,107.24);way["aeroway"~"^(runway|aerodrome)$"](10.60,106.75,11.08,107.24););out geom;'
url = "https://overpass-api.de/api/interpreter?" + urllib.parse.urlencode({"data": q})
req = urllib.request.Request(
    url, headers={"User-Agent": "AeroLink student research local GIS sample 1.0"}
)
r = json.load(urllib.request.urlopen(req, timeout=60))
data = [
    [
        w["tags"].get("highway")
        or w["tags"].get("waterway")
        or w["tags"].get("aeroway"),
        [[round(p["lat"], 5), round(p["lon"], 5)] for p in w["geometry"]],
    ]
    for w in r["elements"]
]
print(r["osm3s"], len(data))
with open("frontend/public/roads.json", "w") as f:
    json.dump(data, f, separators=(",", ":"))
