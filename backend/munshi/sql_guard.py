"""AST-based SQL safety guard using sqlglot's DuckDB dialect."""

from __future__ import annotations

import sqlglot
from sqlglot import exp
from sqlglot.errors import ErrorLevel, ParseError, UnsupportedError

_FORBIDDEN_FUNC_PREFIXES = (
    "read_",
    "parquet_",
    "csv_",
    "json_",
    "iceberg_",
    "delta_",
    "sqlite_",
    "postgres_",
    "mysql_",
    "http_",
    "s3_",
    "azure_",
    "gcs_",
)

_FORBIDDEN_FUNCS = {
    "glob",
    "sniff_csv",
    "query",
    "query_table",
    "duckdb_secrets",
    "duckdb_settings",
    "duckdb_extensions",
    "duckdb_databases",
    "duckdb_tables",
    "duckdb_columns",
    "duckdb_views",
    "duckdb_functions",
    "pragma_version",
    "current_setting",
    "set_config",
    "getenv",
    "load_extension",
    "install_extension",
    "attach",
    "copy",
    "export_database",
    "import_database",
}

_QUERY_TYPES = (exp.Select, exp.Union, exp.Intersect, exp.Except)


class UnsafeSQL(Exception):
    """Raised when a SQL statement fails safety, schema, or PII validation."""

    def __init__(self, reason: str) -> None:
        self.reason = reason
        super().__init__(reason)


def _func_name(node: exp.Expression) -> str:
    if isinstance(node, exp.Anonymous):
        return str(node.this).lower()
    if isinstance(node, exp.Func):
        return node.sql_name().lower()
    return ""


def _check_forbidden_nodes(tree: exp.Expression) -> None:
    for node in tree.walk():
        if isinstance(node, (exp.Into, exp.Lock)):
            raise UnsafeSQL("Unsupported SQL clause in SELECT query")
        if isinstance(node, exp.ReadCSV):
            raise UnsafeSQL("File-reading expressions are not allowed")
        if isinstance(node, (exp.Func, exp.Anonymous)):
            fname = _func_name(node)
            if fname in _FORBIDDEN_FUNCS or fname.startswith(_FORBIDDEN_FUNC_PREFIXES):
                raise UnsafeSQL(f"Function '{fname}' is not allowed")


def _extract_direct_table_sources(
    select: exp.Select,
    allowed_tables: set[str],
    cte_names: set[str],
) -> tuple[dict[str, str], set[str]]:
    sources: list[exp.Expression] = []
    from_clause = select.args.get("from_")
    if isinstance(from_clause, exp.From) and from_clause.this is not None:
        sources.append(from_clause.this)
    for join in select.args.get("joins") or []:
        if isinstance(join, exp.Join) and join.this is not None:
            sources.append(join.this)

    alias_map: dict[str, str] = {}
    base_tables: set[str] = set()
    for src in sources:
        if not isinstance(src, exp.Table):
            continue
        if not isinstance(src.this, exp.Identifier):
            raise UnsafeSQL("Table-valued functions or file paths are not allowed in FROM/JOIN")
        if src.catalog or src.db:
            raise UnsafeSQL("Qualified catalog or schema table references are not allowed")
        tname = src.name.lower()
        if tname in cte_names:
            continue
        if tname not in allowed_tables:
            raise UnsafeSQL(f"Unknown or disallowed table: '{src.name}'")
        alias = (src.alias_or_name or tname).lower()
        alias_map[alias] = tname
        base_tables.add(tname)

    return alias_map, base_tables


def _iter_select_scope_nodes(node: exp.Expression):
    """Yield AST nodes within the current Select scope without entering nested queries or WITH."""
    yield node
    for child in node.iter_expressions():
        if isinstance(child, (*_QUERY_TYPES, exp.With, exp.CTE)):
            continue
        yield from _iter_select_scope_nodes(child)


def _iter_child_queries(node: exp.Expression):
    """Yield immediate nested query expressions inside a Select (excluding its With clause)."""
    for child in node.iter_expressions():
        if isinstance(child, (exp.With, exp.CTE)):
            continue
        if isinstance(child, _QUERY_TYPES):
            yield child
        else:
            yield from _iter_child_queries(child)


def _validate_query(
    node: exp.Expression,
    allowed_tables: set[str],
    pii_columns: dict[str, set[str]],
    cte_names: set[str],
    outer_alias_map: dict[str, str],
    outer_tables: set[str],
) -> None:
    active_ctes = set(cte_names)
    with_clause = node.args.get("with_")
    if isinstance(with_clause, exp.With):
        is_recursive = bool(with_clause.args.get("recursive"))
        for cte in with_clause.expressions:
            if not isinstance(cte, exp.CTE) or cte.this is None:
                continue
            cte_alias = cte.alias_or_name.lower()
            cte_scope = active_ctes | {cte_alias} if is_recursive else active_ctes
            _validate_query(
                cte.this,
                allowed_tables,
                pii_columns,
                cte_scope,
                outer_alias_map,
                outer_tables,
            )
            active_ctes.add(cte_alias)

    if isinstance(node, (exp.Union, exp.Intersect, exp.Except)):
        for branch in (node.this, node.expression):
            if branch is not None:
                _validate_query(
                    branch,
                    allowed_tables,
                    pii_columns,
                    active_ctes,
                    outer_alias_map,
                    outer_tables,
                )
        return

    if not isinstance(node, exp.Select):
        raise UnsafeSQL("Only SELECT queries are allowed")

    local_alias_map, local_tables = _extract_direct_table_sources(node, allowed_tables, active_ctes)
    scope_alias_map = {**outer_alias_map, **local_alias_map}
    scope_tables = outer_tables | local_tables
    scope_pii = set().union(*(pii_columns.get(t, set()) for t in scope_tables)) if scope_tables else set()

    for item in _iter_select_scope_nodes(node):
        if isinstance(item, exp.Table):
            # Ensure no unexpected Table outside FROM/JOIN escaped validation.
            if not isinstance(item.this, exp.Identifier):
                raise UnsafeSQL("Table-valued functions or file paths are not allowed")
            if item.catalog or item.db:
                raise UnsafeSQL("Qualified catalog or schema table references are not allowed")
            tname = item.name.lower()
            if tname not in active_ctes and tname not in allowed_tables:
                raise UnsafeSQL(f"Unknown or disallowed table: '{item.name}'")
        elif isinstance(item, exp.Star):
            if isinstance(item.parent, exp.Count):
                continue
            if isinstance(item.parent, exp.Column) and item.parent.table:
                tbl_ref = item.parent.table.lower()
                base = scope_alias_map.get(tbl_ref)
                if base and pii_columns.get(base):
                    raise UnsafeSQL(f"SELECT * is not allowed on table '{base}' containing PII")
            elif any(pii_columns.get(t) for t in local_tables):
                raise UnsafeSQL("SELECT * is not allowed on tables containing PII")
        elif isinstance(item, exp.Column):
            if isinstance(item.this, exp.Star):
                continue
            col_name = item.name.lower()
            if item.table:
                base = scope_alias_map.get(item.table.lower())
                if base and col_name in pii_columns.get(base, set()):
                    raise UnsafeSQL(f"PII column '{base}.{col_name}' cannot be accessed")
            elif col_name in scope_pii:
                raise UnsafeSQL(f"PII column '{col_name}' cannot be accessed")

    for child_query in _iter_child_queries(node):
        _validate_query(
            child_query,
            allowed_tables,
            pii_columns,
            active_ctes,
            scope_alias_map,
            scope_tables,
        )


def _clamp_limit(tree: exp.Expression, max_rows: int) -> None:
    limit_node = tree.args.get("limit")
    if isinstance(limit_node, exp.Limit) and isinstance(limit_node.expression, exp.Literal):
        lit = limit_node.expression
        if not lit.is_string:
            try:
                value = int(str(lit.this))
                if 0 < value <= max_rows:
                    return
            except ValueError:
                pass
    tree.set("limit", exp.Limit(expression=exp.Literal.number(max_rows)))


def guard(
    sql: str,
    allowed_tables: set[str],
    pii_columns: dict[str, set[str]],
    max_rows: int = 1000,
) -> str:
    """Validate a SQL string as a single safe DuckDB SELECT query and clamp its LIMIT."""
    if not sql or not sql.strip():
        raise UnsafeSQL("Empty SQL query")

    try:
        parsed = sqlglot.parse(sql, read="duckdb")
    except ParseError as exc:
        raise UnsafeSQL(f"SQL syntax error: {exc}") from exc

    statements = [stmt for stmt in parsed if stmt is not None]
    if len(statements) != 1:
        raise UnsafeSQL("Exactly one SQL statement is required")

    tree = statements[0]
    if not isinstance(tree, _QUERY_TYPES):
        raise UnsafeSQL("Only SELECT queries are allowed")

    _check_forbidden_nodes(tree)

    allowed_lower = {t.lower() for t in allowed_tables}
    pii_lower = {tbl.lower(): {c.lower() for c in cols} for tbl, cols in pii_columns.items()}

    _validate_query(
        tree,
        allowed_tables=allowed_lower,
        pii_columns=pii_lower,
        cte_names=set(),
        outer_alias_map={},
        outer_tables=set(),
    )
    _clamp_limit(tree, max_rows)
    try:
        # RAISE, not the default WARN: a lossy rewrite (e.g. Postgres to_char with a format
        # string) would otherwise run a different query than the model wrote and return a
        # wrong answer silently. Raising sends it to fix_sql instead.
        return tree.sql(dialect="duckdb", unsupported_level=ErrorLevel.RAISE)
    except UnsupportedError as exc:
        raise UnsafeSQL(f"Unsupported in DuckDB: {exc}. Use DuckDB functions such as strftime().") from exc
