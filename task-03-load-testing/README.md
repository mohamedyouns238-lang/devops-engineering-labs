# Task 3: Load testing and bottleneck analysis

A small self-hosted report service tested with Grafana k6: smoke first, then a gradual ramp, plus a short burst (bonus). Only run it against your own machine.

```bash
bash scripts/run.sh     # Linux; needs Node 20+ and k6. Takes about 5 minutes.
```

**Thresholds** (`load-test.js`): failures < 1%, p95 < 200 ms, p99 < 500 ms, checks > 99%.

## Results
Measured in a 2-CPU Linux container, with k6 on the same machine. Your numbers will differ.

New runs write to a fresh directory under `/tmp` printed at startup. The runner stops on startup errors and unexpected failures. It allows a threshold failure only for the baseline burst, so the optimized version can still be measured.

See [results/summary.md](results/summary.md). Raw k6 output and per-second CPU, memory and loopback samples are in `results/`.

The smoke test is a closed loop (one user sending as fast as it gets answers), so its request rate differs a lot between versions. The ramp and burst use a fixed arrival rate, so those compare like with like.

## Bottleneck
Each request runs `crypto.pbkdf2Sync` (20,000 iterations) on Node's single event loop. During smoke and ramp the original server reached about one full CPU core. During the burst, work arrived faster than that core could do it: requests queued, p99 rose to seconds, some failed or were dropped, and the thresholds failed.

## The one change
Cache each report for 5 seconds (`OPTIMIZED=1`). The same scenarios then passed with a few ms p95 and much lower CPU.

## Trade-off
- A report can be up to 5 s stale.
- Memory holds the cache (bounded here by 50 ids; RSS barely changed).
- The first request for each id after expiry still blocks the loop.
- Each instance has its own cache.

## Ramp vs burst
The offered peak is 400 requests/s in both. The ramp rises over time and the burst jumps there in 2 s and holds it for 10 s, so the original server's backlog grows quickly: the burst failed thresholds while the ramp, which spends little time near the peak, still passed. A passing gradual test does not prove a service survives spikes.
