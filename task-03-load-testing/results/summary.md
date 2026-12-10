| Run | Requests/s | p95 ms | p99 ms | Failed % | Dropped | Peak CPU % | Peak RSS MB |
|---|---|---|---|---|---|---|---|
| before smoke | 339 | 3.7 | 4.2 | 0.00 | 0 | 100 | 56 |
| after smoke | 8807 | 0.1 | 0.2 | 0.00 | 0 | 53 | 57 |
| before ramp | 161 | 42.1 | 58.1 | 0.00 | 0 | 100 | 58 |
| after ramp | 161 | 2.8 | 3.4 | 0.00 | 0 | 11 | 57 |
| before burst | 150 | 341.9 | 3746.6 | 0.43 | 96 | 104 | 58 |
| after burst | 153 | 2.8 | 3.9 | 0.00 | 0 | 10 | 57 |
