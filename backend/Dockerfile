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
HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://localhost:%s/healthz' % __import__('os').environ.get('PORT','8000')).status==200 else 1)"
# Hosts like Render set $PORT; defaults to 8000 for docker compose.
CMD ["sh", "-c", "exec uvicorn munshi.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'"]
