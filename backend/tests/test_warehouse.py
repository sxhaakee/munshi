import io
import json

import duckdb
import pytest
from openpyxl import Workbook

from munshi import warehouse
from munshi.demo_data import make_retail_csvs


def test_demo_data_shape():
    csvs = make_retail_csvs()
    assert set(csvs) == {"stores", "products", "sales", "returns", "customers"}
    assert make_retail_csvs(seed=7) == make_retail_csvs(seed=7)  # deterministic
    header = csvs["sales"].decode().splitlines()[0].split(",")
    for col in ["sale_id", "sale_date", "store_id", "product_id", "customer_id", "quantity", "revenue"]:
        assert col in header


def test_ingest_profiles_tables(retail_db):
    tables = {t.name: t for t in warehouse.list_tables(retail_db)}
    assert {"stores", "products", "sales", "returns", "customers"} <= set(tables)
    assert tables["sales"].row_count >= 1000
    assert "revenue" in [c.name for c in tables["sales"].columns]


def test_pii_columns_detected(retail_db):
    customers = {t.name: t for t in warehouse.list_tables(retail_db)}["customers"]
    cols = {c.name: c for c in customers.columns}
    assert cols["email"].pii and cols["phone"].pii
    assert not cols["city"].pii
    assert cols["email"].samples == []  # never keep samples of personal data
    assert cols["city"].samples  # non-PII columns keep a few samples


def test_pii_detected_from_values_not_just_names(tmp_path):
    db = tmp_path / "w.duckdb"
    prof = warehouse.ingest_csv(db, "contacts", b"who,contact\nAsha,asha@example.com\nRavi,ravi@example.com\n")
    assert {c.name: c.pii for c in prof.columns}["contact"] is True


def test_table_name_sanitized(tmp_path):
    db = tmp_path / "w.duckdb"
    prof = warehouse.ingest_csv(db, "My Sales 2026!", b"a,b\n1,2\n")
    assert prof.name == "my_sales_2026"
    assert warehouse.sanitize_table_name("123 Orders") == "t_123_orders"


def test_ingest_replaces_existing_table(tmp_path):
    db = tmp_path / "w.duckdb"
    warehouse.ingest_csv(db, "t", b"a\n1\n2\n3\n")
    prof = warehouse.ingest_csv(db, "t", b"a\n1\n")
    assert prof.row_count == 1


def test_ingest_xlsx(tmp_path):
    wb = Workbook()
    ws = wb.active
    ws.append(["item", "qty"])
    ws.append(["pen", 3])
    ws.append(["book", 5])
    buf = io.BytesIO()
    wb.save(buf)
    prof = warehouse.ingest_file(tmp_path / "w.duckdb", "stock", "stock.xlsx", buf.getvalue())
    assert prof.row_count == 2
    assert [c.name for c in prof.columns] == ["item", "qty"]


def test_ingest_rejects_unknown_file_type(tmp_path):
    with pytest.raises(ValueError):
        warehouse.ingest_file(tmp_path / "w.duckdb", "x", "x.exe", b"MZ")


def test_run_readonly_truncates_and_serialises(retail_db):
    res = warehouse.run_readonly(retail_db, "SELECT * FROM sales", max_rows=10)
    assert len(res.rows) == 10 and res.truncated is True
    assert "revenue" in res.columns
    json.dumps(res.rows)  # dates/decimals must be JSON-safe


def test_run_readonly_cannot_write(retail_db):
    before = warehouse.run_readonly(retail_db, "SELECT COUNT(*) FROM sales").rows[0][0]
    with pytest.raises(duckdb.Error):
        warehouse.run_readonly(retail_db, "DELETE FROM sales")
    after = warehouse.run_readonly(retail_db, "SELECT COUNT(*) FROM sales").rows[0][0]
    assert before == after
