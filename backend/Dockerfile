FROM python:3.13-slim AS base
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1
WORKDIR /app

COPY pyproject.toml ./
COPY munshi ./munshi
RUN pip install --upgrade pip && pip install .

RUN useradd --create-home --uid 10001 munshi && mkdir -p /data && chown munshi /data
USER munshi
ENV MUNSHI_DATA_DIR=/data
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://localhost:8000/healthz').status==200 else 1)"
CMD ["uvicorn", "munshi.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers"]
