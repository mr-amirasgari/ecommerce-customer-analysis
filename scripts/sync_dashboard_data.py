from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
JSON_PATH = ROOT / "dashboard" / "data" / "dashboard_data.json"
JS_PATH = ROOT / "dashboard" / "data" / "dashboard_data.js"

payload = json.loads(JSON_PATH.read_text(encoding="utf-8"))
JS_PATH.write_text(
    "window.DASHBOARD_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + ";",
    encoding="utf-8"
)
print(f"Synced {len(payload.get('products', []))} products to {JS_PATH}")
