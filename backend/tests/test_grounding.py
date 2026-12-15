"""Answers may only state figures and names that are in the query result."""

from __future__ import annotations

import json

from munshi.agent import Agent
from munshi.grounding import fallback_answer, format_indian, verify_answer
from munshi.warehouse import QueryResult

R = QueryResult(
    columns=["city", "revenue"],
    rows=[["Bengaluru", 324042.0], ["Mangaluru", 290115.5], ["Udupi", 68730.0]],
    truncated=False,
)


def j(sql, **extra):
    return json.dumps({"sql": sql, **extra})


def test_indian_grouping_lakh_and_rounding_are_accepted():
    text = (
        "**Bengaluru** leads with **₹3,24,042** (about ₹3.24 lakh). Mangaluru follows with ₹2,90,115.50, "
        "roughly ₹2.9 lakh, and Udupi has ₹68,730 (₹68.7k)."
    )
    rep = verify_answer(text, R, "which city sold most?")
    assert rep.ok, rep.unsupported
    assert rep.checked >= 7


def test_invented_figures_are_caught():
    rep = verify_answer("Bengaluru made ₹5,00,000, up 18% from last year.", R)
    assert set(rep.unsupported) == {"5,00,000", "18%"}


def test_invented_name_in_bold_is_caught():
    rep = verify_answer("**Delhi** leads with ₹3,24,042.", R)
    assert rep.unsupported == ["Delhi"]


def test_list_numbers_counts_and_names_with_digits_are_fine():
    r = QueryResult(["product_name", "units"], [["Sona Masoori Rice 5kg", 120], ["Coconut Oil 1L", 98]], False)
    text = "Top 2 products:\n\n1. **Sona Masoori Rice 5kg** – 120 units\n2. Coconut Oil 1L – 98 units"
    assert verify_answer(text, r, "top 2 products by units").ok


def test_years_and_months_from_dates_are_allowed():
    r = QueryResult(["month", "revenue"], [["2026-11", 52000.0]], False)
    assert verify_answer("In November 2026 you sold ₹52,000.", r).ok


def test_percentage_present_in_result_is_allowed():
    r = QueryResult(["store", "return_rate"], [["Udupi", 0.0812]], False)
    assert verify_answer("Udupi's return rate is 8.12%.", r).ok


def test_format_indian():
    assert format_indian(324042) == "3,24,042"
    assert format_indian(12345678.5, 2) == "1,23,45,678.50"
    assert format_indian(999) == "999"


def test_fallback_answer_is_a_table_of_real_rows():
    text = fallback_answer(R)
    assert "| city | revenue |" in text and "₹3,24,042" in text and "₹68,730" in text


# ---------- in the agent ----------
CITY_SQL = (
    "SELECT st.city, SUM(sa.revenue) AS revenue FROM sales sa JOIN stores st "
    "ON sa.store_id = st.store_id GROUP BY st.city ORDER BY revenue DESC"
)


def _verify_detail(res):
    return next(s.detail for s in res.steps if s.node == "verify")


def test_agent_repairs_a_hallucinated_answer(retail_db, embedder, make_llm):
    llm = make_llm(j(CITY_SQL), "Mangaluru leads with ₹9,99,999.", "Mangaluru leads.")
    res = Agent(llm, embedder, retail_db).ask("Which city sells the most?", "t")
    assert res.answer == "Mangaluru leads."
    d = _verify_detail(res)
    assert d["status"] == "repaired" and "9,99,999" in d["removed"]
    assert "NOT in the query result" in llm.seen[-1]


def test_agent_falls_back_to_real_rows_when_model_keeps_inventing(retail_db, embedder, make_llm):
    llm = make_llm(j(CITY_SQL), "Profit was ₹7,77,777.", "Profit was ₹8,88,888.")
    res = Agent(llm, embedder, retail_db).ask("Which city sells the most?", "t")
    assert "7,77,777" not in res.answer and "8,88,888" not in res.answer
    assert res.answer.startswith("Here is exactly what your data shows")
    assert _verify_detail(res)["status"] == "fallback"


def test_empty_result_is_answered_without_the_model(retail_db, embedder, make_llm):
    sql = (
        "SELECT st.city, SUM(sa.revenue) AS revenue FROM sales sa JOIN stores st "
        "ON sa.store_id = st.store_id WHERE st.city = 'Delhi' GROUP BY st.city"
    )
    llm = make_llm(j(sql, note="Filtered to Delhi."), "Delhi made ₹1,00,000.")
    res = Agent(llm, embedder, retail_db).ask("Sales in Delhi?", "t")
    assert "no matching records" in res.answer and "1,00,000" not in res.answer
    assert "Filtered to Delhi." in res.answer
    assert len(llm.seen) == 1  # the answer model was never asked
