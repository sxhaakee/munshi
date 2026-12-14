# Rules for coding agents working in this repo

- Read `SPEC.md` first. It defines the product, the agent graph and the exact public interfaces.
- Backend lives in `backend/`. Python 3.13 virtualenv at `backend/.venv` already has every dependency installed: use `backend/.venv/bin/python` and `backend/.venv/bin/pytest`. **Do not pip install anything, do not create another venv, do not edit `pyproject.toml` dependencies.**
- Tests in `backend/tests/` are the contract. **Never edit, delete or skip a test file.** Make the code satisfy them.
- Run tests with: `cd backend && .venv/bin/pytest -q`
- Tests must stay offline: no network calls in library code paths exercised by tests (Gemini is only constructed in `munshi/llm.py`, which tests don't import).
- Style: typed Python, dataclasses for value types, small functions, docstrings on public functions, no print statements (use `structlog`/`logging`). Ruff-clean at line length 110.
- Security is a feature: DuckDB must be opened `read_only=True` for every query path; never put PII sample values into prompts or schema docs; never build SQL by string concatenation from user input except the sanitised table names in ingestion.
- Do not touch files outside this repository. Do not run git commands.
