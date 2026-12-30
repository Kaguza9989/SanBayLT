FROM python:3.12-slim
ENV PYTHONUTF8=1 PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
RUN apt-get update && apt-get install --no-install-recommends -y fonts-dejavu-core libgomp1 libstdc++6 && rm -rf /var/lib/apt/lists/*
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt && useradd -m -u 10001 runner
COPY backend /app/backend
USER runner
EXPOSE 8100
CMD ["python","-m","uvicorn","backend.main:app","--host","0.0.0.0","--port","8100","--no-access-log"]
