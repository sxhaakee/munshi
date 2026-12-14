from munshi import warehouse
from munshi.schema_index import SchemaIndex


def test_index_covers_every_column(retail_db, embedder):
    profiles = warehouse.list_tables(retail_db)
    idx = SchemaIndex(embedder)
    idx.build(profiles)
    assert len(idx.docs) == sum(len(p.columns) for p in profiles)
    assert all(d.table and d.column and d.text for d in idx.docs)


def test_search_returns_best_match_first(retail_db, embedder):
    idx = SchemaIndex(embedder)
    idx.build(warehouse.list_tables(retail_db))
    target = idx.docs[3]
    hits = idx.search(target.text, k=4)
    assert len(hits) == 4
    assert hits[0] == target


def test_pii_samples_never_in_docs(retail_db, embedder):
    idx = SchemaIndex(embedder)
    idx.build(warehouse.list_tables(retail_db))
    assert not any("@" in d.text for d in idx.docs)
