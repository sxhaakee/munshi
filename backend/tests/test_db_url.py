from munshi.db import normalize_database_url


def test_bare_postgres_urls_use_psycopg3():
    assert normalize_database_url("postgres://u:p@h:5432/d") == "postgresql+psycopg://u:p@h:5432/d"
    assert normalize_database_url("postgresql://u:p@h/d") == "postgresql+psycopg://u:p@h/d"


def test_other_urls_untouched():
    for url in ("postgresql+psycopg://u@h/d", "sqlite:///./data/munshi.db"):
        assert normalize_database_url(url) == url
