# Distributed Tracing Across Two Services

Level 3, Task 5. Two Node.js services instrumented with OpenTelemetry, with traces sent to a local Jaeger. Everything runs on your machine.

```
client -> gateway :3000 ------ HTTP + traceparent header ------> backend :3001
          GET /checkout                                          GET /reserve  -> order.validate, inventory.lookup, price.calculate
          GET /products                                          GET /catalog  -> catalog.read
             \__________________ OTLP/HTTP :4318 -> Jaeger (UI :16686) ___________________/
```

## Setup

Requirements: Node.js 20 or later (tested with 22), and Jaeger 2.23.0.

### 1. Start Jaeger (standalone, no Docker)

Download the archive for your OS from https://github.com/jaegertracing/jaeger/releases/tag/v2.23.0, then:

```bash
# Linux (use darwin-arm64 or darwin-amd64 on macOS)
tar -xzf jaeger-2.23.0-linux-amd64.tar.gz
./jaeger-2.23.0-linux-amd64/jaeger
```

```powershell
# Windows PowerShell
tar -xzf jaeger-2.23.0-windows-amd64.tar.gz
.\jaeger-2.23.0-windows-amd64\jaeger.exe
```

Docker alternative (not tested in this lab):

```bash
docker run --rm -p 127.0.0.1:16686:16686 -p 127.0.0.1:4318:4318 jaegertracing/jaeger:2.23.0
```

### 2. Start the services (one terminal each)

```bash
npm ci
npm run backend
```

```bash
npm run gateway
```

### 3. Generate traces

```bash
npm run scenario
```

This sends 10 requests to each route in four phases (healthy, delay, error, recovered), prints latency and trace IDs, and writes `evidence/results.json` (overwriting the sample run).

To try faults by hand (use `curl.exe` in PowerShell):

```bash
npm run fault -- delay     # or: error, none
curl http://127.0.0.1:3000/checkout
```

Open http://localhost:16686 and paste the returned `traceId` into "Lookup by Trace ID".

## Filtering by request category (bonus)

Each incoming HTTP span has `request.category` = `checkout`, `browse` or `other`. In Jaeger Search, choose service `gateway` and enter in Attributes (called Tags in some versions):

```
request.category=checkout
```

## Keeping personal data out of telemetry

- Automatic resource detection is off, so OS user name and host name are not recorded.
- Errors are recorded as type and message only. Stack traces are left out because they contain local file paths.
- The routes take no user input. Both services listen on 127.0.0.1.
- Spans do contain the loopback address and the client's user-agent string. For real users, review or drop those.

## Files

| File | Purpose |
|---|---|
| `tracing.js` | OpenTelemetry setup shared by both services |
| `gateway.js`, `backend.js` | The two services |
| `scripts/` | Fault switch and test scenario |
| `evidence/` | Screenshots and results from one run |
| `INCIDENT_ANALYSIS.md` | What the traces showed |
