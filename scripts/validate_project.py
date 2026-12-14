from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
RAW_PATH = ROOT / "data" / "raw" / "output_clustered.json"
DATA_PATH = ROOT / "dashboard" / "data" / "dashboard_data.json"
JS_PATH = ROOT / "dashboard" / "data" / "dashboard_data.js"

raw = json.loads(RAW_PATH.read_text(encoding="utf-8"))
data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
raw_products = raw["roberahservice.com"]["product"]
products = data["products"]
kpis = data["kpis"]

assert len(raw_products) == 1833
assert len(products) == 1833
assert kpis["total_products"] == 1833
assert kpis["positive_price_products"] == 1264
assert kpis["zero_price_products"] == 340
assert kpis["missing_price_products"] == 229
assert kpis["available_products"] == 702
assert kpis["confirmed_available_products"] == 456
assert len(data["analysis"]["duplicate_audit"]["groups"]) == 71
assert data["analysis"]["duplicate_audit"]["repeated_title_rows"] == 205
assert data["analysis"]["duplicate_audit"]["excess_rows_beyond_one_per_group"] == 134

js_text = JS_PATH.read_text(encoding="utf-8")
assert js_text.startswith("window.DASHBOARD_DATA = ")
assert '"total_products":1833' in js_text

print("PROJECT VALIDATION: PASSED")
print(f"Raw products: {len(raw_products)}")
print(f"Dashboard products: {len(products)}")
print(f"Overall price tests: {len(data['analysis']['overall_price_tests'])}")
print(f"Within-category tests: {len(data['analysis']['within_category_tests'])}")
print(f"Duplicate-title groups: {len(data['analysis']['duplicate_audit']['groups'])}")
