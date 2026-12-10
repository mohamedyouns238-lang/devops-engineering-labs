const express = require('express');
const { trace, SpanStatusCode } = require('@opentelemetry/api');

const PORT = Number(process.env.PORT || 3001);
const DELAY_MS = 1500;
const tracer = trace.getTracer('backend');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const app = express();

let fault = 'none'; // none | delay | error  (affects only the inventory lookup)

// Wraps a unit of work in its own span and records failures on it.
function traced(name, work) {
  return tracer.startActiveSpan(name, async (span) => {
    try {
      return await work(span);
    } catch (err) {
      // Not recordException(): its stack trace contains local file paths (and so the OS user name).
      span.addEvent('exception', { 'exception.type': err.name, 'exception.message': err.message });
      span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
      throw err;
    } finally {
      span.end();
    }
  });
}

app.get('/catalog', async (req, res) => {
  await traced('catalog.read', () => sleep(20));
  res.json({ products: ['keyboard', 'mouse', 'monitor'] });
});

app.get('/reserve', async (req, res) => {
  const traceId = trace.getActiveSpan()?.spanContext().traceId;
  try {
    await traced('order.validate', () => sleep(10));
    await traced('inventory.lookup', async (span) => {
      span.setAttribute('lab.fault_mode', fault);
      await sleep(fault === 'delay' ? DELAY_MS : 30);
      if (fault === 'error') throw new Error('inventory database connection refused (simulated)');
    });
    await traced('price.calculate', () => sleep(15));
    res.json({ reserved: true });
  } catch (err) {
    console.log(`[backend] /reserve error="${err.message}" trace_id=${traceId}`);
    res.status(500).json({ error: 'reservation failed' });
  }
});

// Lab-only switch. The service listens on localhost only.
app.post('/admin/fault/:mode', (req, res) => {
  if (!['none', 'delay', 'error'].includes(req.params.mode)) {
    return res.status(400).json({ error: 'mode must be none, delay or error' });
  }
  fault = req.params.mode;
  console.log(`[backend] fault mode = ${fault}`);
  res.json({ fault });
});

app.listen(PORT, '127.0.0.1', () => console.log(`[backend] http://127.0.0.1:${PORT}`));
