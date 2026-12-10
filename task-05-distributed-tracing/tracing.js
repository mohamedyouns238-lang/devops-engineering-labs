// Loaded with `node -r ./tracing.js <service>.js`, before the app imports http/express.
const path = require('node:path');
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http');
const { ExpressInstrumentation, ExpressLayerType } = require('@opentelemetry/instrumentation-express');
const { UndiciInstrumentation } = require('@opentelemetry/instrumentation-undici');

// Bonus: a non-sensitive label, derived from a fixed list of paths (never from user input).
function categoryOf(url = '') {
  if (url.startsWith('/checkout') || url.startsWith('/reserve')) return 'checkout';
  if (url.startsWith('/products') || url.startsWith('/catalog')) return 'browse';
  return 'other';
}

const sdk = new NodeSDK({
  serviceName: path.basename(process.argv[1], '.js'), // "gateway" or "backend"
  // No automatic resource detection: it would record the OS user name and host name.
  autoDetectResources: false,
  // Defaults to http://localhost:4318/v1/traces (override: OTEL_EXPORTER_OTLP_ENDPOINT).
  traceExporter: new OTLPTraceExporter(),
  instrumentations: [
    new HttpInstrumentation({
      // Fault toggling is lab control traffic, not part of the request path.
      ignoreIncomingRequestHook: (req) => req.url.startsWith('/admin'),
      requestHook: (span, req) => {
        // Incoming requests only (outgoing ones have no `url` property here).
        if (req.url) span.setAttribute('request.category', categoryOf(req.url));
      },
    }),
    new ExpressInstrumentation({
      ignoreLayersType: [ExpressLayerType.MIDDLEWARE, ExpressLayerType.ROUTER],
    }),
    new UndiciInstrumentation({
      ignoreRequestHook: (req) => req.path.startsWith('/admin'),
    }),
  ],
});

sdk.start();

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => sdk.shutdown().finally(() => process.exit(0)));
}
