import http from 'k6/http';
import { check } from 'k6';

const profile = __ENV.PROFILE || 'ramp';
const stages = {
  ramp: [
    { duration: '10s', target: 50 }, { duration: '10s', target: 100 },
    { duration: '10s', target: 200 }, { duration: '15s', target: 400 }, { duration: '5s', target: 0 },
  ],
  burst: [
    { duration: '10s', target: 20 }, { duration: '2s', target: 400 },
    { duration: '10s', target: 400 }, { duration: '2s', target: 20 }, { duration: '10s', target: 20 },
  ],
};
const scenarios = {
  smoke: { executor: 'constant-vus', vus: 1, duration: '10s' },
  // Arrival-rate (requests per second) so both versions receive the same offered load.
  load: { executor: 'ramping-arrival-rate', startRate: 10, timeUnit: '1s', preAllocatedVUs: 100, maxVUs: 500, stages: stages[profile] },
};

export const options = {
  scenarios: { main: profile === 'smoke' ? scenarios.smoke : scenarios.load },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<200', 'p(99)<500'],
    checks: ['rate>0.99'],
  },
  summaryTrendStats: ['avg', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
};

export default function () {
  const res = http.get(`http://127.0.0.1:3000/report/${1 + Math.floor(Math.random() * 50)}`, { timeout: '5s' });
  check(res, { 'status is 200': (r) => r.status === 200 });
}
