# Incident Analysis: slow and failing checkout

Both faults were injected on purpose into the backend's `inventory.lookup` step.

## Measurements (one local run, 10 requests per row)

| Phase | Route | Median latency | Failed | Example trace ID |
|---|---|---|---|---|
| healthy | `/checkout` | 62 ms | 0/10 | `f75e965ee7c7d87d79a00cd27bf703cb` |
| healthy | `/products` | 24 ms | 0/10 | `c3c7c81f2c72568933c63bb86951e0ed` |
| delay | `/checkout` | 1530 ms | 0/10 | `08ea2f92b2dbfff3e00040b4fade5d50` |
| delay | `/products` | 24 ms | 0/10 | `2d575dd80b85369a92b6c9682d0ce768` |
| error | `/checkout` | 44 ms | 10/10 | `333b0d2c836bcdc6513eb9c2ae53c8f8` |
| error | `/products` | 24 ms | 0/10 | `513a4016793debf93c8ca8295f8d0234` |
| recovered | `/checkout` | 60 ms | 0/10 | `9d99502201da71646759a7f6839b17ca` |
| recovered | `/products` | 24 ms | 0/10 | `dbb916bea3a2868d4689487d058c4dc1` |

## Incident 1: checkout became slow

- **Symptom:** `/checkout` went from about 60 ms to about 1.5 s. Requests still returned 200, so an error-rate alert would not have fired.
- **Trace `08ea2f92b2dbfff3e00040b4fade5d50`:** the gateway spans and `GET /reserve` all take about 1.5 s. Inside the backend, `order.validate` (about 10 ms) and `price.calculate` (about 15 ms) are normal, while `inventory.lookup` takes 1.5 s.
- **Root cause:** the injected 1500 ms delay in `inventory.lookup` (`lab.fault_mode=delay`).
- **Scope:** `/products` was unaffected.

![Healthy](evidence/screenshots/1-healthy.png)
![Delay](evidence/screenshots/2-delay.png)

## Incident 2: checkout failed

- **Symptom:** every `/checkout` request returned 502.
- **Trace `333b0d2c836bcdc6513eb9c2ae53c8f8`:** error status is on the gateway server span (502), the gateway client span (500), the backend server span (500) and `inventory.lookup`. The deepest span in error is `inventory.lookup`, with the event "inventory database connection refused (simulated)". There is no `price.calculate` span, because the request stopped before that step.
- **Root cause:** the injected failure in `inventory.lookup`. The gateway only passed it on.

![Error](evidence/screenshots/3-error.png)

## What the trace shows that one service log does not

The gateway can only see that its call to the backend was slow or returned 500. The backend log here records the error message, but nothing about delays, and nothing that shows how the failure reached the client. The trace links both services under one trace ID (passed in the W3C `traceparent` header), shows the time spent in each step, and shows which steps never ran.

## Recovery and follow-up

Setting the fault to `none` brought `/checkout` back to its healthy latency with no failures. For a real dependency, reasonable next steps would be a timeout shorter than the gateway's current 5 s, and alerts on both latency percentiles and error rate.

## Filtering by category

`request.category=checkout` shows only the checkout traces, where the slow group and the failed group stand out.

![Filter](evidence/screenshots/4-filter-checkout.png)
