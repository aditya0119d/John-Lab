# jtr-lab backend image
# Builds the ACTUAL John the Ripper Jumbo binary from source (openwall/john,
# bleeding-jumbo branch) so the platform never simulates or fakes cracking.

FROM python:3.11-slim AS jtr-builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    git \
    libssl-dev \
    zlib1g-dev \
    libgmp-dev \
    libpcap-dev \
    yasm \
    pkg-config \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Pin a specific commit in production once Phase 7 integration testing is
# complete; tracking bleeding-jumbo is acceptable for local development only.
RUN git clone --depth 1 -b bleeding-jumbo https://github.com/openwall/john /opt/john-src

WORKDIR /opt/john-src/src
RUN ./configure && make -s clean && make -sj"$(nproc)"

# ---------------------------------------------------------------------------

FROM python:3.11-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    libssl3 \
    libpcap0.8 \
    && rm -rf /var/lib/apt/lists/*

# Copy only the built JtR run/ directory (binary + required data files), not
# the full source tree, to keep the final image lean.
COPY --from=jtr-builder /opt/john-src/run /opt/john/run

RUN useradd --create-home --shell /usr/sbin/nologin jtrlab
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN mkdir -p /tmp/jtr-lab && chown -R jtrlab:jtrlab /app /tmp/jtr-lab /opt/john

ENV JTR_BINARY=/opt/john/run/john \
    JTR_WORDLIST_DIR=/app/wordlists \
    JTR_EXERCISE_DIR=/app/exercises \
    JTR_TEMP_DIR=/tmp/jtr-lab \
    PYTHONUNBUFFERED=1

USER jtrlab

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/api/health')" || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
