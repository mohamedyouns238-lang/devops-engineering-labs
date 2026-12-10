const express = require('express');
const { trace } = require('@opentelemetry/api');

const PORT = Number(process.env.PORT || 3000);
const BACKEND = process.env.BACKEND_URL || 'http://127.0.0.1:3001';
const app = express();

async function forward(backendPath, res) {
  const traceId = trace.getActiveSpan()?.spanContext().traceId;
  try {
    // OpenTelemetry adds the W3C `traceparent` header to this call automatically.
    const upstream = await fetch(BACKEND + backendPath, { signal: AbortSignal.timeout(5000) });
    const body = await upstream.json();
    if (!upstream.ok) {
      console.log(`[gateway] ${backendPath} failed status=${upstream.status} trace_id=${traceId}`);
      return res.status(502).json({ error: 'backend request failed', traceId });
    }
    console.log(`[gateway] ${backendPath} ok trace_id=${traceId}`);
    res.json({ ...body, traceId });
  } catch (err) {
    console.log(`[gateway] ${backendPath} unreachable (${err.name}) trace_id=${traceId}`);
    res.status(502).json({ error: 'backend unreachable', traceId });
  }
}

app.get('/products', (req, res) => forward('/catalog', res));
app.get('/checkout', (req, res) => forward('/reserve', res));

app.listen(PORT, '127.0.0.1', () => console.log(`[gateway] http://127.0.0.1:${PORT}`));
