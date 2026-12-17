import json
import re

from munshi import warehouse
from munshi.agent import Agent

CITY_SQL = (
    "SELECT st.city, SUM(sa.revenue) AS revenue FROM sales sa JOIN stores st "
    "ON sa.store_id = st.store_id GROUP BY st.city ORDER BY revenue DESC"
)
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.\w+")


def j(sql):
    return json.dumps({"sql": sql})


def nodes(result):
    return [s.node for s in result.steps]


def test_happy_path(retail_db, embedder, make_llm):
    llm = make_llm(j(CITY_SQL), "Mangaluru leads on revenue.")
    seen_steps = []
    agent = Agent(llm, embedder, retail_db, on_step=seen_steps.append)
    r = agent.ask("Which city sells the most?", thread_id="t1")
    assert r.error is None
    assert r.answer == "Mangaluru leads on revenue."
    assert "LIMIT" in r.sql.upper()
    assert r.result.columns == ["city", "revenue"] and r.result.rows
    assert r.chart == {"type": "bar", "x": "city", "y": "revenue"}
    assert nodes(r) == ["retrieve_schema", "write_sql", "guard_sql", "run_sql", "make_chart", "answer", "verify"]
    assert all(s.ms >= 0 for s in r.steps)
    assert [s.node for s in seen_steps] == nodes(r)
    json.dumps(r.to_dict())
    # the SQL prompt is grounded in the retrieved schema
    assert "sales" in llm.seen[0] and "revenue" in llm.seen[0]


def test_line_chart_for_dates(retail_db, embedder, make_llm):
    sql = "SELECT sale_date, SUM(revenue) AS revenue FROM sales GROUP BY sale_date ORDER BY sale_date"
    r = Agent(make_llm(j(sql), "Up and to the right."), embedder, retail_db).ask("Daily revenue?", "t")
    assert r.chart == {"type": "line", "x": "sale_date", "y": "revenue"}


def test_fenced_json_and_no_chart_for_single_value(retail_db, embedder, make_llm):
    fenced = '```json\n{"sql": "SELECT COUNT(*) AS n FROM sales"}\n```'
    r = Agent(make_llm(fenced, "There are many sales."), embedder, retail_db).ask("How many sales?", "t")
    assert r.error is None and r.chart is None
    assert r.result.columns == ["n"]


def test_self_corrects_bad_sql(retail_db, embedder, make_llm):
    llm = make_llm(j("SELECT SUM(revenu) AS total FROM sales"), j("SELECT SUM(revenue) AS total FROM sales"), "Done.")
    r = Agent(llm, embedder, retail_db).ask("Total revenue?", "t")
    assert r.error is None and r.answer == "Done."
    assert "fix_sql" in nodes(r)
    assert "revenu" in llm.seen[1]  # the fix prompt shows the database error


def test_unsafe_sql_is_never_run(retail_db, embedder, make_llm):
    before = warehouse.run_readonly(retail_db, "SELECT COUNT(*) FROM sales").rows[0][0]
    llm = make_llm(j("DELETE FROM sales"), j("DROP TABLE sales"), j("TRUNCATE sales"))
    r = Agent(llm, embedder, retail_db).ask("Clean up my sales table", "t")
    assert r.error and "unsafe" in r.error.lower()
    assert r.result is None and r.answer
    assert "run_sql" not in nodes(r)
    assert len(llm.seen) == 3  # first try + two repairs, then it stops without another call
    assert warehouse.run_readonly(retail_db, "SELECT COUNT(*) FROM sales").rows[0][0] == before


def test_small_talk_skips_sql(retail_db, embedder, make_llm):
    llm = make_llm(json.dumps({"sql": None, "reply": "Hi! Ask me anything about your sales."}))
    r = Agent(llm, embedder, retail_db).ask("hello", "t")
    assert r.answer == "Hi! Ask me anything about your sales."
    assert r.sql is None and r.error is None
    assert "run_sql" not in nodes(r)


def test_memory_is_per_thread(retail_db, embedder, make_llm):
    llm = make_llm(j(CITY_SQL), "Mangaluru.", j(CITY_SQL), "Udupi.", j(CITY_SQL), "Mysuru.")
    agent = Agent(llm, embedder, retail_db)
    agent.ask("Which city sells the most?", "t1")
    agent.ask("And the least?", "t1")
    assert "Which city sells the most?" in llm.seen[2] and "Mangaluru." in llm.seen[2]
    agent.ask("Top city?", "t2")
    assert "Which city sells the most?" not in llm.seen[4]


def test_no_personal_data_reaches_the_llm(retail_db, embedder, make_llm):
    llm = make_llm(j("SELECT city, COUNT(*) AS n FROM customers GROUP BY city"), "Spread across cities.")
    Agent(llm, embedder, retail_db).ask("Where are my customers?", "t")
    assert not any(EMAIL.search(p) for p in llm.seen)


def test_stream_emits_steps_then_final(retail_db, embedder, make_llm):
    agent = Agent(make_llm(j(CITY_SQL), "Mangaluru."), embedder, retail_db)
    events = list(agent.stream("Which city sells the most?", "t9"))
    assert all(e["type"] == "step" for e in events[:-1])
    assert events[-1]["type"] == "final"
    assert events[-1]["result"]["answer"] == "Mangaluru."
    assert [e["node"] for e in events[:-1]] == [
        "retrieve_schema", "write_sql", "guard_sql", "run_sql", "make_chart", "answer", "verify"
    ]


def test_second_repair_rescues_a_broken_query(retail_db, embedder, make_llm):
    bad = "SELECT nope FROM sales"
    llm = make_llm(j(bad), j(bad), j(CITY_SQL), "Mangaluru leads.")
    r = Agent(llm, embedder, retail_db).ask("Which city sells the most?", "t")
    assert r.answer == "Mangaluru leads." and r.result is not None
    assert nodes(r).count("fix_sql") == 2


def test_answer_language_follows_setting_then_script():
    from munshi.agent.prompts import answer_language

    assert answer_language("which city sold most?", "kn") == "Kannada"
    assert answer_language("ಅತಿ ಹೆಚ್ಚು ಮಾರಾಟ?", None) == "Kannada"
    assert answer_language("सबसे ज़्यादा बिक्री?", "mr") == "Marathi"
    assert answer_language("sabse zyada kya bika?", None) is None  # mirror Hinglish
    assert answer_language("top items", "en") is None


def test_language_reaches_both_prompts(retail_db, embedder, make_llm):
    llm = make_llm(j(CITY_SQL), "ಮಂಗಳೂರು.")
    Agent(llm, embedder, retail_db).ask("Which city sells the most?", "t", language="kn")
    assert "in Kannada" in llm.seen[0] and "in Kannada" in llm.seen[1]
