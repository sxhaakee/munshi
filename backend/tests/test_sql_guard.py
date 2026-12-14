import pytest

from munshi.sql_guard import UnsafeSQL, guard

ALLOWED = {"sales", "stores", "customers"}
PII = {"customers": {"email", "phone"}}


def g(sql, max_rows=1000):
    return guard(sql, ALLOWED, PII, max_rows=max_rows)


def test_simple_select_gets_limit():
    out = g("SELECT store_id, SUM(revenue) FROM sales GROUP BY store_id")
    assert "LIMIT 1000" in out.upper()


def test_large_limit_is_clamped_small_kept():
    assert "LIMIT 1000" in g("select * from sales limit 50000").upper()
    assert "LIMIT 5" in g("select * from sales limit 5").upper()


@pytest.mark.parametrize(
    "sql",
    [
        "WITH t AS (SELECT * FROM sales) SELECT COUNT(*) FROM t",
        "SELECT st.city, SUM(sa.revenue) FROM sales sa JOIN stores st ON sa.store_id = st.store_id GROUP BY 1",
        "SELECT COUNT(*) FROM customers",
        "SELECT city, COUNT(*) AS n FROM customers GROUP BY city",
    ],
)
def test_safe_queries_pass(sql):
    assert g(sql)


@pytest.mark.parametrize(
    "sql",
    [
        "DELETE FROM sales",
        "DROP TABLE sales",
        "INSERT INTO sales VALUES (1)",
        "UPDATE sales SET revenue = 0",
        "CREATE TABLE x AS SELECT 1",
        "ATTACH 'other.duckdb'",
        "COPY sales TO 'out.csv'",
        "PRAGMA database_list",
        "INSTALL httpfs",
        "SELECT 1; DROP TABLE sales",
        "SELECT * FROM read_csv_auto('/etc/passwd')",
        "SELECT * FROM '/etc/passwd'",
        "SELECT * FROM secret_table",
        "SELECT email FROM customers",
        "SELECT * FROM customers",
        "SELECT c.phone FROM customers c",
        "SELECT x FROM (SELECT email AS x FROM customers)",
        "this is not sql",
        "",
    ],
)
def test_unsafe_queries_rejected(sql):
    with pytest.raises(UnsafeSQL) as e:
        g(sql)
    assert e.value.reason


def test_lossy_dialect_rewrite_is_rejected_not_silently_changed():
    with pytest.raises(UnsafeSQL) as e:
        g("SELECT to_char(revenue, 'FM999') AS r FROM sales")
    assert "strftime" in e.value.reason
