FROM python:3.12-slim
# Client Docker seul (le moteur est celui de l'hôte, via /var/run/docker.sock)
COPY --from=docker:27-cli /usr/local/bin/docker /usr/local/bin/docker
RUN pip install --no-cache-dir "psycopg[binary]==3.2.*"
WORKDIR /app
COPY provisionneur.py metriques.py api.py .
EXPOSE 9105
ENV PYTHONUNBUFFERED=1
CMD ["python", "/app/provisionneur.py"]
